const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000/api";

let isRedirecting = false;
let isRefreshing = false;
let pendingRequests: Array<{
  resolve: () => void;
  reject: (reason: unknown) => void;
}> = [];

function getToken(): string | null {
  try {
    return localStorage.getItem("shiba_token") ?? null;
  } catch {
    return null;
  }
}

function getRefreshToken(): string | null {
  try {
    return localStorage.getItem("shiba_refresh_token") ?? null;
  } catch {
    return null;
  }
}

export { getRefreshToken };

export function resetAuthInterceptors() {
  isRedirecting = false;
  isRefreshing = false;
  pendingRequests = [];
}

export function setToken(token: string | null) {
  if (token) {
    localStorage.setItem("shiba_token", token);
  } else {
    localStorage.removeItem("shiba_token");
  }
}

export function setRefreshToken(token: string | null) {
  if (token) {
    localStorage.setItem("shiba_refresh_token", token);
  } else {
    localStorage.removeItem("shiba_refresh_token");
  }
}

async function attemptRefresh(): Promise<boolean> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return false;

  try {
    const res = await fetch(`${BASE_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!res.ok) return false;
    const body = (await res.json()) as { access_token: string; refresh_token: string };
    setToken(body.access_token);
    setRefreshToken(body.refresh_token);
    return true;
  } catch {
    return false;
  }
}

function clearAuthAndRedirect() {
  if (isRedirecting) return;
  isRedirecting = true;
  setToken(null);
  setRefreshToken(null);
  window.location.hash = "#/login";
}

async function handle401() {
  if (!isRefreshing) {
    isRefreshing = true;
    const ok = await attemptRefresh();
    const queue = pendingRequests;
    pendingRequests = [];
    isRefreshing = false;
    if (ok) {
      queue.forEach(({ resolve }) => resolve());
    } else {
      const err = new Error("Unauthorized");
      queue.forEach(({ reject }) => reject(err));
      clearAuthAndRedirect();
      throw err;
    }
  } else {
    await new Promise<void>((resolve, reject) => {
      pendingRequests.push({ resolve, reject });
    });
  }
}

async function request<T = unknown>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    await handle401();
    const newToken = getToken();
    if (newToken) {
      headers["Authorization"] = `Bearer ${newToken}`;
      const retryRes = await fetch(`${BASE_URL}${path}`, { ...options, headers });
      if (retryRes.ok) {
        if (retryRes.status === 204) return undefined as T;
        return retryRes.json();
      }
      const retryBody = await retryRes.json().catch(() => ({}));
      throw new Error(retryBody.message ?? `Request failed: ${retryRes.status}`);
    }
    return undefined as T;
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message ?? `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  get: <T = unknown>(path: string) => request<T>(path),
  post: <T = unknown>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined }),
  postNoAuth: <T = unknown>(path: string, body?: unknown) =>
    fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    }).then(async (res) => {
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message ?? `Request failed: ${res.status}`);
      }
      return res.json() as T;
    }),
  patch: <T = unknown>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }),
  put: <T = unknown>(path: string, body?: unknown) =>
    request<T>(path, { method: "PUT", body: body ? JSON.stringify(body) : undefined }),
  delete: <T = unknown>(path: string) =>
    request<T>(path, { method: "DELETE" }),
  upload: async <T = unknown>(path: string, file: File, subpath = "general"): Promise<T> => {
    const token = getToken();
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${BASE_URL}${path}?subpath=${encodeURIComponent(subpath)}`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (res.status === 401) {
      await handle401();
      const newToken = getToken();
      if (newToken) {
        const retryRes = await fetch(`${BASE_URL}${path}?subpath=${encodeURIComponent(subpath)}`, {
          method: "POST",
          headers: { Authorization: `Bearer ${newToken}` },
          body: form,
        });
        if (retryRes.ok) return retryRes.json();
        const retryBody = await retryRes.json().catch(() => ({}));
        throw new Error(retryBody.message ?? "Upload failed");
      }
      throw new Error("Unauthorized");
    }
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.message ?? "Upload failed");
    }
    return res.json();
  },
};
