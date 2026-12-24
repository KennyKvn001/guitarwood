// Copyright 2026 Earwood
// @vitest-environment node
import { resolveConfig } from "vite";
import { afterEach, expect, it, vi } from "vitest";

const developmentOrigin = "http://127.0.0.1:9000";
const productionOrigin = "https://chords.example.com";

afterEach(() => {
  vi.unstubAllEnvs();
});

it("uses BACKEND_URL_DEV during development even when production is configured", async () => {
  vi.stubEnv("BACKEND_URL_DEV", developmentOrigin);
  vi.stubEnv("BACKEND_URL_PROD", productionOrigin);
  const config = await resolveConfig({ mode: "development" }, "serve");

  expect(config.server.proxy?.["/api"]).toMatchObject({
    target: developmentOrigin,
    changeOrigin: true,
  });
});

it("uses BACKEND_URL_PROD for preview and keeps both origins out of the browser environment", async () => {
  vi.stubEnv("BACKEND_URL_DEV", developmentOrigin);
  vi.stubEnv("BACKEND_URL_PROD", productionOrigin);
  const config = await resolveConfig(
    {},
    "serve",
    "production",
    "production",
    true,
  );

  expect(config.preview.proxy?.["/api"]).toMatchObject({
    target: productionOrigin,
    changeOrigin: true,
  });
  expect(config.env).not.toHaveProperty("BACKEND_URL_DEV");
  expect(config.env).not.toHaveProperty("BACKEND_URL_PROD");
});

it("keeps local preview on the development backend when production is blank", async () => {
  vi.stubEnv("BACKEND_URL_DEV", developmentOrigin);
  vi.stubEnv("BACKEND_URL_PROD", "");
  const config = await resolveConfig(
    {},
    "serve",
    "production",
    "production",
    true,
  );

  expect(config.preview.proxy?.["/api"]).toMatchObject({
    target: developmentOrigin,
  });
});

it("leaves the API proxy disabled when both backend URLs are blank", async () => {
  vi.stubEnv("BACKEND_URL_DEV", "");
  vi.stubEnv("BACKEND_URL_PROD", "");
  const config = await resolveConfig({ mode: "development" }, "serve");

  expect(config.server.proxy?.["/api"]).toBeUndefined();
  expect(config.preview.proxy?.["/api"]).toBeUndefined();
});
