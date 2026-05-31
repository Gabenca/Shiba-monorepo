import { fetchCommunityMembersPreview as fetchCommunityMembers } from "../api/communities";
import { getAllSibas } from "../api";
import { resolveImageUrl } from "./resolve-image-url";
import type { CommunityMemberPreview } from "../types";

export async function fetchCommunityMembersPreview(
  communityId: string,
): Promise<CommunityMemberPreview[]> {
  const memberships = await fetchCommunityMembers(communityId);

  const userIds = memberships.map((r) => r.user_id);
  if (!userIds.length) return [];

  const sibas = await getAllSibas();
  const filtered = sibas.filter((s) => userIds.includes(s.siba_user_id));

  const byUser = new Map(filtered.map((s) => [s.siba_user_id, s]));

  return userIds.map((user_id) => {
    const s = byUser.get(user_id);
    if (s) {
      return {
        user_id,
        siba_id: s.id,
        display_name: s.siba_name,
        avatar_src: resolveImageUrl(s.photos) ?? `/${s.siba_icon}.png`,
      };
    }
    return {
      user_id,
      siba_id: null,
      display_name: "Без сибы в приложении",
      avatar_src: "/default.png",
    };
  });
}

export function communityPreviewRuParticipantsWord(n: number): string {
  const abs = Math.abs(Math.floor(n)) % 100;
  const d = abs % 10;
  if (abs > 10 && abs < 20) return "участников";
  if (d === 1) return "участник";
  if (d >= 2 && d <= 4) return "участника";
  return "участников";
}

export function communityPreviewExternalLinkLabel(url: string | null): string {
  if (!url) return "Перейти";
  const u = url.toLowerCase();
  if (u.includes("t.me") || u.includes("telegram")) return "Открыть в Telegram";
  if (u.includes("vk.com") || u.includes("vkontakte")) return "Открыть во ВКонтакте";
  return "Перейти по ссылке";
}
