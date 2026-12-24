// Copyright 2026 Earwood
import { defineConfig } from "vitest/config";
import { viteSingleFile } from "vite-plugin-singlefile";

// The FastAPI backend serves /api. Start it in the backend folder.
const backend = "http://127.0.0.1:8787";

export default defineConfig({
  plugins: [viteSingleFile()],
  server: { proxy: { "/api": backend } },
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
  test: {
    environment: "jsdom",
    include: ["tests/**/*.test.{ts,tsx}"],
  },
});
