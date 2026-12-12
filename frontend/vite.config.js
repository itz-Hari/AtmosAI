import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  base: "/weather-app/",
  plugins: [react()],
  server: { proxy: { "/api": { target: process.env.VITE_API_PROXY_TARGET || "http://localhost:5000", changeOrigin: true } } }
});