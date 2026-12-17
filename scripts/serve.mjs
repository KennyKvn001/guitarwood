// Copyright 2026 Earwood
import { createServer } from "node:http";
import { extname } from "node:path";
import { readFile } from "node:fs/promises";
import { createChordMiddleware } from "./chordService.mjs";

const port = Number(process.env.PORT ?? 4173);
const addresses = new Set(["127.0.0.1:" + port, "localhost:" + port]);
const chords = createChordMiddleware();
const page = new URL("../dist/index.html", import.meta.url);
const modelFiles = new URL("../dist/", import.meta.url);
const mediaTypes = new Map([
  [".js", "text/javascript"],
  [".mjs", "text/javascript"],
  [".json", "application/json"],
  [".wasm", "application/wasm"],
]);
const server = createServer(async (input, output) => {
  output.setHeader("Cache-Control", "no-store");
  output.setHeader("X-Content-Type-Options", "nosniff");
  output.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  const host = input.headers.host;
  if (!addresses.has(host)) {
    output.writeHead(403).end();
    return;
  }
  const path = input.url.split("?")[0];
  if (
    ["/", "/GuitarWood.html", "/Earwood.html", "/index.html"].includes(path) &&
    ["GET", "HEAD"].includes(input.method)
  ) {
    try {
      const contents = await readFile(page);
      output
        .writeHead(200, { "Content-Type": "text/html; charset=utf-8" })
        .end(contents);
    } catch {
      output.writeHead(503).end("Run pnpm build first.");
    }
    return;
  }
  if (
    /^\/chord-model\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]+)*$/.test(
      path,
    ) &&
    ["GET", "HEAD"].includes(input.method)
  ) {
    try {
      const data = await readFile(new URL(path.slice(1), modelFiles));
      output
        .writeHead(200, {
          "Content-Type":
            mediaTypes.get(extname(path)) ?? "application/octet-stream",
          "Cache-Control": "private, max-age=3600",
        })
        .end(data);
    } catch {
      output.writeHead(404).end();
    }
    return;
  }
  await chords(input, output, () => output.writeHead(404).end());
});
server.listen(port, "127.0.0.1", () =>
  console.log("GuitarWood  http://127.0.0.1:" + port + "/GuitarWood.html"),
);
