import { getFeed } from "../../api";
import { resolveImageUrl } from "../../utils/resolve-image-url";
import type { FeedItem } from "./news-panel.types";
import type { FeedItem as FeedItemRaw } from "../../api";
import type { Place, PlaceKind } from "../../../feature/map/place-types";

export const formatFeedTimeAgo = (value: string) => {
  const publishedAt = new Date(value).getTime();
  if (Number.isNaN(publishedAt)) return "";

  const diffMs = Date.now() - publishedAt;
  const safeDiffMs = Math.max(0, diffMs);
  const minutes = Math.floor(safeDiffMs / (60 * 1000));
  const hours = Math.floor(safeDiffMs / (60 * 60 * 1000));
  const days = Math.floor(safeDiffMs / (24 * 60 * 60 * 1000));

  if (minutes < 1) return "только что";
  if (minutes < 60) return `${minutes} мин.`;
  if (hours < 24) return `${hours} ч.`;
  return `${days} д.`;
};

function ruPlural(
  n: number,
  one: string,
  few: string,
  many: string,
): string {
  const mod100 = n % 100;
  const mod10 = n % 10;
  if (mod100 >= 11 && mod100 <= 14) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}

/** «5 минут назад», «1 час назад» — для сторис и подобного UI. */
export const formatStoryTimeAgoRu = (iso: string): string => {
  const publishedAt = new Date(iso).getTime();
  if (Number.isNaN(publishedAt)) return "";

  const diffMs = Math.max(0, Date.now() - publishedAt);
  const minutes = Math.floor(diffMs / (60 * 1000));
  const hours = Math.floor(diffMs / (60 * 60 * 1000));
  const days = Math.floor(diffMs / (24 * 60 * 60 * 1000));

  if (minutes < 1) return "только что";
  if (minutes < 60) {
    return `${minutes} ${ruPlural(minutes, "минуту", "минуты", "минут")} назад`;
  }
  if (hours < 24) {
    return `${hours} ${ruPlural(hours, "час", "часа", "часов")} назад`;
  }
  return `${days} ${ruPlural(days, "день", "дня", "дней")} назад`;
};

export const buildSafeAvatarSrc = (photo: string | null, icon: string) => {
  if (!photo) return `/${icon}.png`;
  const trimmed = photo.trim();
  if (!trimmed) return `/${icon}.png`;
  const lowered = trimmed.toLowerCase();
  if (lowered.includes("undefined") || lowered.includes("null")) {
    return `/${icon}.png`;
  }
  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }
  if (trimmed.startsWith("/uploads/")) {
    return resolveImageUrl(trimmed) ?? `/${icon}.png`;
  }
  if (trimmed.startsWith("/")) {
    return trimmed;
  }
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    try {
      const parsed = new URL(trimmed);
      if (!parsed.hostname || parsed.hostname === "undefined") {
        return `/${icon}.png`;
      }
      return trimmed;
    } catch {
      return `/${icon}.png`;
    }
  }
  return `/${icon}.png`;
};

export const fetchNewsFeed = async (): Promise<FeedItem[]> => {
  const { items } = await getFeed(200, 0);
  return items.map((item: FeedItemRaw): FeedItem => ({
    id: item.id,
    date: item.date,
    actorSibaId: item.actor?.sibaId ?? "",
    actorSibaName: item.actor?.name ?? "",
    actorSibaAvatar: item.actor?.avatar ?? "",
    actorCommunityTitle: (item.target?.actorCommunityTitle as string | undefined) ?? null,
    actorCommunityAvatarUrl: (item.target?.actorCommunityAvatarUrl as string | undefined) ?? null,
    actorCommunityTgLink: (item.target?.actorCommunityTgLink as string | undefined) ?? null,
    verb: item.verb,
    targetSiba: item.target?.targetSiba as { id: string; name: string } | undefined,
    place: item.target?.place as { kind: PlaceKind; place: Place } | undefined,
    commandName: item.target?.commandName as string | undefined,
    isExpertPost: item.type === "expert_post",
    expertPostBody: item.target?.body as string | undefined,
  }));
};
