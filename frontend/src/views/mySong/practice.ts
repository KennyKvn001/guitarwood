// Copyright 2026 Earwood
import { pitch } from "@app/common/music/arrangements";
import { names, tuning } from "@app/common/music/backing";
import type { ShapePreferences } from "@app/common/music/chordShapes";
import {
  arrangePhrase,
  chordShape,
  division,
  label,
  type Phrase,
  type Row,
} from "@app/views/mySong/songDraft";
import { detectNote } from "@app/common/audio/pitch";
import { detectTogether } from "@app/views/mySong/songAnalysis";

export type PracticePart = "melody" | "bass" | "chords" | "full";
export interface Target {
  column: number;
  places: string[];
}
export const noteLabel = (note: number) =>
  names[note % 12] + (Math.floor(note / 12) - 1);
export function practiceRow(
  bar: Phrase,
  part: PracticePart,
  preferences?: ShapePreferences,
): Row {
  if (part !== "chords") {
    return arrangePhrase(bar, part);
  }
  return bar.melody.map((_, column) => {
    const beat = column / division(bar.meter);
    const chord = bar.changes[beat];
    const places = chord ? chordShape(chord, preferences) : [];
    return {
      symbol: chord ? label(chord) : "–",
      places,
      bass: places.slice(0, 1),
      middle: places.slice(1, 2),
      top: places.slice(2),
    };
  });
}
// The octave and fifth above an octave are strong overtones of the low
// string. A single microphone cannot reliably tell these from an extra pluck.
export function needsSeparateCheck(places: string[]) {
  return places.some((low, index) =>
    places
      .slice(index + 1)
      .some((high) =>
        [12, 19, 24, 28, 31].includes(Math.abs(pitch(high) - pitch(low))),
      ),
  );
}
export function buildTargets(row: Row, split: boolean): Target[] {
  return row.flatMap((cell, column) => {
    if (!cell.places.length) {
      return [];
    }
    if (split || needsSeparateCheck(cell.places)) {
      return cell.places.map((place) => ({ column, places: [place] }));
    }
    return [{ column, places: cell.places }];
  });
}
export function nearbyPlace(note: number, target: string) {
  const preferred = Number(target[0]);
  const options = tuning.flatMap((base, index) => {
    const fret = note - base;
    if (fret < 0 || fret > 12) {
      return [];
    }
    return [
      {
        place: String(6 - index) + fret,
        distance: Math.abs(6 - index - preferred),
      },
    ];
  });
  return options.sort((a, b) => a.distance - b.distance)[0]?.place;
}
export interface Correction {
  place: string;
  heard?: number;
  possible?: string;
  distance?: number;
}
export function comparePluck(
  places: string[],
  heard: number[],
): Correction | null {
  const place = places.find((position) => !heard.includes(pitch(position)));
  if (!place) {
    return null;
  }
  const expected = pitch(place);
  const wrong = heard
    .filter((note) => !places.some((position) => pitch(position) === note))
    .sort(
      (left, right) => Math.abs(left - expected) - Math.abs(right - expected),
    )[0];
  if (wrong === undefined) {
    return { place };
  }
  return {
    place,
    heard: wrong,
    possible: nearbyPlace(wrong, place),
    distance: expected - wrong,
  };
}
const singleFrame = 4096;
const silence = 0.006;
const wakeRatio = 2.4;
const heldSamples = 3;
const singleDelay = 2;
const groupDelay = 6;
export function readingLevel(input: Float32Array) {
  const start = Math.max(0, input.length - singleFrame / 2);
  let sum = 0;
  for (let i = start; i < input.length; i++) {
    sum += input[i] ** 2;
  }
  return Math.sqrt(sum / (input.length - start));
}
export function createPluckReader() {
  let held = false;
  let accepted: number | null = null;
  let lastLevel = 0;
  let lastPitch: number | null = null;
  let stable = 0;
  let quiet = 0;
  let previousGroup = false;
  let age = 0;
  function reset() {
    held = false;
    accepted = null;
    lastLevel = 0;
    lastPitch = null;
    stable = 0;
    quiet = 0;
    previousGroup = false;
    age = 0;
  }
  function read(
    data: Float32Array,
    rate: number,
    group: boolean,
    level = readingLevel(data),
  ) {
    if (level < silence) {
      quiet++;
      if (quiet >= 2) {
        reset();
      }
      return;
    }
    quiet = 0;
    const newAttack =
      lastLevel > 0 && level > lastLevel * wakeRatio && age >= heldSamples;
    lastLevel = level;
    if (newAttack) {
      held = false;
      stable = 0;
      age = 0;
      lastPitch = null;
    }
    age++;
    if (held && (group || previousGroup)) {
      return;
    }
    if (group) {
      stable++;
      if (stable < groupDelay) {
        return;
      }
      const heard = detectTogether(data, rate);
      if (!heard.length) {
        return;
      }
      held = true;
      previousGroup = true;
      age = 0;
      return heard;
    }
    const note = detectNote(data.subarray(-singleFrame), rate);
    if (note === null) {
      stable = 0;
      return;
    }
    if (note !== lastPitch) {
      lastPitch = note;
      stable = 0;
    }
    stable++;
    if (stable < singleDelay || (held && age < heldSamples)) {
      return;
    }
    if (held && accepted === note) {
      return;
    }
    accepted = note;
    held = true;
    previousGroup = false;
    age = 0;
    return [note];
  }
  return { read, reset };
}
