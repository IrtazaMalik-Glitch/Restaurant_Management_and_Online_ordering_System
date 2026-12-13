// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    // Every request starting with /api is forwarded to the Express backend.
    // Because the browser sees the same address, the login cookie works easily.
    proxy: {
      // API_TARGET can be set to use a backend on another port (default: 5000)
      "/api": process.env.API_TARGET || "http://localhost:5000",
    },
  },
});
