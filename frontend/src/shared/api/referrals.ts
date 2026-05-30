import { api } from "./client";

const PROMO_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generatePromoCode(): string {
  const chars: string[] = [];
  const randomValues = new Uint32Array(6);
  crypto.getRandomValues(randomValues);
  for (let i = 0; i < 6; i++) {
    chars.push(PROMO_ALPHABET[randomValues[i] % PROMO_ALPHABET.length]);
  }
  return `SIBA-${chars.join("")}`;
}

export function normalizePromoCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9-]/g, "").trim();
}

export async function linkUsersByInviteCode(code: string): Promise<void> {
  if (!code) return;
  await api.post("/referrals/link", { code });
}

export async function fetchReferralCount(): Promise<number> {
  const res = await api.get<{ count: number }>("/referrals/count");
  return res.count;
}
