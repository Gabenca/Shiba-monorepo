import { getManyLikes } from "../../shared/api/likes";
import { getAllSibas } from "../../shared/api/sibas";
import type { NewsLikesListRow } from "./news-page.types";
import type { NewsLikeRow } from "./news-page-feed.utils";

export async function fetchNewsLikeRowsForItemIds(
  itemIds: string[],
): Promise<NewsLikeRow[]> {
  if (!itemIds.length) return [];
  const likesMap = await getManyLikes(itemIds);
  const result: NewsLikeRow[] = [];
  for (const [itemId, userIds] of Object.entries(likesMap)) {
    for (const userId of userIds) {
      result.push({ item_id: itemId, user_id: userId });
    }
  }
  return result;
}

export async function fetchSibasWhoLikedNewsItems(
  itemIds: string[],
): Promise<NewsLikesListRow[]> {
  if (!itemIds.length) return [];
  const likesMap = await getManyLikes(itemIds);
  const userIds = [...new Set(Object.values(likesMap).flat())];
  if (!userIds.length) return [];
  const allSibas = await getAllSibas();
  const rows = allSibas
    .filter((s) => userIds.includes(s.siba_user_id))
    .map((s) => ({
      id: s.id,
      siba_user_id: s.siba_user_id,
      siba_name: s.siba_name,
      siba_icon: s.siba_icon,
      photos: s.photos,
      community_id: s.community_id,
      community_title: s.community_title,
      community_avatar_url: s.community_avatar_url,
      community_tg_link: s.community_tg_link,
    })) as NewsLikesListRow[];
  const byUser = new Map<string, NewsLikesListRow>();
  for (const row of rows) {
    if (!byUser.has(row.siba_user_id)) byUser.set(row.siba_user_id, row);
  }
  return userIds
    .map((uid) => byUser.get(uid))
    .filter(Boolean) as NewsLikesListRow[];
}
