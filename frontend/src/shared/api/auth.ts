import { api, setToken, setRefreshToken, getRefreshToken, resetAuthInterceptors } from "./client";

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    user_id: string;
    email: string;
    nickname: string;
    tgname: string;
    is_show_tgname: boolean;
    account_type: "owner" | "breeder" | null;
    kennel_name?: string;
    kennel_city?: string;
    kennel_prefix?: string;
    promo_code?: string;
    invited_by_code?: string;
    community_id?: string;
    community_title?: string;
    community_avatar_url?: string;
    community_tg_link?: string;
    created_at: string;
    updated_at: string;
  };
}

export async function register(dto: {
  email: string;
  password: string;
  nickname: string;
  tgname?: string;
  is_show_tgname?: boolean;
  invited_by_code?: string;
  siba_name: string;
  siba_icon?: string;
  siba_gender: string;
  coordinates?: number[];
  account_type?: string;
  kennel_name?: string;
  kennel_city?: string;
  kennel_prefix?: string;
}): Promise<AuthResponse> {
  const res = await api.postNoAuth<AuthResponse>("/auth/register", dto);
  setToken(res.access_token);
  setRefreshToken(res.refresh_token);
  return res;
}

export async function login(dto: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const res = await api.postNoAuth<AuthResponse>("/auth/login", dto);
  setToken(res.access_token);
  setRefreshToken(res.refresh_token);
  return res;
}

export async function refreshAccessToken(): Promise<string> {
  const refresh_token = getRefreshToken();
  if (!refresh_token) throw new Error("No refresh token");
  const res = await fetch(
    `${import.meta.env.VITE_API_URL ?? "http://localhost:4000/api"}/auth/refresh`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token }),
    },
  );
  if (!res.ok) throw new Error("Refresh failed");
  const body = (await res.json()) as { access_token: string; refresh_token: string };
  setToken(body.access_token);
  setRefreshToken(body.refresh_token);
  return body.access_token;
}

export function logout() {
  setToken(null);
  setRefreshToken(null);
  resetAuthInterceptors();
}
