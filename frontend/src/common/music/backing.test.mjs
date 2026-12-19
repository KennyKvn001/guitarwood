// Copyright 2026 Earwood
import assert from "node:assert/strict";
import { tracks, chordAt, arrange, transposeText } from "./backing.ts";
for (const [index, track] of tracks.entries()) {
  for (const text of [track.experiment, track.create]) {
    assert.equal(transposeText(text, 0), text);
  }
  for (let shift = 0; shift < 6; shift++) {
    for (const symbol of track.bars) {
      const chord = chordAt(symbol, shift, index);
      assert.equal(transposeText(symbol, shift), chord.name);
      const { sequence, lengths } = arrange(index, symbol, shift);
      assert.equal(sequence.length, 4 * track.unit);
      assert.equal(sequence[0][0], chord.pitches[0]);
      assert(
        sequence.flat().every((n) => Number.isInteger(n) && n >= 40 && n <= 77),
      );
      assert(lengths.every((x) => x > 0));
    }
  }
}
const intervals = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  7: [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  m9: [0, 2, 3, 7, 10],
};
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
      assert.deepEqual(
        actual,
        intervals[quality].filter(
          (value) => value !== 7 || !(style === 2 || symbol === "Dm9"),
        ),
        symbol,
      );
      const allowed = new Set(chord.pitches);
      if (style === 1) {
        allowed.add(chord.pitches[0] + 9);
      }
      if (["Dm9", "Am9"].includes(symbol)) {
        allowed.add(chord.pitches.at(-1) + 1);
      }
      const { sequence } = arrange(style, symbol, shift);
      for (const note of sequence.flat()) {
        assert(allowed.has(note), symbol + " " + note);
      }
    }
  }
}
