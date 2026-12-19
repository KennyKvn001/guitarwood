// Copyright 2026 Earwood
import * as ort from "./runtime/ort.wasm.min.mjs";
import { ARTIFACTS, createLVChordia, SAMPLE_RATE } from "./engine/index.js";

ort.env.wasm.numThreads = 1;
ort.env.wasm.wasmPaths = new URL("./runtime/", import.meta.url).href;
const artifacts = Object.fromEntries(
  Object.entries({
    model: "lv_chordia.onnx",
    dspIndex: "dsp/manifest.json",
    chords: "chords.json",
  }).map(([name, file]) => [
    name,
    {
      sha256: ARTIFACTS[name].sha256,
      url: new URL("./model/" + file, import.meta.url).href,
    },
  ]),
);
const chunkSeconds = 48;
const contextSeconds = 3;
const phases = {
  model: 0.04,
  tuning: 0.1,
  cqt: 0.19,
  inference: 0.4,
  decoding: 0.92,
  complete: 1,
};

export async function predict(
  samples,
  onProgress,
  engine = createLVChordia({ ort, artifacts }),
) {
  const duration = samples.length / SAMPLE_RATE;
  const segments = [];
  // Context on each side keeps the chord at a chunk boundary from being
  // decoded as a new intro. Only keep the center of each prediction.
  const parts = Math.ceil(duration / chunkSeconds);
  try {
    for (let index = 0; index < parts; index++) {
      const start = (index * duration) / parts;
      const end = ((index + 1) * duration) / parts;
      const from = Math.max(
        0,
        Math.round((start - contextSeconds) * SAMPLE_RATE),
      );
      const to = Math.min(
        samples.length,
        Math.round((end + contextSeconds) * SAMPLE_RATE),
      );
      const offset = from / SAMPLE_RATE;
      const result = await engine.analyze(samples.subarray(from, to), {
        onProgress: ({ stage }) =>
          onProgress(
            Math.floor((100 * (index + (phases[stage] ?? 0))) / parts),
          ),
      });
      for (const [begin, finish, label] of result.rawChords) {
        const left = Math.max(start, offset + begin);
        const right = Math.min(end, offset + finish);
        if (right <= left || label === "N") {
          continue;
        }
        const previous = segments.at(-1);
        if (previous?.label === label && left - previous.end <= 0.04) {
          previous.end = right;
        } else {
          segments.push({ label, start: left, end: right });
        }
      }
    }
    return segments;
  } finally {
    await engine.dispose();
  }
}
if (typeof self !== "undefined" && typeof document === "undefined") {
  self.onmessage = async ({ data }) => {
    try {
      const segments = await predict(data, (progress) =>
        self.postMessage({ progress }),
      );
      self.postMessage({ segments });
    } catch (error) {
      console.warn(
        "GuitarWood chord analysis",
        error instanceof Error ? error.message : "runtime error",
      );
      self.postMessage({ failed: true });
    }
  };
}
