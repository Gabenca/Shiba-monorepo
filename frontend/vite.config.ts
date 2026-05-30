import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "build",
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          mui: ["@mui/material", "@mui/styled-engine", "@emotion/react", "@emotion/styled"],
          maps: ["@pbe/react-yandex-maps"],
          query: ["@tanstack/react-query"],
          forms: ["react-hook-form"],
        },
      },
    },
  },
});
