import { api } from "./client";

export interface Hazard {
  id: string;
  kind: string;
  lat: number;
  lon: number;
  created_at: string;
  expires_at: string;
}

export async function getActiveHazards(): Promise<Hazard[]> {
  return api.get<Hazard[]>("/hazards");
}

export async function createHazard(data: { kind: string; lat: number; lon: number; expires_at?: string }): Promise<Hazard> {
  return api.post<Hazard>("/hazards", data);
}
