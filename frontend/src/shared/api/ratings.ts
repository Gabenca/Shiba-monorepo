import { api } from "./client";
import type { PlaceKind } from "./places";

export async function getPlaceRating(kind: PlaceKind, placeId: string): Promise<{ average: number; count: number }> {
  return api.get<{ average: number; count: number }>(`/place-ratings/${kind}/${placeId}`);
}

export async function ratePlace(kind: PlaceKind, placeId: string, rating: number): Promise<void> {
  await api.post(`/place-ratings/${kind}/${placeId}`, { rating });
}
