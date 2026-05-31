import ReactDOM from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import "./styles/base.sass";
import { App } from "./app";
import { AppProvider } from "./shared/context/app-context";
import { MySibaProvider } from "./shared/context/my-siba-context";
import { SibasProvider } from "./shared/context/sibas-context";
import { CommunityPreviewDrawerProvider } from "./shared/context/community-preview-drawer-provider";
import { queryClient } from "./shared/api/query-client";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement
);

root.render(
  <QueryClientProvider client={queryClient}>
  <AppProvider>
    <MySibaProvider>
      <SibasProvider>
        <CommunityPreviewDrawerProvider>
          <App />
        </CommunityPreviewDrawerProvider>
      </SibasProvider>
    </MySibaProvider>
  </AppProvider>
  </QueryClientProvider>
);
