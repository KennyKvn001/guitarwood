// Copyright 2026 Earwood
import { it, expect } from "vitest";
import samples from "@app/common/audio/samples.json";
import {
  detectTogether,
  analyzeRecording,
  analysisRate,
} from "@app/views/mySong/songAnalysis";
import {
  blankPhrase,
  extendBars,
  initialProject,
} from "@app/views/mySong/songDraft";
import { suggestBar, combineBar, barAdvice } from "@app/views/mySong/barGuide";
import {
  buildTargets,
  comparePluck,
  createPluckReader,
  practiceRow,
} from "@app/views/mySong/practice";
import { pitch } from "@app/common/music/arrangements";
import { getTranslation as t } from "@app/i18n/songText";

function recorded(notes: number[], rate: number, seconds = 0.28) {
  const sounds = notes.map(
    (note) =>
      new Int16Array(
        Uint8Array.from(atob(samples[note - 40]), (character) =>
          character.charCodeAt(0),
        ).buffer,
      ),
  );
  return Float32Array.from({ length: 16384 }, (_, index) => {
    const frame = Math.floor((seconds + (index - 16384) / rate) * 22050);
    return (
      sounds.reduce(
        (total, sound, i) =>
          total + ((sound[frame] ?? 0) / 32768) * (i === 0 ? 0.73 : 1),
        0,
      ) / sounds.length
    );
  });
}
it("maps through the end and can respace a 6/8 section without a tiny orphan ending", () => {
  const project = initialProject(15, 80);
  expect(project.bars).toHaveLength(5);
  expect(project.bars[4].end).toEqual(15);
  const mapped = extendBars(blankPhrase(2, 4, 6), 8.12);
  expect(mapped.map((bar) => [bar.start, bar.end])).toEqual([
    [2, 4],
    [4, 6],
    [6, 8.12],
  ]);
  expect(mapped.every((bar) => bar.meter === 6)).toBe(true);
  expect(initialProject(3.03, 80).bars[0].end).toEqual(3.03);
});
it("derives different guides from the audio in consecutive uploaded bars and preserves user edits", () => {
  const duration = 6;
  const length = duration * analysisRate;
  const mix = Float32Array.from({ length }, (_, i) => {
    const notes = i < length / 2 ? [48, 52, 55, 64] : [50, 53, 57, 65];
    return notes.reduce(
      (sum, n) =>
        sum +
        (n >= 64 ? 0.45 : 0.12) *
          Math.sin(
            (2 * Math.PI * 440 * 2 ** ((n - 69) / 12) * i) / analysisRate,
          ),
      0,
    );
  });
  const study = analyzeRecording({
    numberOfChannels: 1,
    length,
    duration,
    getChannelData: () => mix,
  });
  const first = suggestBar(study, blankPhrase(0, 3)).suggestion;
  const second = suggestBar(study, blankPhrase(3, 6)).suggestion;
  expect(first.changes[0]).toEqual({ root: 0, quality: "major" });
  expect(second.changes[0]).toEqual({ root: 2, quality: "minor" });
  expect(pitch(first.melody[0])).toBe(64);
  expect(pitch(second.melody[0])).toBe(65);
  expect(barAdvice(second, null, first)[2]).toContain(t("chordTurn"));
  const own = blankPhrase(3, 6);
  own.melody[0] = "16";
  expect(combineBar(own, second).melody).toEqual(own.melody);
  expect(combineBar(own, second).changes).toEqual(second.changes);
});
it("walks through the real notes in all five demo bars and leaves silence unscored", () => {
  const study = {
    samples: new Float32Array(90000),
    duration: 15,
    waveform: [],
    tempo: 80,
    keys: [],
  };
  const bars = initialProject(15, 80).bars;
  const draft = bars.map((bar) => suggestBar(study, bar, true).suggestion);
  expect(draft.map((bar) => bar.changes[0]?.root)).toEqual([0, 9, 5, 7, 0]);
  expect(draft.map((bar) => pitch(bar.melody[0]))).toEqual([
    64, 64, 65, 62, 64,
  ]);
  const silent = suggestBar(study, bars[1]).suggestion;
  expect(buildTargets(practiceRow(silent, "melody"), true)).toHaveLength(0);
});
it("waits through a sustained acoustic note and accepts a second pluck after a mute", () => {
  const reader = createPluckReader();
  const data = recorded([64], 48000);
  const held = Array.from({ length: 10 }, () =>
    reader.read(data, 48000, false),
  ).filter(Boolean);
  expect(held).toEqual([[64]]);
  const quiet = new Float32Array(data.length);
  reader.read(quiet, 48000, false);
  reader.read(quiet, 48000, false);
  reader.read(data, 48000, false);
  expect(reader.read(data, 48000, false)).toEqual([64]);
});
it("identifies a wrong fret and distinguishes an absent string from a correct acoustic pinch", () => {
  expect(comparePluck(["10"], [65])).toEqual({
    place: "10",
    heard: 65,
    possible: "11",
    distance: -1,
  });
  for (const rate of [44100, 48000]) {
    const pair = ["53", "10"];
    const check = (notes: number[]) =>
      comparePluck(pair, detectTogether(recorded(notes, rate), rate));
    expect(check([48, 64])).toBeNull();
    expect(check([48])).not.toBeNull();
    expect(check([48, 65])?.place).toBe("10");
  }
});
it("splits ambiguous octave pairs but keeps independent bass and melody together", () => {
  const bar = blankPhrase(0, 3);
  bar.changes[0] = { root: 0, quality: "major" };
  bar.melody[0] = "21";
  bar.melody[4] = "10";
  const row = practiceRow(bar, "full");
  const groups = buildTargets(row, false);
  expect(groups.filter((target) => target.column === 0)).toHaveLength(2);
  expect(groups.find((target) => target.column === 4)?.places).toHaveLength(2);
});
