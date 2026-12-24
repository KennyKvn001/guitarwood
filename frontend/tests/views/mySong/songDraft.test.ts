// Copyright 2026 Earwood
import { it, expect } from "vitest";
import {
  analyzeRecording,
  analyzeSlice,
  analysisRate,
  triad,
  pitchClass,
  type Harmony,
} from "@app/views/mySong/songAnalysis";
import {
  chordShape,
  arrangePhrase,
  blankPhrase,
  canReach,
  pickPlace,
  nextPhrase,
  initialProject,
  tabText,
  counts,
  timeAt,
  type Meter,
} from "@app/views/mySong/songDraft";
import { pitch } from "@app/common/music/arrangements";
function progression(bars: number[][]) {
  const length = analysisRate * bars.length;
  const data = Float32Array.from({ length }, (_, i) => {
    const chord = bars[Math.floor(i / analysisRate)];
    return chord.reduce(
      (result, note) =>
        result +
        0.18 *
          Math.sin(
            (2 * Math.PI * 440 * 2 ** ((note - 69) / 12) * i) / analysisRate,
          ),
      0,
    );
  });
  return analyzeRecording({
    duration: bars.length,
    length,
    numberOfChannels: 1,
    getChannelData: () => data,
  });
}
it("distinguishes a major progression and a transposed minor chord from the actual samples", () => {
  const recording = progression([
    [48, 52, 55],
    [53, 57, 60],
    [55, 59, 62],
    [48, 52, 55],
  ]);
  expect(recording.keys[0]).toEqual({ root: 0, quality: "major" });
  expect(analyzeSlice(recording, 1, 2).chords[0]).toEqual({
    root: 5,
    quality: "major",
  });
  expect(analyzeSlice(progression([[50, 53, 57]]), 0, 1).chords[0]).toEqual({
    root: 2,
    quality: "minor",
  });
});
it("changes melody hints with the selected recording time and stays quiet for silence", () => {
  const recording = progression([[64], [67], []]);
  expect(analyzeSlice(recording, 0.2, 0.5).notes[0]).toBe(64);
  expect(analyzeSlice(recording, 1, 1.25).notes[0]).toBe(67);
  expect(analyzeSlice(recording, 2, 3).notes).toEqual([]);
  expect(progression([[], []]).keys).toEqual([]);
});
it("gives 24 complete playable triads with roots on the bass strings", () => {
  for (const quality of ["major", "minor"] as const) {
    for (let root = 0; root < 12; root++) {
      const chord = { root, quality };
      const positions = chordShape(chord);
      expect(positions).toHaveLength(3);
      expect(canReach(positions)).toBe(true);
      expect(pitchClass(pitch(positions[0]))).toBe(root);
      expect(positions.map((place) => pitchClass(pitch(place))).sort()).toEqual(
        triad(chord).sort(),
      );
    }
  }
});
it("keeps both outside notes playable for every key and fret, including high neck positions", () => {
  for (let root = 0; root < 12; root++) {
    for (let string = 1; string <= 3; string++) {
      for (let fret = 0; fret <= 12; fret++) {
        const phrase = blankPhrase(0, 2);
        phrase.changes[0] = { root, quality: "major" };
        phrase.melody[0] = String(string) + fret;
        const cell = arrangePhrase(phrase, "pinch")[0];
        expect(cell.places).toHaveLength(2);
        expect(canReach(cell.places), cell.places.join(" ")).toBe(true);
        expect(cell.top[0]).toBe(phrase.melody[0]);
      }
    }
  }
});
it("keeps the sung pitch class on a treble string, including low and high voices", () => {
  for (let note = 36; note <= 87; note++) {
    const place = pickPlace(note);
    expect(Number(place[0])).toBeLessThanOrEqual(3);
    expect(pitchClass(pitch(place))).toBe(pitchClass(note));
  }
});
it("writes guitar tab from user changes and preserves the length and count of the next bar", () => {
  const key: Harmony = { root: 0, quality: "major" };
  const project = initialProject(6, 80);
  project.key = key;
  for (const meter of [3, 4, 6] as Meter[]) {
    const bar = blankPhrase(0, 2, meter);
    bar.changes[0] = key;
    bar.melody[0] = "10";
    bar.changes[1] = { root: 7, quality: "major" };
    const row = arrangePhrase(bar, "full");
    expect(row.length).toBe(counts(meter).length);
    expect(row[0].places).toHaveLength(2);
    expect(row[1].middle).toHaveLength(1);
    expect(row.at(-1)?.symbol).toBe("G");
    const next = nextPhrase(bar, 10);
    expect(next.meter).toBe(meter);
    expect(timeAt(next, 0)).toBe(2);
    expect(timeAt(next, next.melody.length)).toBe(4);
    project.bars = [bar, next];
    expect(tabText("My tune", project)).toContain("e |0");
  }
});
it("plays the root, third and seventh as a compact shape for all dominant, major and minor sevenths", () => {
  for (let root = 0; root < 12; root++) {
    for (const type of [
      { quality: "major", seventh: "major" },
      { quality: "major", seventh: "minor" },
      { quality: "minor", seventh: "minor" },
    ] as const) {
      const chord = { ...type, root };
      const shape = chordShape(chord);
      expect(shape).toHaveLength(3);
      expect(canReach(shape)).toBe(true);
      const expected = [
        root,
        pitchClass(root + (type.quality === "major" ? 4 : 3)),
        pitchClass(root + (type.seventh === "major" ? 11 : 10)),
      ];
      expect(shape.map((place) => pitchClass(pitch(place))).sort()).toEqual(
        expected.sort(),
      );
    }
  }
});
