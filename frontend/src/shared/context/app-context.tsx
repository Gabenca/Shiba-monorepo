import React, { useEffect, useState, useCallback, useMemo, useRef, type Dispatch, type PropsWithChildren, type SetStateAction } from "react";
import type { ShibaType, ShibaUser } from "../types";
import { getMe, getAllSibas, getMySiba } from "../api";
import { resetAuthInterceptors } from "../api/client";

type AppContextType = {
  authUserId: string | null;
  isAuthLoading: boolean;
  user?: Partial<ShibaUser>;
  setUser: Dispatch<SetStateAction<Partial<ShibaUser> | undefined>>;
  mySiba?: ShibaType;
  setMySiba: Dispatch<SetStateAction<ShibaType | undefined>>;
  sibaIns: ShibaType[];
  setSibaIns: Dispatch<SetStateAction<ShibaType[]>>;
  checkAuth: () => void;
};

const AppContext = React.createContext<AppContextType>({
  authUserId: null,
  isAuthLoading: true,
  user: undefined,
  setUser: () => undefined,
  mySiba: undefined,
  setMySiba: () => undefined,
  sibaIns: [],
  setSibaIns: () => undefined,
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
  const [mySiba, setMySiba] = useState<ShibaType>();
  const [sibaIns, setSibaIns] = useState<ShibaType[]>([]);

  const initialized = useRef(false);

  const checkAuth = useCallback(async () => {
    setIsAuthLoading(true);
    const token = getToken();
    if (!token) {
      setAuthUserId(null);
      setUser(undefined);
      setMySiba(undefined);
      setIsAuthLoading(false);
      return;
    }

    try {
      const u = await getMe();
      setAuthUserId(u.user_id);
      setUser(u);
      const s = await getMySiba();
      if (s) setMySiba(s);
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "Unauthorized") {
        localStorage.removeItem("shiba_token");
        resetAuthInterceptors();
      }
      setAuthUserId(null);
      setUser(undefined);
      setMySiba(undefined);
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    getAllSibas().then(setSibaIns).catch((err: unknown) => {
      console.warn("Failed to load sibas:", err);
    });
  }, [authUserId]);

  const value = useMemo<AppContextType>(() => ({
    authUserId,
    isAuthLoading,
    user,
    setUser,
    mySiba,
    setMySiba,
    sibaIns,
    setSibaIns,
    checkAuth,
  }), [authUserId, isAuthLoading, user, mySiba, sibaIns, checkAuth]);

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export { AppProvider, AppContext };
