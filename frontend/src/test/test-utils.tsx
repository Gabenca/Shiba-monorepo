import React from "react";
import type { RenderOptions } from "@testing-library/react";
import { render as rtlRender } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import type { ShibaType, ShibaUser } from "../shared/types";
import { AppContext } from "../shared/context/app-context";
import { MySibaContext } from "../shared/context/my-siba-context";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
}

interface CustomRenderOptions extends Omit<RenderOptions, "wrapper"> {
  authUserId?: string | null;
  user?: Partial<ShibaUser>;
  mySiba?: ShibaType;
  initialEntries?: string[];
}

export function render(
  ui: React.ReactNode,
  options: CustomRenderOptions = {},
) {
  const {
    authUserId = null,
    user = undefined,
    mySiba = undefined,
    initialEntries = ["/"],
    ...renderOptions
  } = options;

  const queryClient = createTestQueryClient();

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={initialEntries}>
        <AppContext.Provider
          value={{
            authUserId,
            isAuthLoading: false,
            user,
            setUser: () => undefined,
            checkAuth: () => undefined,
          }}
        >
          <MySibaContext.Provider value={{ mySiba, setMySiba: () => undefined }}>
            {children}
          </MySibaContext.Provider>
        </AppContext.Provider>
      </MemoryRouter>
    </QueryClientProvider>
  );

  return rtlRender(<>{ui}</>, { wrapper, ...renderOptions });
}

