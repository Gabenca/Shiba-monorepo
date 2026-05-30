import { api } from "./client";

export type PlaceKind = "cafe" | "park" | "groomer";

export interface Place {
  id: string;
  name: string;
  address: string;
  coordinates: number[];
  photo?: string | null;
  photos?: string[] | null;
  description?: string | null;
  promo_code?: string | null;
  rating?: number | null;
  created_by?: string | null;
  created_at?: string;
}

export async function getPlaces(kind: PlaceKind): Promise<Place[]> {
  return api.get<Place[]>(`/places/${kind}`);
}

export async function getPlace(kind: PlaceKind, id: string): Promise<Place> {
  return api.get<Place>(`/places/${kind}/${id}`);
}

export async function createPlace(kind: PlaceKind, data: Partial<Place>): Promise<Place> {
  return api.post<Place>(`/places/${kind}`, data);
}

export async function updatePlace(kind: PlaceKind, id: string, data: Partial<Place>): Promise<Place> {
  return api.patch<Place>(`/places/${kind}/${id}`, data);
}
