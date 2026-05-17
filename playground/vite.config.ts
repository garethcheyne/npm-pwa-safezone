import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import basicSsl from "@vitejs/plugin-basic-ssl";
import path from "node:path";

// Playground that consumes the library straight from `src/` so edits
// in the package hot-reload without a rebuild step.
export default defineConfig({
  root: __dirname,
  plugins: [react(), basicSsl()],
  resolve: {
    alias: {
      "pwa-safezone/css": path.resolve(__dirname, "./styles.css"),
      "pwa-safezone": path.resolve(__dirname, "../src/index.ts"),
    },
  },
  server: {
    host: true,        // bind 0.0.0.0 so the iPhone on the LAN can reach it
    port: 5173,
    strictPort: true,
  },
});
