const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";
const SERVER_BASE = API_BASE.replace(/\/api\/?$/, "");

export function resolveImageUrl(path: string | null | undefined): string | undefined {
  if (!path) return undefined;
  const trimmed = path.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  if (trimmed.startsWith("data:image/")) return trimmed;
  if (trimmed.startsWith("/uploads/")) return `${SERVER_BASE}${trimmed}`;
  return trimmed;
}
