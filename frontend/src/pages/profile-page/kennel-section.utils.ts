import { api } from "../../shared/api/client";
import { buildSafeAvatarSrc } from "../../shared/header/news-panel/news-panel.utils";
import type { ShibaType } from "../../shared/types";
import { getSiteAuthUrl } from "../../shared/utils/site-url";
import { getAllSibas } from "../../shared/api/sibas";
import { searchKennels, getKennelForSiba } from "../../shared/api/kennels";
import { OPEN_SIBA_FROM_KENNEL_EVENT } from "./kennel-section.constants";
import type { Kennel, KennelWithAvatar } from "./kennel-section.types";

export function escapeIlike(q: string) {
  return q.replace(/\\/g, "\\\\").replace(/%/g, "\\%").replace(/_/g, "\\_");
}

export async function fetchKennelRepresentativeAvatarMap(
  kennelIds: string[],
): Promise<Map<string, string>> {
  const map = new Map<string, string>();
  if (!kennelIds.length) return map;

  type LinkRow = {
    kennel_id: string;
    siba: { photos: string | null; siba_icon: string } | null;
  };

  const data = await api.get<LinkRow[]>(
    `/kennels/representative-avatars?ids=${kennelIds.join(",")}`,
  );

  if (!data?.length) return map;

  for (const row of data) {
    const kid = row.kennel_id;
    if (map.has(kid)) continue;
    const siba = row.siba;
    const photos = siba?.photos ?? null;
    const icon = siba?.siba_icon ?? "sibka";
    map.set(kid, buildSafeAvatarSrc(photos, icon));
  }
  return map;
}

async function withAccountTypesExcludingBreeders(
  list: ShibaType[],
): Promise<ShibaType[]> {
  if (!list.length) return list;

  const ids = list.map((s) => String(s.id));

  const markers = await api.get<{ id: string; account_type: string | null }[]>(
    `/sibas/markers?ids=${ids.join(",")}`,
  );

  const fromMarkers = new Map<string, string | null | undefined>();
  for (const row of markers ?? []) {
    fromMarkers.set(String(row.id), row.account_type);
  }

  const needUser = list.filter((s) => !fromMarkers.has(String(s.id)));
  const userIds = [
    ...new Set(
      needUser
        .map((s) => s.siba_user_id)
        .filter((u): u is string => Boolean(u && String(u).trim())),
    ),
  ];

  const fromUsers = new Map<string, string | null>();
  if (userIds.length) {
    const usersRows = await api.get<{ user_id: string; account_type: string | null }[]>(
      `/users/account-types?ids=${userIds.join(",")}`,
    );
    for (const row of usersRows ?? []) {
      fromUsers.set(row.user_id, row.account_type ?? null);
    }
  }

  return list
    .map((s) => {
      const sid = String(s.id);
      const account_type = fromMarkers.has(sid)
        ? (fromMarkers.get(sid) ?? null)
        : (fromUsers.get(s.siba_user_id) ?? null);
      return { ...s, account_type };
    })
    .filter((s) => s.account_type !== "breeder");
}

export async function fetchSibasByKennelId(
  kennelId: string,
  opts?: { excludeSibaId?: string | null; excludeSibaUserId?: string | null },
): Promise<ShibaType[]> {
  const links = await api.get<{ siba_id: string }[]>(`/kennels/${kennelId}/sibas`);
  if (!links?.length) return [];
  const ids = links.map((x: { siba_id: string }) => x.siba_id);
  const allSibas = await getAllSibas();
  let list = allSibas.filter((s) => ids.includes(s.id)) as ShibaType[];
  const exId = opts?.excludeSibaId?.trim();
  if (exId) {
    list = list.filter((s) => String(s.id) !== exId);
  }
  const exUser = opts?.excludeSibaUserId?.trim();
  if (exUser) {
    list = list.filter((s) => s.siba_user_id !== exUser);
  }
  return withAccountTypesExcludingBreeders(list);
}

export async function fetchMyKennelForSiba(
  sibaId: string,
): Promise<Kennel | null> {
  const data = await getKennelForSiba(sibaId);
  return (data?.kennel ?? null) as Kennel | null;
}

export async function fetchBreederKennelCatalogWithAvatars(
  searchQuery: string,
): Promise<KennelWithAvatar[]> {
  const allKennels = await searchKennels(searchQuery);
  const verified = allKennels.filter(
    (k) => k.is_verified && k.created_by,
  ) as unknown as Kennel[];
  const avatarMap = await fetchKennelRepresentativeAvatarMap(
    verified.map((k) => k.id),
  );
  return verified.map((k) => ({
    ...k,
    avatarSrc: avatarMap.get(k.id) ?? buildSafeAvatarSrc(null, "sibka"),
  }));
}

export function buildBreederInviteShareText(): string {
  const url = getSiteAuthUrl();
  return `Привет! Зарегистрируйся как заводчик в Сибинаторе и пройди верификацию питомника — после проверки документов тебя смогут выбрать владельцы: ${url}`;
}

export function buildGraduateOwnerInviteShareText(): string {
  const url = getSiteAuthUrl();
  return `Привет! Зарегистрируйся в Сибинаторе, добавь анкету своей сибы и в разделе «Питомник» привяжи её к нашему питомнику — так мы останемся на связи в приложении: ${url}`;
}

export function dispatchOpenSibaFromKennel(sibaId: string) {
  const ev = new CustomEvent(OPEN_SIBA_FROM_KENNEL_EVENT, {
    detail: { sibaId },
  });
  window.dispatchEvent(ev);
}

export function sumSibaLevels(sibas: ShibaType[]): number {
  return sibas.reduce(
    (acc, s) => acc + (typeof s.level === "number" ? s.level : 0),
    0,
  );
}
