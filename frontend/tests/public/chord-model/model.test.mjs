// Copyright 2026 Earwood
import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createServer } from "vite";

const root = new URL("../../../public/chord-model/", import.meta.url);
const { createLVChordia, ARTIFACTS } = await import(
  new URL("engine/index.js", root)
);
const ort = await import(new URL("runtime/ort.wasm.min.mjs", root));
const { predict } = await import(new URL("analyze.mjs", root));

// The resampler uses CommonJS globals only in Node. Keep this shim in the isolated test process.
globalThis.require = createRequire(import.meta.url);
globalThis.__dirname = import.meta.dirname;
const local = "http://localhost/";
const localUrl = (file) => new URL(file, local).href;
const createOfflineAnalyzer = () =>
  createLVChordia({
    ort,
    soxrWasmUrl: localUrl("engine/assets/soxr.wasm"),
    artifacts: Object.fromEntries(
      Object.entries({
        model: "lv_chordia.onnx",
        dspIndex: "dsp/manifest.json",
        chords: "chords.json",
      }).map(([name, file]) => [
        name,
        { sha256: ARTIFACTS[name].sha256, url: localUrl("model/" + file) },
      ]),
    ),
    fetch: async (url) => {
      assert.ok(url.startsWith(local));
      return new Response(
        await readFile(new URL(url.slice(local.length), root)),
      );
    },
  });
const modules = await createServer({
  server: { middlewareMode: true, ws: false, watch: null },
  optimizeDeps: { noDiscovery: true },
  appType: "custom",
});
const { demoFile } = await modules.ssrLoadModule(
  "/src/views/mySong/songDemo.ts",
);
const { parseChord, buildChart } = await modules.ssrLoadModule(
  "/src/views/mySong/youtube/chordChart.ts",
);
const { createGuitarTrack } = await modules.ssrLoadModule(
  "/src/views/mySong/guitarTrack.ts",
);
const { chordShape, guitarTones } = await modules.ssrLoadModule(
  "/src/views/mySong/songDraft.ts",
);
const { pitch } = await modules.ssrLoadModule(
  "/src/common/music/arrangements.ts",
);
const { sectionKey } = await modules.ssrLoadModule(
  "/src/views/mySong/chords/sectionKey.ts",
);
await modules.close();
const vocabulary = JSON.parse(
  await readFile(new URL("model/chords.json", root), "utf8"),
);
assert.equal(vocabulary[0].name, "N");
assert.equal(vocabulary.length, 301);
for (const { name } of vocabulary.slice(1)) {
  const parsed = parseChord(name);
  assert.ok(parsed, name);
  const shape = chordShape(parsed.chord);
  assert.equal(shape.length, 3, name);
  assert.deepEqual(
    new Set(shape.map((place) => pitch(place) % 12)),
    new Set(guitarTones(parsed.chord)),
    name,
  );
}
async function transcribe(file) {
  const waveHeaderBytes = 44;
  const samples = Float32Array.from(
    new Int16Array(await file.arrayBuffer(), waveHeaderBytes),
    (n) => n / 32_768,
  );
  return predict(samples, () => {}, createOfflineAnalyzer());
}
const output = await transcribe(demoFile());
assert.deepEqual(
  output.map((point) => point.label),
  ["C:maj", "A:min", "F:maj", "G:maj", "C:maj"],
);
output.forEach((point, index) =>
  assert.ok(Math.abs(point.start - index * 3) < 0.15),
);
console.log(
  "Offline LV-Chordia verified five acoustic guitar chords and their timing.",
);

// An independent one-minute performance crosses the worker's chunk boundary.
// Evaluate the root and seventh separately so a missing colour stays visible.
const voicings = {
  "D:min7": [50, 57, 60, 65],
  "G:7": [43, 47, 50, 55, 59, 65],
  "C:maj7": [48, 52, 55, 59, 64],
  "A:min7": [45, 52, 55, 60, 64],
  "A:7": [45, 52, 55, 61, 64],
  "D:7": [50, 57, 60, 66],
  "E:7": [40, 47, 50, 56, 59, 64],
};
const turnaround = ["D:min7", "G:7", "C:maj7", "A:min7"];
const blues = [
  "A:7",
  "D:7",
  "A:7",
  "A:7",
  "D:7",
  "D:7",
  "A:7",
  "A:7",
  "E:7",
  "D:7",
  "A:7",
  "E:7",
];
const changes = [...turnaround, ...turnaround, ...blues];
const secondsPerBar = 3;
const guitar = createGuitarTrack(changes.length * secondsPerBar);
changes.forEach((symbol, index) => {
  for (const beat of [0, 0.75, 1.5, 2.25]) {
    voicings[symbol].forEach((note, string) =>
      guitar.pluck(
        note,
        index * secondsPerBar + beat + string * 0.017,
        string === 0 ? 0.42 : 0.25,
        0.7,
      ),
    );
  }
});
const performanceChords = await transcribe(guitar.finish("Jazz and blues"));
let exact = 0;
for (const [index, expected] of changes.entries()) {
  const middle = (index + 0.5) * secondsPerBar;
  const predicted = performanceChords.find(
    (segment) => segment.start <= middle && segment.end > middle,
  )?.label;
  assert.ok(predicted, "Missing chord at bar " + (index + 1));
  assert.equal(
    predicted.split(":")[0],
    expected.split(":")[0],
    "Root at bar " + (index + 1),
  );
  if (predicted === expected) {
    exact++;
  }
}
const minimumExact = 18;
assert.ok(exact >= minimumExact);
console.log(
  "Acoustic jazz and blues fixture matched all roots and " +
    exact +
    " of " +
    changes.length +
    " full chord names.",
);
const mixedChart = buildChart({
  segments: performanceChords,
  tempo: 80,
  duration: 60,
});
assert.ok(mixedChart);
assert.equal(mixedChart.bars.length, 20);
assert.deepEqual(sectionKey(mixedChart.bars, 0)?.key, {
  root: 0,
  quality: "major",
});
for (const selected of [8, 19]) {
  assert.deepEqual(sectionKey(mixedChart.bars, selected)?.key, {
    root: 9,
    quality: "major",
  });
}
console.log(
  "Detected different home chords for the C major and A blues sections.",
);
