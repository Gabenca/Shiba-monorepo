import { api } from "./client";

export interface HealthData {
  weight: WeightEntry[];
  vaccination: Vaccination | null;
  treatments: Treatment | null;
  parasites: Parasite | null;
  firstAid: FirstAid | null;
  medicalId: MedicalId | null;
}

export interface WeightEntry {
  id: string;
  measured_at: string;
  weight_kg: number;
}

export interface Vaccination {
  rabies_last_shot: string | null;
  complex_last_shot: string | null;
}

export interface Treatment {
  ticks_last_treatment: string | null;
  worms_last_treatment: string | null;
}

export interface Parasite {
  drug_name: string | null;
  custom_drug_name: string | null;
  taken_at: string | null;
  cycle_days: number | null;
}

export interface FirstAid {
  enterosgel: boolean;
  chlorhexidine: boolean;
  antihistamine: boolean;
  bandage: boolean;
  self_fixing_patch: boolean;
}

export interface MedicalId {
  tags: string[];
  note: string | null;
}

export async function getAllHealth(sibaId: string): Promise<HealthData> {
  return api.get<HealthData>(`/health/${sibaId}`);
}

export async function getWeights(sibaId: string): Promise<WeightEntry[]> {
  return api.get<WeightEntry[]>(`/health/${sibaId}/weight`);
}

export async function addWeight(sibaId: string, weightKg: number): Promise<WeightEntry> {
  return api.post<WeightEntry>(`/health/${sibaId}/weight`, { weightKg });
}

export async function getVaccination(sibaId: string): Promise<Vaccination | null> {
  try {
    return await api.get<Vaccination>(`/health/${sibaId}/vaccination`);
  } catch { return null; }
}

export async function updateVaccination(sibaId: string, data: Vaccination): Promise<Vaccination> {
  return api.put<Vaccination>(`/health/${sibaId}/vaccination`, data);
}

export async function getTreatments(sibaId: string): Promise<Treatment | null> {
  try {
    return await api.get<Treatment>(`/health/${sibaId}/treatments`);
  } catch { return null; }
}

export async function updateTreatments(sibaId: string, data: Treatment): Promise<Treatment> {
  return api.put<Treatment>(`/health/${sibaId}/treatments`, data);
}

export async function getParasites(sibaId: string): Promise<Parasite | null> {
  try {
    return await api.get<Parasite>(`/health/${sibaId}/parasites`);
  } catch { return null; }
}

export async function updateParasites(sibaId: string, data: Parasite): Promise<Parasite> {
  return api.put<Parasite>(`/health/${sibaId}/parasites`, data);
}

export async function getFirstAid(sibaId: string): Promise<FirstAid | null> {
  try {
    return await api.get<FirstAid>(`/health/${sibaId}/first-aid`);
  } catch { return null; }
}

export async function updateFirstAid(sibaId: string, data: FirstAid): Promise<FirstAid> {
  return api.put<FirstAid>(`/health/${sibaId}/first-aid`, data);
}

export async function getMedicalId(sibaId: string): Promise<MedicalId | null> {
  try {
    return await api.get<MedicalId>(`/health/${sibaId}/medical-id`);
  } catch { return null; }
}

export async function updateMedicalId(sibaId: string, data: MedicalId): Promise<MedicalId> {
  return api.put<MedicalId>(`/health/${sibaId}/medical-id`, data);
}
