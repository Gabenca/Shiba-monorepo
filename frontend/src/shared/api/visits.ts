import { api } from "./client";
import type { PlaceKind } from "./places";

export interface Visit {
  id: string;
  visited_at: string;
  [key: string]: unknown;
}

export async function visitPlace(kind: PlaceKind, placeId: string, sibaId: string): Promise<Visit> {
  return api.post<Visit>(`/visits/${kind}`, { placeId, sibaId });
}

export async function getVisits(kind: PlaceKind, placeId: string): Promise<Visit[]> {
  return api.get<Visit[]>(`/visits/${kind}/${placeId}`);
}
