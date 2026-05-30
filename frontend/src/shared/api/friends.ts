import { api } from "./client";

export async function subscribe(friendUserId: string): Promise<void> {
  await api.post("/friends/subscribe", { friendUserId });
}

export async function unsubscribe(friendUserId: string): Promise<void> {
  await api.post("/friends/unsubscribe", { friendUserId });
}

export async function getFollowers(userId: string): Promise<{ user_id: string }[]> {
  return api.get<{ user_id: string }[]>(`/friends/followers/${userId}`);
}

export async function getFollowings(userId: string): Promise<{ friend_user_id: string }[]> {
  return api.get<{ friend_user_id: string }[]>(`/friends/followings/${userId}`);
}

export async function getCounts(userId: string): Promise<{ followers: number; followings: number }> {
  return api.get<{ followers: number; followings: number }>(`/friends/counts/${userId}`);
}

export async function isFollowing(targetUserId: string): Promise<boolean> {
  const res = await api.get<{ following: boolean }>(`/friends/check/${targetUserId}`);
  return res.following;
}
