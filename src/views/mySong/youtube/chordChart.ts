// Copyright 2026 Earwood
import { pitchClass, type Harmony } from "@app/views/mySong/songAnalysis";
import {
  blankPhrase,
  extendBars,
  label,
  minimumBar,
  pulses,
  type Meter,
  type Phrase,
} from "@app/views/mySong/songDraft";

const naturalNotes: Record<string, number> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};
const minimumTempo = 35;
const maximumTempo = 240;
const fallbackTempo = 90;
const secondsPerMinute = 60;
const maximumSegments = 12_000;
const maximumBars = 1_500;
const maximumLabelLength = 28;
const measureTolerance = 0.08;
// A guitar-only guide is rendered locally when there is no embedded player.
export const maximumDuration = 20 * secondsPerMinute;

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function isTime(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}
export function parseChord(value: string) {
  const isInversion = /\/(?:b?[2357])$/.test(value);
  const symbol = value
    .replace(":min/b7", ":min7")
    .replace(":maj/b7", ":7")
    .replace(/\/b?[2357]$/, "")
    .replace("sus4(b7)", "7sus4")
    .trim()
    .replaceAll("♯", "#")
    .replaceAll("♭", "b")
    .replaceAll(/[:\s]/g, "")
    .replace("Δ", "maj");
  const match = /^([a-gA-G])([b#]?)([^/]*)(?:\/([a-gA-G][b#]?))?$/.exec(symbol);
  if (!match) {
    return null;
  }
  const [, note, accidental, suffix, bass] = match;
  const root = pitchClass(
    naturalNotes[note.toUpperCase()] +
      (accidental === "#" ? 1 : accidental === "b" ? -1 : 0),
  );
  const quality = suffix
    .replace(/^M(?=\d|$)/, "maj")
    .toLowerCase()
    .replace(/^major/, "maj")
    .replace(/^minor/, "m")
    .replace(/^min/, "m");
  const chord: Harmony = { root, quality: "major" };
  let simplified = Boolean(bass) || isInversion;
  if (["dim", "dim7", "hdim7", "m7b5", "aug"].includes(quality)) {
    chord.altered = quality === "aug" ? "aug" : "dim";
    chord.quality = quality === "aug" ? "major" : "minor";
    return { chord, simplified: simplified || quality !== chord.altered };
  }
  if (/^(7)?sus[24]?$/.test(quality)) {
    chord.suspension = quality.endsWith("2") ? 2 : 4;
    if (quality.startsWith("7")) {
      chord.seventh = "minor";
    }
  } else {
    const parts = /^(m|maj)?(6|7|9|11|13|add9)?$/.exec(quality);
    if (!parts) {
      return null;
    }
    if (parts[1] === "m") {
      chord.quality = "minor";
    }
    if (parts[2] && !["6", "add9"].includes(parts[2])) {
      chord.seventh = parts[1] === "maj" ? "major" : "minor";
    }
    simplified ||= Boolean(parts[2] && parts[2] !== "7");
  }
  return { chord, simplified };
}

function meterFor(value: unknown): Meter {
  if (value === 6 || value === "6/8") {
    return 6;
  }
  if (value === 3 || value === "3/4") {
    return 3;
  }
  return 4;
}
function readMeasures(value: unknown, duration: number): Phrase[] {
  if (
    !isObject(value) ||
    !Array.isArray(value.measures) ||
    value.measures.length > maximumBars
  ) {
    return [];
  }
  const bars: Phrase[] = [];
  for (const measure of value.measures) {
    if (
      !isObject(measure) ||
      !isTime(measure.start_time) ||
      !isTime(measure.end_time)
    ) {
      return [];
    }
    const previous = bars.at(-1);
    const start = previous?.end ?? measure.start_time;
    const end = Math.min(duration, measure.end_time);
    if (
      Math.abs(start - measure.start_time) > measureTolerance ||
      end - start < minimumBar
    ) {
      return [];
    }
    bars.push(blankPhrase(start, end, meterFor(measure.meter)));
    if (end === duration) {
      break;
    }
  }
  return bars;
}

export function buildChart(input: unknown) {
  if (
    !isObject(input) ||
    !isTime(input.duration) ||
    input.duration < minimumBar ||
    input.duration > maximumDuration ||
    !Array.isArray(input.segments) ||
    !input.segments.length ||
    input.segments.length > maximumSegments
  ) {
    return null;
  }
  const duration = input.duration;
  const key =
    typeof input.key === "string"
      ? (parseChord(input.key)?.chord ?? null)
      : null;
  const tempo =
    isTime(input.tempo) &&
    input.tempo >= minimumTempo &&
    input.tempo <= maximumTempo
      ? input.tempo
      : fallbackTempo;
  const skipped = new Set<string>();
  const reduced = new Set<string>();
  const segments = input.segments
    .flatMap((item: unknown) => {
      if (
        !isObject(item) ||
        typeof item.label !== "string" ||
        item.label.length > maximumLabelLength ||
        !isTime(item.start) ||
        !isTime(item.end) ||
        item.start >= duration ||
        item.end <= item.start
      ) {
        return [];
      }
      if (
        /^(?:N|N\.?C\.?|X|silence|none|no chord|-)$/i.test(item.label.trim())
      ) {
        return [];
      }
      const parsed = parseChord(item.label);
      if (!parsed) {
        skipped.add(item.label);
        return [];
      }
      if (parsed.simplified) {
        reduced.add(item.label + " → " + label(parsed.chord));
      }
      return [
        {
          start: item.start,
          end: Math.min(duration, item.end),
          chord: parsed.chord,
        },
      ];
    })
    .sort((a, b) => a.start - b.start);
  if (!segments.length) {
    return null;
  }
  let bars = readMeasures(input.measure_lattice, duration);
  const first = segments[0].start;
  const last = segments.at(-1)?.end ?? 0;
  const estimatedGrid =
    !bars.length ||
    bars[0].start > first + measureTolerance ||
    (bars.at(-1)?.end ?? 0) < last - measureTolerance;
  if (estimatedGrid) {
    const meter = meterFor(input.time_signature);
    const length = (secondsPerMinute * pulses(meter)) / tempo;
    if (duration - first < minimumBar) {
      return null;
    }
    bars = extendBars(
      blankPhrase(first, Math.min(duration, first + length), meter),
      duration,
    );
  }
  if (bars.length > maximumBars) {
    return null;
  }
  // The workshop stores one chord per pulse. Pick the chord that covers most
  // of it so a passing change close to the beat lands on the right side.
  let cursor = 0;
  for (const bar of bars) {
    const width = (bar.end - bar.start) / bar.changes.length;
    let previous = "";
    for (let beat = 0; beat < bar.changes.length; beat++) {
      const start = bar.start + beat * width;
      while (cursor < segments.length && segments[cursor].end <= start) {
        cursor++;
      }
      let best = 0;
      let choice: Harmony | null = null;
      for (
        let index = cursor;
        index < segments.length && segments[index].start < start + width;
        index++
      ) {
        const section = segments[index];
        const overlap =
          Math.min(start + width, section.end) - Math.max(start, section.start);
        if (overlap > best) {
          best = overlap;
          choice = section.chord;
        }
      }
      if (choice && label(choice) !== previous) {
        bar.changes[beat] = choice;
        previous = label(choice);
      }
    }
  }
  if (!bars.some((bar) => bar.changes.some(Boolean))) {
    return null;
  }
  return {
    bars,
    duration,
    key,
    tempo,
    estimatedGrid,
    reduced: [...reduced],
    skipped: [...skipped],
  };
}
export type ChordChart = NonNullable<ReturnType<typeof buildChart>>;

export function indexAt(bars: Phrase[], time: number) {
  const found = bars.findIndex((bar) => bar.end > time);
  return found < 0 ? bars.length - 1 : found;
}
