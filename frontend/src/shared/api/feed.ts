import { api } from "./client";

export interface FeedItem {
  id: string;
  date: string;
  type: string;
  actor: { sibaId: string | null; name: string; avatar: string } | null;
  verb: string;
  target?: Record<string, unknown>;
}

export async function getFeed(limit = 20, offset = 0): Promise<{ items: FeedItem[]; total: number }> {
  return api.get<{ items: FeedItem[]; total: number }>(`/feed?limit=${limit}&offset=${offset}`);
}
