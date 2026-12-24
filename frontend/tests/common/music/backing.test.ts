// Copyright 2026 Earwood
// @vitest-environment node
import { expect, it } from "vitest";
import {
  tracks,
  chordAt,
  arrange,
  transposeText,
} from "@app/common/music/backing";

it("keeps the chord names, pitches and bar lengths consistent through transposition", () => {
  for (const [index, track] of tracks.entries()) {
    for (const text of [track.experiment, track.create]) {
      expect(transposeText(text, 0)).toBe(text);
    }
    for (let shift = 0; shift < 6; shift++) {
      for (const symbol of track.bars) {
        const chord = chordAt(symbol, shift, index);
        expect(transposeText(symbol, shift)).toBe(chord.name);
        const { sequence, lengths } = arrange(index, symbol, shift);
        expect(sequence).toHaveLength(4 * track.unit);
        expect(sequence[0][0]).toBe(chord.pitches[0]);
        expect(
          sequence
            .flat()
            .every((n) => Number.isInteger(n) && n >= 40 && n <= 77),
        ).toBe(true);
        expect(lengths.every((x) => x > 0)).toBe(true);
      }
    }
  }
});

const intervals: Record<string, number[]> = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m9: [0, 2, 3, 7, 10],
};

it("plays the expected chord tones and passing notes for every backing style", () => {
  for (const [style, track] of tracks.entries()) {
    for (const symbol of new Set(track.bars)) {
      for (let shift = 0; shift <= 5; shift++) {
        const chord = chordAt(symbol, shift, style);
        const quality = symbol.slice(1);
        const actual = [
          ...new Set(
            chord.pitches.map((pitch) => (pitch - chord.pitches[0]) % 12),
          ),
        ].sort((a, b) => a - b);
        expect(actual, symbol).toEqual(
          intervals[quality].filter(
            (value) => value !== 7 || !(style === 2 || symbol === "Dm9"),
          ),
        );
        const allowed = new Set(chord.pitches);
        if (style === 1) {
          allowed.add(chord.pitches[0] + 9);
        }
        if (["Dm9", "Am9"].includes(symbol)) {
          allowed.add(chord.pitches[chord.pitches.length - 1] + 1);
        }
        const { sequence } = arrange(style, symbol, shift);
        for (const note of sequence.flat()) {
          expect(allowed.has(note), symbol + " " + note).toBe(true);
        }
      }
    }
  }
});
