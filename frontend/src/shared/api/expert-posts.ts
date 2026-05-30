import { api } from "./client";

export interface ExpertPost {
  id: string;
  author_user_id: string;
  body: string;
  created_at: string;
}

export async function createExpertPost(body: string): Promise<ExpertPost> {
  return api.post<ExpertPost>("/expert-posts", { body });
}

export async function getExpertPosts(limit = 50): Promise<ExpertPost[]> {
  return api.get<ExpertPost[]>(`/expert-posts?limit=${limit}`);
}
