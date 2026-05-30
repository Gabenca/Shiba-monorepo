import { api } from "./client";

export interface LikeCounts {
  [itemId: string]: string[];
}

export async function like(itemId: string): Promise<void> {
  await api.post(`/likes/${itemId}`);
}

export async function unlike(itemId: string): Promise<void> {
  await api.delete(`/likes/${itemId}`);
}

export async function getLikes(itemId: string): Promise<{ user_id: string }[]> {
  return api.get<{ user_id: string }[]>(`/likes/${itemId}`);
}

export async function getManyLikes(ids: string[]): Promise<LikeCounts> {
  return api.get<LikeCounts>(`/likes/many?ids=${ids.join(",")}`);
}
