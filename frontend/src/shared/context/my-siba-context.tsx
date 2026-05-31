import React, { useState, type Dispatch, type PropsWithChildren, type SetStateAction } from "react";
import type { ShibaType } from "../types";

type MySibaContextType = {
  mySiba: ShibaType | undefined;
  setMySiba: Dispatch<SetStateAction<ShibaType | undefined>>;
};

const MySibaContext = React.createContext<MySibaContextType>({
  mySiba: undefined,
  setMySiba: () => undefined,
});

function MySibaProvider({ children, initial }: PropsWithChildren<{ initial?: ShibaType }>) {
  const [mySiba, setMySiba] = useState<ShibaType | undefined>(initial);
  return <MySibaContext.Provider value={{ mySiba, setMySiba }}>{children}</MySibaContext.Provider>;
}

export { MySibaProvider, MySibaContext };
