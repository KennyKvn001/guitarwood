// Copyright 2026 Earwood
import { defineConfig } from "vitest/config";
import { viteSingleFile } from "vite-plugin-singlefile";

// The FastAPI backend serves /api. Start it in the backend folder.
const backend = "http://127.0.0.1:8787";

export default defineConfig({
  plugins: [viteSingleFile()],
  // Preview uses the same proxy. The page and /api share one origin.
  server: { proxy: { "/api": backend } },
  // Keep the old address: saved charts live in storage for this origin.
  preview: {
    host: "127.0.0.1",
    port: 4173,
    strictPort: true,
    headers: {
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    },
  },
  resolve: { alias: { "@app": new URL("./src", import.meta.url).pathname } },
  test: { environment: "jsdom", include: ["**/*.test.ts", "**/*.test.tsx"] },
});
