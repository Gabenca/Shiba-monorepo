import { api } from "../../shared/api";
import { getAllSibas } from "../../shared/api";

import { getPlaces } from "../../shared/api";
import { visitPlace, getVisits } from "../../shared/api";
import { getActiveHazards, createHazard } from "../../shared/api";

import { getPlaceRating, ratePlace } from "../../shared/api";
import { uploadImage } from "../../shared/api";
import { getUser } from "../../shared/api";
import type { ShibaType } from "../../shared/types";
import type { Place, PlaceKind, PlaceRatingSummary, PlaceVisit } from "./place-types";
import type { ChangeEvent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { IconCafe } from "../../shared/icons";
import { IconPark } from "../../shared/icons";
import { IconGroomer } from "../../shared/icons";

type ResolveCurrentSibaParams = {
  mySiba?: ShibaType;
  authUserId: string | null;
  coordinates: number[];
  setMySiba: (value: ShibaType) => void;
};

type SavePlaceVisitParams = {
  kind: PlaceKind;
  placeId: string;
  authUserId: string | null;
  mySiba?: ShibaType;
  setMySiba: (value: ShibaType) => void;
};

const PLACE_VISIT_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export const resolveCurrentSiba = async ({
  mySiba,
  authUserId,
  coordinates,
  setMySiba,
}: ResolveCurrentSibaParams) => {
  if (mySiba?.id && mySiba?.siba_user_id) return mySiba;

  const effectiveUserId = authUserId ?? null;
  if (!effectiveUserId) {
    return null;
  }

  const sibas = await getAllSibas();
  const existingSiba = sibas.find((s: ShibaType) => s.siba_user_id === effectiveUserId);

  if (existingSiba) {
    setMySiba(existingSiba);
    return existingSiba;
  }

  const userData = await getUser(effectiveUserId);

  const fallbackSibaName = userData?.nickname
    ? `${userData.nickname}’s siba`
    : "Моя сиба";

  const insertedSiba = await api.post<ShibaType>("/sibas", {
    siba_user_id: effectiveUserId,
    siba_name: fallbackSibaName,
    siba_icon: "default",
    siba_gender: "male",
    coordinates,
  });

  setMySiba(insertedSiba);
  return insertedSiba;
};

export const fetchMySibaForVisit = async (
  authUserId: string,
  setMySiba: (value: ShibaType) => void,
) => {
  const all = await getAllSibas();
  const data = all.find((s: ShibaType) => s.siba_user_id === authUserId) ?? null;

  if (data) {
    setMySiba(data);
  }

  return data;
};

export const normalizeCoords = (coords: unknown): [number, number] | null => {
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const lat = typeof coords[0] === "string" ? Number(coords[0]) : Number(coords[0]);
  const lng = typeof coords[1] === "string" ? Number(coords[1]) : Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [lat, lng];
};

export const jitterCoords = (coords: [number, number], seed: string) => {
  const [lat, lng] = coords;

  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }

  const r1 = ((h >>> 0) % 1000) / 1000;
  const r2 = (((h >>> 0) / 1000) % 1000) / 1000;

  const maxMeters = 25;
  const latDeltaDeg = (r1 - 0.5) * (maxMeters / 111_320);
  const lngDeltaDeg =
    (r2 - 0.5) * (maxMeters / (111_320 * Math.cos((lat * Math.PI) / 180)));

  return [lat + latDeltaDeg, lng + lngDeltaDeg] as [number, number];
};

export const uploadVerificationPhoto = async (
  targetSiba: ShibaType,
  file: File
) => {
  const { url: photoUrl } = await uploadImage(file, `images/${targetSiba.siba_user_id}`);

  await api.patch(`/sibas/${targetSiba.id}`, { photos: photoUrl });

  return photoUrl;
};

export type ClusterItem =
  | { type: "siba"; id: string }
  | { type: "place"; kind: "cafe" | "park" | "groomer"; id: string };





export const requestBrowserLocation = (params: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mapRef: { current: any };
  setIsShowAccept: (v: boolean) => void;
  setCoordinates: (v: [number, number]) => void;
}) => {
  const { mapRef, setIsShowAccept, setCoordinates } = params;
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition((position) => {
    setIsShowAccept(false);
    const next: [number, number] = [
      position.coords.latitude,
      position.coords.longitude,
    ];
    setCoordinates(next);
    mapRef.current?.setLocation({
      center: [position.coords.longitude, position.coords.latitude],
      zoom: 14,
      duration: 500,
      easing: "ease-in-out",
    });
  });
};

export const verifyFileToSibaPhoto = async (params: {
  event: ChangeEvent<HTMLInputElement>;
  authUserId: string | null;
  coordinates: [number, number];
  mySiba?: ShibaType;
  setMySiba: (v: ShibaType) => void;
  setVerifyError: (v: string | null) => void;
}) => {
  const { event, authUserId, coordinates, mySiba, setMySiba, setVerifyError } =
    params;
  const file = event.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    setVerifyError("Можно загрузить только изображение.");
    event.target.value = "";
    return;
  }

  const maxSizeMb = 10;
  if (file.size > maxSizeMb * 1024 * 1024) {
    setVerifyError(`Файл слишком большой. Максимум ${maxSizeMb} МБ.`);
    event.target.value = "";
    return;
  }

  setVerifyError(null);
  const targetSiba = await resolveCurrentSiba({
    mySiba,
    authUserId,
    coordinates,
    setMySiba,
  });

  if (!targetSiba?.id || !targetSiba?.siba_user_id) {
    setVerifyError(
      "Не удалось определить профиль сибы. Завершите регистрацию питомца в профиле.",
    );
    return;
  }

  const photoUrl = await uploadVerificationPhoto(targetSiba, file);
  setMySiba({ ...targetSiba, photos: photoUrl });
  event.target.value = "";
};

export const fetchPlaces = async (kind: PlaceKind): Promise<Place[]> => {
  return getPlaces(kind);
};

export const placeIconHrefByKind = {
  cafe: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderToStaticMarkup(React.createElement(IconCafe)))}`,
  park: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderToStaticMarkup(React.createElement(IconPark)))}`,
  groomer: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderToStaticMarkup(React.createElement(IconGroomer)))}`,
} as const;

/** Цвет круга маркера на карте — для названия места и подписей в ленте. */
export const placeMarkerAccentByKind: Record<PlaceKind, string> = {
  cafe: "#7A7B7B",
  park: "#2BB26E",
  groomer: "#333944",
};

/** Как маркеры мест (кафе/парк): круг цвета питомника, глиф белый (#FFFCF5 как в IconCafe). */
const BREEDER_MAP_MARKER_COLOR = "#5E7C8C";
const BREEDER_MAP_GLYPH = "#FFFCF5";

const breederMapHouseSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40" fill="none">
  <rect width="40" height="40" rx="20" fill="${BREEDER_MAP_MARKER_COLOR}"/>
  <g transform="translate(8,8)" fill="${BREEDER_MAP_GLYPH}">
    <path d="M12 14.9918C10.3432 14.9918 9 16.335 9 17.9918V23.9918H15V17.9918C15 16.335 13.6568 14.9918 12 14.9918Z"/>
    <path d="M17 17.9922V23.9922H21C22.6568 23.9922 24 22.649 24 20.9922V11.8712C24.0002 11.3517 23.7983 10.8525 23.437 10.4792L14.939 1.29218C13.4396 -0.330162 10.9089 -0.429771 9.28655 1.06967C9.20949 1.14092 9.13523 1.21512 9.06403 1.29218L0.581016 10.4762C0.208734 10.851 -0.000140554 11.3579 7.09607e-08 11.8862V20.9922C7.09607e-08 22.649 1.34316 23.9922 3 23.9922H6.99998V17.9922C7.01869 15.2654 9.22027 13.0386 11.8784 12.9745C14.6255 12.9082 16.9791 15.1729 17 17.9922Z"/>
  </g>
</svg>`;

export const breederMapHouseMarkerHref = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(breederMapHouseSvg)}`;



/** Абсолютный URL иконки сибы для Яндекс.Карт (маркер не всегда грузит относительные пути). */
export const getSibaMarkerAbsoluteHref = (
  iconName: string | null | undefined,
): string => {
  const safeIconName = iconName || "default";
  const rel = `/${safeIconName}.png`.replace(/^\//, "");
  if (typeof window === "undefined") {
    return `/${rel}`;
  }
  const base = import.meta.env.BASE_URL || "/";
  return new URL(rel, new URL(base, window.location.origin)).href;
};

// Hazards
export type HazardKind = "reagents" | "salute" | "doghunters";
export type Hazard = {
  id: string;
  kind: HazardKind;
  lat: number;
  lon: number;
  created_at: string;
  expires_at: string;
};

export const hazardEmojiByKind: Record<HazardKind, string> = {
  doghunters: "⚠️",
  reagents: "🧪",
  salute: "🎆",
};



export const fetchActiveHazards = async (): Promise<Hazard[]> => {
  return (await getActiveHazards()) as unknown as Hazard[];
};

export const insertHazard = async (params: { kind: HazardKind; lat: number; lon: number; ttlHours?: number }) => {
  const { kind, lat, lon, ttlHours = 24 } = params;
  const expires_at = ttlHours
    ? new Date(Date.now() + ttlHours * 60 * 60 * 1000).toISOString()
    : undefined;
  return createHazard({ kind, lat, lon, expires_at });
};

export const fetchPlaceVisits = async (
  kind: PlaceKind,
  placeId: string,
): Promise<PlaceVisit[]> => {
  const visits = await getVisits(kind, placeId);
  if (!visits.length) return [];

  const sibaIds = Array.from(new Set(visits.map((v) => String(v.siba_id))));
  const allSibas = await getAllSibas();
  const byId = new Map<string, ShibaType>(
    allSibas.filter((s: ShibaType) => sibaIds.includes(s.id)).map((s: ShibaType) => [s.id, s]),
  );

  return visits.map((v) => ({
    id: v.id,
    place_id: placeId,
    siba_id: String(v.siba_id),
    visited_at: v.visited_at,
    siba_name: byId.get(String(v.siba_id))?.siba_name,
    siba_icon: byId.get(String(v.siba_id))?.siba_icon,
    siba_photo: byId.get(String(v.siba_id))?.photos,
  })) as PlaceVisit[];
};

export const canVisitPlaceAgain = (visitedAt?: string | null) => {
  if (!visitedAt) return true;
  const visitedTs = new Date(visitedAt).getTime();
  if (!Number.isFinite(visitedTs)) return true;
  return Date.now() - visitedTs >= PLACE_VISIT_COOLDOWN_MS;
};

export const getNextPlaceVisitAt = (visitedAt?: string | null) => {
  if (!visitedAt) return null;
  const visitedTs = new Date(visitedAt).getTime();
  if (!Number.isFinite(visitedTs)) return null;
  return new Date(visitedTs + PLACE_VISIT_COOLDOWN_MS);
};

export const savePlaceVisit = async ({
  kind,
  placeId,
  authUserId,
  mySiba,
  setMySiba,
}: SavePlaceVisitParams) => {
  if (!authUserId) {
    throw new Error("Нужно войти, чтобы отмечать посещения.");
  }

  const effectiveMySiba = mySiba?.id
    ? mySiba
    : await fetchMySibaForVisit(authUserId, setMySiba);

  if (!effectiveMySiba?.id) {
    throw new Error("Не удалось определить вашу сибу. Попробуйте ещё раз.");
  }

  const visitUser = await getUser(authUserId);
  if (visitUser?.account_type === "breeder") {
    throw new Error("Заводчики не отмечаются в местах.");
  }

  const existingVisits = await getVisits(kind, placeId);
  const myVisits = existingVisits
    .filter((v) => String(v.siba_id) === effectiveMySiba.id)
    .sort((a, b) => new Date(b.visited_at).getTime() - new Date(a.visited_at).getTime());
  const lastVisitedAt = myVisits[0]?.visited_at ?? null;

  if (!canVisitPlaceAgain(lastVisitedAt)) {
    throw new Error("Отмечаться в этом месте можно только раз в 24 часа.");
  }

  await visitPlace(kind, placeId, effectiveMySiba.id);

  const allSibas = await getAllSibas();
  const refreshed = allSibas.find((s: ShibaType) => s.id === effectiveMySiba.id);
  if (refreshed) {
    setMySiba(refreshed);
  }

  return {
    sibaId: effectiveMySiba.id,
    visitedAt: new Date().toISOString(),
  };
};

export const fetchPlaceRatingSummary = async (
  kind: PlaceKind,
  placeId: string,
): Promise<PlaceRatingSummary> => {
  try {
    const result = await getPlaceRating(kind, placeId);
    return {
      average: result.average,
      total: result.count,
      myRating: null,
    };
  } catch {
    return {
      average: null,
      total: 0,
      myRating: null,
    };
  }
};

export const savePlaceRating = async (
  kind: PlaceKind,
  placeId: string,
  _authUserId: string,
  rating: number,
) => {
  await ratePlace(kind, placeId, rating);
};
