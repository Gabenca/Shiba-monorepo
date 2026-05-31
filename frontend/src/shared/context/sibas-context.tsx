import React, { useEffect, useRef, useState, type Dispatch, type PropsWithChildren, type SetStateAction } from "react";
import type { ShibaType } from "../types";
import { getAllSibas } from "../api";

type SibasContextType = {
  sibaIns: ShibaType[];
  setSibaIns: Dispatch<SetStateAction<ShibaType[]>>;
};

const SibasContext = React.createContext<SibasContextType>({
  sibaIns: [],
  setSibaIns: () => undefined,
});

function SibasProvider({ children }: PropsWithChildren) {
  const [sibaIns, setSibaIns] = useState<ShibaType[]>([]);
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    getAllSibas().then(setSibaIns).catch((err: unknown) => {
      console.warn("Failed to load sibas:", err);
    });
  }, []);

  return <SibasContext.Provider value={{ sibaIns, setSibaIns }}>{children}</SibasContext.Provider>;
}

export { SibasProvider, SibasContext };
