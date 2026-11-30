import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import desktopHoverCss from "./build/desktopHoverCss.js";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  css: { postcss: { plugins: [desktopHoverCss()] } },
  server: { port: 5173, strictPort: true },
});
