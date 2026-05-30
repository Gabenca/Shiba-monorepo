import { api } from "./client";
import type { ShibaUser } from "../types";

export type { ShibaUser };

export async function getMe(): Promise<ShibaUser> {
  return api.get<ShibaUser>("/users/me");
}

export async function getUser(id: string): Promise<ShibaUser> {
  return api.get<ShibaUser>(`/users/${id}`);
}

export async function updateMe(data: Partial<ShibaUser>): Promise<ShibaUser> {
  return api.patch<ShibaUser>("/users/me", data);
}

export async function deleteMe(): Promise<void> {
  await api.delete("/users/me");
}
