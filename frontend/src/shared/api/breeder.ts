import { api } from "./client";

export type BreederDocKind = "kennel_registration" | "vet_passport" | "awards";

export type BreederKennelRepairHint = "no_kennel" | "no_kennel_siba_link";

export interface BreederKennelRow {
  id: string;
  name: string;
  prefix: string | null;
  coordinates: number[] | null;
  address: string | null;
  created_by: string | null;
  is_verified: boolean;
  verification_status: string;
  verification_doc_url: string | null;
  doc_kennel_registration_url: string | null;
  doc_vet_passport_url: string | null;
  doc_awards_urls: string[] | null;
}

export async function fetchBreederKennelCatalogWithAvatars(
  search: string,
  excludeBreederIds: string[] = [],
): Promise<BreederKennelRow[]> {
  const exclude = excludeBreederIds.length > 0 ? `&exclude=${excludeBreederIds.join(",")}` : "";
  return api.get<BreederKennelRow[]>(
    `/kennels/search?q=${encodeURIComponent(search)}&limit=40${exclude}`,
  );
}

export async function fetchKennelForBreederProfile(): Promise<BreederKennelRow | null> {
  try {
    return await api.get<BreederKennelRow>("/kennels/my");
  } catch {
    return null;
  }
}

export async function fetchKennelByCreator(): Promise<BreederKennelRow | null> {
  return fetchKennelForBreederProfile();
}

export async function fetchPublicKennelForBreederSiba(sibaId: string): Promise<BreederKennelRow | null> {
  try {
    const res = await api.get<{ kennel: BreederKennelRow } | null>(`/kennels/siba/${sibaId}`);
    return res?.kennel ?? null;
  } catch {
    return null;
  }
}

export async function uploadVerificationPhoto(
  file: File,
  userId: string,
  sibaId: string,
): Promise<string> {
  const res = await api.upload<{ url: string }>(
    "/upload/image",
    file,
    `images/${userId}/verify_${sibaId}`,
  );
  return res.url;
}

export async function uploadBreederVerificationDocument(
  file: File,
  userId: string,
  kennelId: string,
): Promise<string> {
  const res = await api.upload<{ url: string }>(
    "/upload/image",
    file,
    `images/${userId}/breeder-verify/${kennelId}`,
  );
  return res.url;
}

export async function uploadBreederProfileDocument(
  file: File,
  userId: string,
  kennelId: string,
  kind: BreederDocKind,
): Promise<string> {
  const res = await api.upload<{ url: string }>(
    "/upload/image",
    file,
    `images/${userId}/breeder-docs/${kennelId}/${kind}`,
  );
  return res.url;
}

export async function uploadKennelLogoToSiba(
  file: File,
  userId: string,
  sibaId: string,
): Promise<string> {
  const res = await api.upload<{ url: string }>(
    "/upload/image",
    file,
    `images/${userId}/kennel_${sibaId}`,
  );
  return res.url;
}

export async function createKennelForBreeder(
  data: Partial<BreederKennelRow>,
): Promise<BreederKennelRow> {
  return api.post<BreederKennelRow>("/kennels", data);
}

export async function updateKennelRow(
  id: string,
  data: Partial<BreederKennelRow>,
): Promise<BreederKennelRow> {
  return api.patch<BreederKennelRow>(`/kennels/${id}`, data);
}

export async function publishExpertPost(body: string): Promise<void> {
  await api.post("/expert-posts", { body });
}
