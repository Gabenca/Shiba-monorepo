import { api } from "./client";

export interface SibaPublication {
  id: string;
  siba_id: string;
  created_by: string;
  image_url: string;
  created_at: string;
}

export async function getSibaPublications(sibaId: string): Promise<SibaPublication[]> {
  return api.get<SibaPublication[]>(`/publications/siba/${sibaId}`);
}

export async function getRecentPublications(): Promise<SibaPublication[]> {
  return api.get<SibaPublication[]>("/publications/recent");
}

export async function createPublication(sibaId: string, imageUrl: string): Promise<SibaPublication> {
  return api.post<SibaPublication>("/publications", { sibaId, imageUrl });
}

export async function deletePublication(id: string): Promise<void> {
  await api.delete(`/publications/${id}`);
}
