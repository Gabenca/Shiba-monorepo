import { api } from "./client";

export interface AcademyProgress {
  siba_id: string;
  learned_skill_ids: string[];
  updated_at: string;
}

export async function getAcademyProgress(sibaId: string): Promise<AcademyProgress | null> {
  try {
    return await api.get<AcademyProgress>(`/academy/${sibaId}`);
  } catch {
    return null;
  }
}

export async function updateAcademyProgress(sibaId: string, learnedSkillIds: string[]): Promise<AcademyProgress> {
  return api.patch<AcademyProgress>(`/academy/${sibaId}`, { learnedSkillIds });
}
