import { api } from "./client";
import type { ShibaType } from "../types";

export type { ShibaType };

export async function getMySiba(): Promise<ShibaType | null> {
  try {
    return await api.get<ShibaType>("/sibas/me");
  } catch {
    return null;
  }
}

export async function getAllSibas(): Promise<ShibaType[]> {
  return api.get<ShibaType[]>("/sibas");
}

export async function getSibaById(id: string): Promise<ShibaType> {
  return api.get<ShibaType>(`/sibas/${id}`);
}

export async function updateSiba(id: string, data: Partial<ShibaType>): Promise<ShibaType> {
  return api.patch<ShibaType>(`/sibas/${id}`, data);
}

export async function updateCoords(id: string, coordinates: number[]): Promise<ShibaType> {
  return api.patch<ShibaType>(`/sibas/${id}`, { coordinates });
}

export async function updateStatus(id: string, status: string): Promise<ShibaType> {
  return api.patch<ShibaType>(`/sibas/${id}`, { status });
}
