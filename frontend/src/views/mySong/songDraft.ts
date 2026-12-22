// Copyright 2026 Earwood
import { names } from "@app/common/music/backing";
import {
  selectedShape,
  type ShapePreferences,
} from "@app/common/music/chordShapes";
import {
  pitch,
  placeLabel,
  type arrangeBar,
} from "@app/common/music/arrangements";
import {
  pitchClass,
  triad,
  type Harmony,
  type Quality,
} from "@app/views/mySong/songAnalysis";
export type Meter = 3 | 4 | 6;
export type Part = "melody" | "bass" | "pinch" | "full";
export type Row = ReturnType<typeof arrangeBar>;
export interface Phrase {
  start: number;
  end: number;
  meter: Meter;
  changes: (Harmony | null)[];
  melody: string[];
}
export interface Project {
  mapped?: boolean;
  key: Harmony | null;
  bars: Phrase[];
  selected: number;
  step: number;
}
export const minorScale = [0, 2, 3, 5, 7, 8, 10];
export const majorScale = [0, 2, 4, 5, 7, 9, 11];
export const label = (value: Harmony) =>
  names[value.root] +
  (value.altered ?? (value.quality === "minor" ? "m" : "")) +
  (value.seventh === "major" ? "maj7" : value.seventh ? "7" : "") +
  (value.suspension ? "sus" + value.suspension : "");
export function chordTones(chord: Harmony) {
  const tones = triad(chord);
  if (chord.seventh) {
    tones.push(pitchClass(chord.root + (chord.seventh === "major" ? 11 : 10)));
  }
  return tones;
}
// The third and seventh identify the chord even when a finger is needed for the melody.
export function guitarTones(chord: Harmony) {
  const [root, third, fifth, seventh] = chordTones(chord);
  return [root, third, seventh ?? fifth];
}
export const pulses = (meter: Meter) => (meter === 6 ? 2 : meter);
export const division = (meter: Meter) => (meter === 6 ? 3 : 2);
export const counts = (meter: Meter) =>
  meter === 6
    ? ["1", "2", "3", "4", "5", "6"]
    : ["1", "&", "2", "&", "3", "&", "4", "&"].slice(0, 2 * meter);
export function family(key: Harmony) {
  const intervals = key.quality === "major" ? majorScale : minorScale;
  return intervals.flatMap((interval, i) => {
    const root = pitchClass(key.root + interval);
    const fifth = pitchClass(intervals[(i + 4) % 7] - interval);
    const third = pitchClass(intervals[(i + 2) % 7] - interval);
    const quality: Quality = third === 3 ? "minor" : "major";
    return fifth === 7 ? [{ root, quality }] : [];
  });
}
export function blankPhrase(
  start: number,
  end: number,
  meter: Meter = 4,
): Phrase {
  return {
    start,
    end,
    meter,
    changes: Array(pulses(meter)).fill(null),
    melody: Array(counts(meter).length).fill(""),
  };
}
export const minimumBar = 0.25;
export function extendBars(first: Phrase, duration: number) {
  const length = first.end - first.start;
  const bars = [
    duration - first.end < minimumBar && duration >= first.end
      ? { ...first, end: duration }
      : first,
  ];
  if (length < minimumBar - 0.001) {
    return bars;
  }
  for (
    let index = 1;
    duration - bars[bars.length - 1].end >= minimumBar;
    index++
  ) {
    const begin = bars[bars.length - 1].end;
    const finish = first.start + (index + 1) * length;
    const end = duration - finish < minimumBar ? duration : finish;
    bars.push(blankPhrase(begin, end, first.meter));
  }
  return bars;
}
export const initialProject = (duration: number, tempo: number): Project => ({
  key: null,
  mapped: true,
  bars: extendBars(blankPhrase(0, Math.min(duration, 240 / tempo)), duration),
  selected: 0,
  step: 0,
});
export function nextPhrase(current: Phrase, duration: number) {
  return blankPhrase(
    current.end,
    Math.min(duration, current.end + current.end - current.start),
    current.meter,
  );
}
export function chordAtBeat(bar: Phrase, beat: number) {
  return (
    bar.changes
      .slice(0, beat + 1)
      .filter((value) => value !== null)
      .at(-1) ?? null
  );
}
export const timeAt = (bar: Phrase, column: number) =>
  bar.start + ((bar.end - bar.start) * column) / bar.melody.length;
export function pickPlace(note: number) {
  const exact = upperPlaces.find((place) => pitch(place) === note);
  return (
    exact ??
    upperPlaces.find(
      (place) => pitchClass(pitch(place)) === pitchClass(note),
    ) ??
    "10"
  );
}
const strings = [1, 2, 3, 4, 5, 6];
const fret = (place: string) => Number(place.slice(1));
const allPlaces = strings
  .flatMap((string) =>
    Array.from({ length: 13 }, (_, index) => String(string) + index),
  )
  .sort((a, b) => fret(a) - fret(b));
const upperPlaces = allPlaces.filter((place) => Number(place[0]) <= 3);
export { marker } from "@app/common/music/arrangements";
export function canReach(places: string[]) {
  const frets = places.map(fret).filter(Boolean);
  return (
    new Set(places.map((place) => place[0])).size === places.length &&
    Math.max(...frets) - Math.min(...frets) <= 3
  );
}
function findPlace(
  root: number,
  positions: string[],
  options: number[],
  near = 2,
) {
  return allPlaces
    .filter(
      (place) =>
        options.includes(Number(place[0])) &&
        pitchClass(pitch(place)) === root &&
        canReach([...positions, place]),
    )
    .sort((a, b) => cost(a) - cost(b))[0];
  function cost(place: string) {
    return (
      (fret(place) ? Math.abs(fret(place) - near) : 0) +
      options.indexOf(Number(place[0])) * 0.45
    );
  }
}
const shapes = new Map<string, string[]>();
export function chordShape(
  chord: Harmony,
  preferences?: ShapePreferences,
): string[] {
  const symbol = label(chord);
  const selected = preferences && selectedShape(symbol, preferences);
  if (selected) {
    return selected.places;
  }
  const previous = shapes.get(symbol);
  if (previous) {
    return previous;
  }
  const shape = chooseShape(chord);
  shapes.set(symbol, shape);
  return shape;
}
function chooseShape(chord: Harmony) {
  const [root, third, upper] = guitarTones(chord);
  // Select a compact voicing in low-to-high string order with the root on the bottom.
  const choices: string[][] = [];
  for (const base of allPlaces) {
    if (Number(base[0]) < 4 || pitchClass(pitch(base)) !== root) {
      continue;
    }
    for (const [next, last] of [
      [third, upper],
      [upper, third],
    ]) {
      for (const inner of allPlaces) {
        if (
          inner[0] >= base[0] ||
          pitchClass(pitch(inner)) !== next ||
          !canReach([base, inner])
        ) {
          continue;
        }
        const high = findPlace(
          last,
          [base, inner],
          strings.filter((number) => number < Number(inner[0])),
          fret(base) || 2,
        );
        if (high && pitch(base) < pitch(inner) && pitch(inner) < pitch(high)) {
          choices.push([base, inner, high]);
        }
      }
    }
  }
  return choices.sort((a, b) => weight(a) - weight(b))[0] ?? [];
  function weight(shape: string[]) {
    return (
      Math.max(...shape.map(fret)) * 2 +
      shape.map(fret).reduce((total, n) => total + n, 0) / 3 +
      pitch(shape[0]) / 10
    );
  }
}
export function arrangePhrase(bar: Phrase, part: Part): Row {
  const unit = division(bar.meter);
  let previousBass = "";
  let heldLead = "";
  return bar.melody.map((place, column) => {
    const beat = Math.floor(column / unit);
    const chord = chordAtBeat(bar, beat);
    const top = place && part !== "bass" ? [place] : [];
    const bass: string[] = [],
      middle: string[] = [];
    if (place) {
      heldLead = place;
    }
    if (chord && part !== "melody") {
      const [root, third, fifth, seventh] = chordTones(chord);
      const onPulse = column % unit === 0;
      const accent =
        beat === 0 ||
        (bar.meter === 4 ? beat === 2 : bar.meter === 6 && beat === 1);
      if (onPulse && (accent || bar.changes[beat])) {
        const target = heldLead ? [heldLead] : [];
        const near = fret(heldLead) || 2;
        const selected =
          findPlace(root, target, [6, 5, 4], near) ??
          findPlace(fifth, target, [6, 5, 4], near) ??
          findPlace(third, target, [6, 5, 4], near);
        if (selected) {
          bass.push(selected);
          previousBass = selected;
        }
      }
      const busyBeat =
        onPulse &&
        place &&
        bar.melody.slice(column + 1, column + unit).every(Boolean);
      if (part === "full" && ((!place && !onPulse) || busyBeat)) {
        const held = [previousBass, heldLead].filter(Boolean);
        const range = [3, 2, 4].filter(
          (string) =>
            string < Number(previousBass[0] ?? 6) &&
            string > Number(heldLead[0] ?? 1),
        );
        const upper = seventh ?? fifth;
        const leadPitch = heldLead ? pitchClass(pitch(heldLead)) : undefined;
        const preferUpper =
          leadPitch === third ||
          (leadPitch !== upper &&
            (seventh !== undefined
              ? beat % 2 === 0
              : column % unit !== 1 && !busyBeat));
        const wanted = preferUpper ? [upper, third] : [third, upper];
        const fill = wanted
          .map((tone) =>
            findPlace(
              tone,
              held,
              range,
              fret(heldLead) || fret(previousBass) || 2,
            ),
          )
          .find(Boolean);
        if (fill) {
          middle.push(fill);
        }
      }
    }
    return {
      symbol: chord ? label(chord) : "–",
      bass,
      middle,
      top,
      places: [...bass, ...middle, ...top],
    };
  });
}
export function tabText(name: string, project: Project) {
  const lines = project.bars.flatMap((bar, index) => {
    if (!bar.changes.some(Boolean) && !bar.melody.some(Boolean)) {
      return [];
    }
    const row = arrangePhrase(bar, "full");
    const cells = (values: string[]) =>
      values.map((value) => value.padEnd(6)).join("");
    return [
      index +
        1 +
        " · " +
        bar.start.toFixed(2) +
        "–" +
        bar.end.toFixed(2) +
        " s · " +
        (bar.meter === 6 ? "6/8" : bar.meter + "/4"),
      "   " +
        cells(
          row.map((item, i) => (i % division(bar.meter) ? "" : item.symbol)),
        ),
      "   " + cells(counts(bar.meter)),
      ...strings.map(
        (string, i) =>
          ["e", "B", "G", "D", "A", "E"][i] +
          " |" +
          row
            .map((cell) =>
              (
                cell.places
                  .find((place) => Number(place[0]) === string)
                  ?.slice(1) ?? "-"
              ).padEnd(6, "-"),
            )
            .join("") +
          "|",
      ),
    ].join("\n");
  });
  return [
    name + (project.key ? " · " + label(project.key) : ""),
    ...lines,
  ].join("\n\n");
}
export const positionsText = (places: string[]) =>
  places.map(placeLabel).join("  +  ");
