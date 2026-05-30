import { api } from "./client";

export interface CommunityRow {
  id: string;
  title: string;
  tg_link: string;
  avatar_url?: string | null;
  created_by?: string | null;
  created_at?: string;
  updated_at?: string;
  member_count?: number;
}

export async function fetchUserCommunity(): Promise<{ community: CommunityRow | null; membership: { community_id: string } | null }> {
  const c = await getMyCommunity();
  return {
    community: c,
    membership: c ? { community_id: c.id } : null,
  };
}

async function getMyCommunity(): Promise<CommunityRow | null> {
  try {
    return await api.get<CommunityRow>("/communities/membership/my");
  } catch {
    return null;
  }
}

export async function fetchAllCommunities(): Promise<CommunityRow[]> {
  return api.get<CommunityRow[]>("/communities");
}

export async function saveUserCommunity(data: Partial<CommunityRow>): Promise<CommunityRow> {
  return api.post<CommunityRow>("/communities", data);
}

export async function updateCommunity(
  id: string,
  data: Partial<CommunityRow>,
): Promise<CommunityRow> {
  return api.patch<CommunityRow>(`/communities/${id}`, data);
}

export async function deleteCommunity(id: string): Promise<void> {
  await api.delete(`/communities/${id}`);
}

export async function fetchCommunityMembersPreview(
  communityId: string,
): Promise<{ user_id: string; joined_at: string }[]> {
  return api.get<{ user_id: string; joined_at: string }[]>(`/communities/${communityId}/members`);
}

export async function assignUserToCommunity(
  communityId: string,
): Promise<void> {
  await api.post("/communities/membership", { communityId });
}

export async function clearUserCommunity(): Promise<void> {
  await api.delete("/communities/membership");
}

export async function fetchCommunityMemberships(): Promise<
  { user_id: string; community_id: string; joined_at: string }[]
> {
  return api.get("/communities/memberships");
}
