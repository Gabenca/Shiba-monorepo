import { getAllSibas } from "../api";
import type { SibaMini } from "./event-calendar.types";
import type { ShibaType } from "../types";

export const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

export const monthEnd = (d: Date) => new Date(d.getFullYear(), d.getMonth() + 1, 0);

export const dayStart = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate());

export const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;

export const formatMonth = (d: Date) =>
  d.toLocaleDateString("ru-RU", { month: "long", year: "numeric" });

export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

export const normalizeCoords = (coords: unknown): [number, number] | null => {
  if (!Array.isArray(coords) || coords.length < 2) return null;
  const lat = Number(coords[0]);
  const lng = Number(coords[1]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return [lat, lng];
};

export const parseCoordsFromAddress = (
  value: string,
): [number, number] | null => {
  const trimmed = value.trim();
  if (!trimmed.startsWith("[") || !trimmed.endsWith("]")) return null;
  try {
    const parsed = JSON.parse(trimmed);
    if (!Array.isArray(parsed) || parsed.length < 2) return null;
    const lat = Number(parsed[0]);
    const lng = Number(parsed[1]);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    return [lat, lng];
  } catch {
    return null;
  }
};

export const fetchSibaByUserMap = async (userIds: string[]) => {
  if (!userIds.length) return new globalThis.Map<string, SibaMini>();

  const sibas = await getAllSibas();
  const filtered = sibas.filter((s: ShibaType) => userIds.includes(s.siba_user_id));

  return new globalThis.Map<string, SibaMini>(
    filtered.map((s: ShibaType) => [
      s.siba_user_id,
      {
        id: s.id,
        siba_user_id: s.siba_user_id,
        siba_name: s.siba_name,
        siba_icon: s.siba_icon,
        photos: s.photos ?? null,
        community_id: s.community_id ?? null,
        community_title: s.community_title ?? null,
        community_avatar_url: s.community_avatar_url ?? null,
        community_tg_link: s.community_tg_link ?? null,
      },
    ]),
  );
};
