import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: "mysite.local",
    port: 5173,
  },
  build: {
    outDir: "build",
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react-router")) return "vendor";
          if (id.includes("node_modules/react")) return "vendor";
          if (id.includes("node_modules/@mui") || id.includes("node_modules/@emotion")) return "mui";
          if (id.includes("ymap3-components") || id.includes("ymaps3")) return "maps";
          if (id.includes("@tanstack/react-query")) return "query";
          if (id.includes("react-hook-form")) return "forms";
        },
      },
    },
  },
});
