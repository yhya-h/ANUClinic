import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    port: 5173,
    proxy: {
      // Keep in sync with src/ANUClinic.Api/Properties/launchSettings.json
      "/api": { target: "https://localhost:7028", secure: false },
    },
  },
});
