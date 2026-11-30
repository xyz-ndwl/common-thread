import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" so the site also works in a subfolder (e.g. GitHub Pages: xyz-ndwl.github.io/common-thread)
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { port: 5173 },
  // Three.js is large (~700 KB), but it's a separate chunk loaded only when there is a 3D model to show
  build: { chunkSizeWarningLimit: 800 },
});
