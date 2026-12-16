// Copyright 2026 Earwood
import { defineConfig } from "vitest/config";
import { viteSingleFile } from "vite-plugin-singlefile";
import { createChordMiddleware } from "./scripts/chordService.mjs";
export default defineConfig({
  plugins: [
    {
      name: "earwood-chords",
      configureServer(server) {
        server.middlewares.use(createChordMiddleware());
      },
    },
    viteSingleFile(),
  ],
  resolve: { alias: { "@app": new URL("./src", import.meta.url).pathname } },
  test: { environment: "jsdom", include: ["**/*.test.ts", "**/*.test.tsx"] },
});
