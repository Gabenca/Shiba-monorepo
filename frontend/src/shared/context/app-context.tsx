import React, { useEffect, useState, useCallback, useMemo, useRef, type Dispatch, type PropsWithChildren, type SetStateAction } from "react";
import type { ShibaUser } from "../types";
import { getMe } from "../api";

type AppContextType = {
  authUserId: string | null;
  isAuthLoading: boolean;
  user?: Partial<ShibaUser>;
  setUser: Dispatch<SetStateAction<Partial<ShibaUser> | undefined>>;
  checkAuth: () => void;
};

const AppContext = React.createContext<AppContextType>({
  authUserId: null,
  isAuthLoading: true,
  user: undefined,
  setUser: () => undefined,
  checkAuth: () => undefined,
});

function getToken(): string | null {
  try {
    return localStorage.getItem("shiba_token");
  } catch {
    return null;
  }
}

function AppProvider({ children }: PropsWithChildren) {
  const [authUserId, setAuthUserId] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [user, setUser] = useState<Partial<ShibaUser>>();

  const initialized = useRef(false);

  const checkAuth = useCallback(async () => {
    setIsAuthLoading(true);
    const token = getToken();
    if (!token) {
      setAuthUserId(null);
      setUser(undefined);
      setIsAuthLoading(false);
      return;
    }

    try {
      const u = await getMe();
      setAuthUserId(u.user_id);
      setUser(u);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "Unauthorized") {
        localStorage.removeItem("shiba_token");
      }
      setAuthUserId(null);
      setUser(undefined);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    checkAuth();
  }, [checkAuth]);

  const value = useMemo<AppContextType>(() => ({
    authUserId,
    isAuthLoading,
    user,
    setUser,
    checkAuth,
  }), [authUserId, isAuthLoading, user, checkAuth]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export { AppProvider, AppContext };
