import { api } from "./client";

export interface Kennel {
  id: string;
  name: string;
  prefix?: string | null;
  coordinates?: number[] | null;
  address?: string | null;
  created_by?: string | null;
  is_verified: boolean;
  verification_status: string;
  verification_doc_url?: string | null;
  doc_kennel_registration_url?: string | null;
  doc_vet_passport_url?: string | null;
  doc_awards_urls?: string[] | null;
}

export async function getMyKennel(): Promise<Kennel | null> {
  try {
    return await api.get<Kennel>("/kennels/my");
  } catch { return null; }
}

export async function createKennel(data: Partial<Kennel>): Promise<Kennel> {
  return api.post<Kennel>("/kennels", data);
}

export async function updateKennel(id: string, data: Partial<Kennel>): Promise<Kennel> {
  return api.patch<Kennel>(`/kennels/${id}`, data);
}

export async function searchKennels(query: string, limit = 40): Promise<Kennel[]> {
  return api.get<Kennel[]>(`/kennels/search?q=${encodeURIComponent(query)}&limit=${limit}`);
}

export async function getKennelForSiba(sibaId: string): Promise<{ kennel_id: string; kennel: Kennel } | null> {
  try {
    return await api.get<{ kennel_id: string; kennel: Kennel }>(`/kennels/siba/${sibaId}`);
  } catch { return null; }
}

export async function linkSibaToKennel(sibaId: string, kennelId: string): Promise<void> {
  await api.post("/kennels/link", { sibaId, kennelId });
}

export async function unlinkSiba(sibaId: string): Promise<void> {
  await api.delete(`/kennels/link/${sibaId}`);
}
