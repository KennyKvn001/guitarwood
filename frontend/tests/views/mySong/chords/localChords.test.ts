// Copyright 2026 Earwood
import { afterEach, expect, it, vi } from "vitest";
import { getTranslation as t } from "@app/i18n/songText";
import {
  analyzeLocal,
  refineTempo,
  readLocalGuide,
} from "@app/views/mySong/chords/localChords";
import {
  buildChart,
  parseChord,
  indexAt,
  maximumDuration,
} from "@app/views/mySong/youtube/chordChart";
import { chordTones, label } from "@app/views/mySong/songDraft";

const example = {
  duration: 6,
  tempo: 80,
  key: "C:maj",
  segments: [
    { start: 0, end: 1.53, label: "C:maj" },
    { start: 1.53, end: 3.01, label: "A:min" },
    { start: 3.01, end: 6, label: "G:7" },
  ],
};
afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

it("translates extended chords into playable pitches and marks reduced shapes", () => {
  for (const [symbol, notes, simplified] of [
    ["Bb:min7", [10, 1, 5, 8], false],
    ["Dsus4", [2, 7, 9], false],
    ["B:dim7", [11, 2, 5], true],
    ["A:maj/3", [9, 1, 4], true],
    ["F:maj/b7", [5, 9, 0, 3], true],
    ["C:sus4(b7)", [0, 5, 7, 10], false],
  ] as const) {
    const parsed = parseChord(symbol);
    expect(parsed?.simplified).toBe(simplified);
    expect(parsed && chordTones(parsed.chord)).toEqual(notes);
  }
  expect(parseChord("N")).toBeNull();
});

it("maps a mid-bar change to beat three and follows the next bar across its boundary", () => {
  const chart = buildChart(example);
  expect(chart?.estimatedGrid).toBe(true);
  const bars = chart?.bars ?? [];
  expect(
    bars.map((bar) => bar.changes.map((change) => change && label(change))),
  ).toEqual([
    ["C", null, "Am", null],
    ["G7", null, null, null],
  ]);
  expect(indexAt(bars, 2.99)).toBe(0);
  expect(indexAt(bars, 3)).toBe(1);
  expect(indexAt(bars, 6)).toBe(1);
});

it("keeps measured bars even when they differ from the estimated tempo", () => {
  const chart = buildChart({
    ...example,
    key: "unknown",
    tempo: -1,
    measure_lattice: {
      measures: [
        { start_time: 0, end_time: 2.9, meter: "3/4" },
        { start_time: 2.9, end_time: 6, meter: "3/4" },
      ],
    },
  });
  expect(chart?.estimatedGrid).toBe(false);
  expect(chart?.tempo).toBe(90);
  expect(chart?.key).toBeNull();
  expect(chart?.bars[1].start).toBe(2.9);
  expect(chart?.bars[1].changes).toHaveLength(3);
});

it("explains unsupported symbols and simplifications without treating silence as music", () => {
  const chart = buildChart({
    ...example,
    segments: [
      { start: 0, end: 2, label: "C:maj9" },
      { start: 2, end: 3, label: "unknown" },
      { start: 3, end: 6, label: "N" },
    ],
  });
  expect(chart?.skipped).toEqual(["unknown"]);
  expect(chart?.reduced).toEqual(["C:maj9 → Cmaj7"]);
  expect(chart?.bars[1].changes.every((value) => value === null)).toBe(true);
  expect(
    buildChart({ ...example, segments: [{ start: 0, end: 6, label: "N" }] }),
  ).toBeNull();
  expect(buildChart({ ...example, duration: maximumDuration + 1 })).toBeNull();
  expect(buildChart({ ...example, segments: [] })).toBeNull();
});

it("nudges an approximate pulse to steady chord boundaries and avoids guessing from one interval", () => {
  expect(refineTempo(77, [0, 3, 6, 9, 12])).toBe(80);
  expect(refineTempo(77, [0, 3])).toBe(77);
});

it("rejects a silent recording before loading the neural network", async () => {
  const worker = vi.fn();
  vi.stubGlobal("Worker", worker);
  vi.stubGlobal(
    "OfflineAudioContext",
    class {
      async decodeAudioData() {
        return {
          length: 44_100,
          duration: 2,
          numberOfChannels: 1,
          getChannelData: () => new Float32Array(44_100),
        };
      }
    },
  );
  const file = new File(["silent"], "silence.wav");
  await expect(
    analyzeLocal(file, new AbortController().signal, vi.fn()),
  ).rejects.toThrow(t("msgSilence"));
  expect(worker).not.toHaveBeenCalled();
});

it("reopens a local chart as an acoustic guide without retaining recorded samples", () => {
  const reference = { id: "u7k_11C-ab2", start: 12 };
  localStorage.setItem(
    "earwood.local.last." + reference.id,
    JSON.stringify({ ...example, stamp: 42, offset: 12 }),
  );
  const guide = readLocalGuide(reference)?.();
  expect(guide?.local).toBe(true);
  expect(guide?.reference).toEqual(reference);
  expect(guide?.study.samples).toHaveLength(0);
  expect(guide?.chart?.bars).toHaveLength(2);
  expect(guide?.file).toBeInstanceOf(File);
  expect(guide?.storageKey).toBe("earwood.local.42");
});
it("keeps the last microphone guide separate from an imported video", () => {
  localStorage.setItem(
    "earwood.local.last.capture",
    JSON.stringify({ ...example, stamp: 56 }),
  );
  const guide = readLocalGuide()?.();
  expect(guide?.storageKey).toBe("earwood.local.56");
  expect(guide?.reference).toBeUndefined();
  expect(readLocalGuide({ id: "u7k_11C-ab2", start: 0 })).toBeUndefined();
});
