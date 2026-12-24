// Copyright 2026 Earwood
import { loadEnv } from "vite";
import { defineConfig } from "vitest/config";
import { viteSingleFile } from "vite-plugin-singlefile";

export default defineConfig(({ mode }) => {
  const { BACKEND_URL_DEV, BACKEND_URL_PROD } = loadEnv(
    mode,
    ".",
    "BACKEND_URL_",
  );
  const target =
    (mode === "production" && BACKEND_URL_PROD?.trim()) ||
    BACKEND_URL_DEV?.trim();

  return {
    plugins: [viteSingleFile()],
    server: {
      proxy: target ? { "/api": { target, changeOrigin: true } } : undefined,
    },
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
  };
});
