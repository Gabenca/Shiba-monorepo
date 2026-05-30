import { api } from "./client";
import { getAllSibas } from "./sibas";
import type { ShibaType } from "../types";

export interface SibaPublicationRow {
  id: string;
  siba_id: string;
  created_by: string;
  image_url: string;
  created_at: string;
}

export interface StoryRingItem {
  sibaId: string;
  sibaName: string;
  sibaAvatar: string;
  imageUrl: string;
  createdAt: string;
}

export async function fetchSibaPublications(sibaId: string): Promise<SibaPublicationRow[]> {
  return api.get<SibaPublicationRow[]>(`/publications/siba/${sibaId}`);
}

export async function fetchSibaPublicationsLast24h(sibaId: string): Promise<SibaPublicationRow[]> {
  return api.get<SibaPublicationRow[]>(`/publications/recent?sibaId=${sibaId}&hours=24&limit=20`);
}

export async function fetchStoryRingsForNews(): Promise<StoryRingItem[]> {
  const [pubs, allSibas] = await Promise.all([
    api.get<SibaPublicationRow[]>("/publications/recent"),
    getAllSibas(),
  ]);
  const sibaMap = new Map<string, ShibaType>(allSibas.map((s) => [s.id, s]));

  return pubs.map((p) => {
    const siba = sibaMap.get(p.siba_id);
    return {
      sibaId: p.siba_id,
      sibaName: siba?.siba_name ?? "Unknown",
      sibaAvatar: siba?.siba_icon ?? "default",
      imageUrl: p.image_url,
      createdAt: p.created_at,
    };
  });
}

export async function insertSibaPublication(
  sibaId: string,
  imageUrl: string,
): Promise<SibaPublicationRow> {
  return api.post<SibaPublicationRow>("/publications", { sibaId, imageUrl });
}

export async function deleteSibaPublicationById(id: string): Promise<void> {
  await api.delete(`/publications/${id}`);
}
