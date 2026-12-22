// Copyright 2026 Earwood
import { pitch } from "@app/common/music/arrangements";
import {
  tracks,
  shapes,
  lastFret,
  shuffleReach,
  tuning,
} from "@app/common/music/backing";
import {
  selectedShape,
  type ShapePreferences,
} from "@app/common/music/chordShapes";
import type { Genre } from "@app/i18n/styleText";

export const courseStyles: Partial<Record<number, Genre>> = {
  7: "blues",
  8: "jazz",
  9: "neo-soul",
  12: "funk",
  13: "bossa",
  14: "reggae",
};
// Preserve the saved ids of the original arranging lessons.
export const lessonOrder = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 13, 14, 10, 11];
export const nextLesson = (id: number) =>
  lessonOrder[(lessonOrder.indexOf(id) + 1) % lessonOrder.length];
export const beatsPerBar = 4;
export const createStep = 4;
export const chordStep = 1;
export const formStep = 2;
export const touchStep = 3;
export type Stroke =
  | "bass"
  | "chord"
  | "top"
  | "mute"
  | "rest"
  | "pair"
  | "reach"
  | "color"
  | "return"
  | "fifth"
  | "together";
interface Shape {
  frets: string;
  places?: string[];
  fifth?: string;
  color?: string;
  returnNote?: string;
  pair?: string;
  reach?: string;
  upper?: number;
}
export interface Pattern {
  bpm: number;
  unit: 2 | 3 | 4;
  form: string[];
  chords: Record<string, Shape>;
  basic: Stroke[];
  touch: Stroke[];
  groove: Stroke[];
  options: Stroke[];
  clipped?: boolean;
  upstroke?: boolean;
  holdBeats?: number;
}
function counts(length: number, events: Partial<Record<Stroke, number[]>>) {
  const rhythm = Array<Stroke>(length).fill("rest");
  for (const [part, slots] of Object.entries(events)) {
    for (const slot of slots) {
      rhythm[slot] = part as Stroke;
    }
  }
  return rhythm;
}
const jazzChords = {
  Dm7: { frets: shapes.Dm7 },
  G7: { frets: shapes.G7 },
  Cmaj7: { frets: shapes.Cmaj7 },
};
const swing = counts(12, { chord: [0, 5] });
const scratch = counts(16, {
  top: [0, 3, 6, 10, 14],
  mute: [2, 4, 7, 9, 12, 15],
});
const offbeat = counts(8, { top: [1, 3, 5, 7] });
const bossa = counts(8, { together: [0], top: [3, 6], fifth: [4] });
export const patterns: Record<Genre, Pattern> = {
  blues: {
    bpm: 76,
    unit: 3,
    form: tracks[1].bars,
    chords: {
      A7: { frets: shapes.A7, pair: "42", reach: "44" },
      D7: { frets: shapes.D7, pair: "32", reach: "34" },
      E7: { frets: shapes.E7, pair: "52", reach: "54" },
    },
    basic: counts(12, { pair: [0, 2, 3, 5, 6, 8, 9, 11] }),
    touch: counts(12, { pair: [0, 2, 6, 8], reach: [3, 5, 9, 11] }),
    groove: counts(12, {
      pair: [0, 2, 6, 8],
      reach: [3, 5],
      chord: [9],
      bass: [11],
    }),
    options: ["pair", "reach", "bass", "chord", "top", "rest"],
  },
  jazz: {
    bpm: 86,
    unit: 3,
    form: tracks[2].bars,
    chords: jazzChords,
    holdBeats: 0.8,
    basic: swing,
    touch: counts(12, { top: [0, 5] }),
    groove: counts(12, { chord: [0, 5], top: [11] }),
    options: ["chord", "bass", "top", "return", "rest"],
  },
  "neo-soul": {
    bpm: 66,
    unit: 4,
    form: ["Am9", "Am9", "Dm9", "Dm9"],
    chords: {
      Am9: { frets: "x05557", color: "18" },
      Dm9: { frets: shapes.Dm9, color: "26" },
    },
    basic: counts(16, { bass: [0, 8], top: [3, 10] }),
    touch: counts(16, { chord: [0], return: [4, 6], color: [5] }),
    groove: counts(16, {
      bass: [0, 8],
      top: [3, 10],
      return: [5, 7],
      color: [6],
    }),
    options: ["bass", "top", "chord", "return", "color", "rest"],
  },
  funk: {
    bpm: 84,
    unit: 4,
    form: ["E9", "E9", "D9", "E9"],
    chords: {
      E9: { frets: "x76777", upper: 3 },
      D9: { frets: "x54555", upper: 3 },
    },
    basic: counts(16, { top: [0, 3, 6, 10, 14] }),
    touch: scratch,
    groove: counts(16, {
      bass: [0, 8],
      top: [3, 6, 10, 14],
      mute: [2, 4, 7, 9, 12, 15],
    }),
    options: ["top", "mute", "bass", "chord", "rest"],
    clipped: true,
  },
  bossa: {
    bpm: 80,
    unit: 2,
    form: ["Cmaj7", "Cmaj7", "Dm7", "G7"],
    chords: {
      Cmaj7: { frets: "x3545x", fifth: "63" },
      Dm7: { frets: "x5356x", fifth: "50" },
      G7: { frets: "3x343x", fifth: "40" },
    },
    basic: counts(8, { bass: [0], fifth: [4] }),
    touch: bossa,
    groove: bossa,
    options: ["bass", "fifth", "top", "together", "rest"],
  },
  reggae: {
    upstroke: true,
    bpm: 72,
    unit: 2,
    form: ["Am", "G", "F", "G"],
    chords: {
      Am: { frets: "5xx555", upper: 3 },
      G: { frets: "3xx433", upper: 3 },
      F: { frets: "1xx211", upper: 3 },
    },
    basic: offbeat,
    touch: offbeat,
    groove: counts(8, { bass: [0, 4], top: [1, 3, 5, 7] }),
    options: ["top", "bass", "chord", "return", "rest"],
    clipped: true,
  },
};
export function lessonRhythm(pattern: Pattern, step: number) {
  if (step === 0) {
    return pattern.basic;
  }
  if (step === chordStep) {
    return counts(pattern.unit * beatsPerBar, {
      bass: [0],
      top: [pattern.unit],
      chord: [2 * pattern.unit],
    });
  }
  if (step === touchStep) {
    return pattern.touch;
  }
  return pattern.groove;
}
export function shapePlaces(shape: Shape) {
  return (
    shape.places ??
    Array.from(shape.frets).flatMap((fret, index) =>
      fret === "x" ? [] : [String(6 - index) + fret],
    )
  );
}

function movePatternShape(shape: Shape, places: string[]): Shape {
  const moved = { ...shape, places };
  const root = places[0];
  const string = Number(root[0]);
  const fret = Number(root.slice(1));
  const fifth = String(string - 1) + (fret + 2);
  if (shape.pair) {
    moved.pair = fifth;
    const reach = shuffleReach(tuning.length - string, fret);
    moved.reach = String(tuning.length - reach.string) + reach.fret;
  }
  if (shape.fifth) {
    moved.fifth = string === 6 ? fifth : String(string + 1) + fret;
  }
  if (shape.color) {
    const ninth = places.find(
      (place) => (pitch(place) - pitch(root)) % 12 === 2,
    );
    // Keep the written single-note ornament if the upper neighbour is off the neck.
    if (ninth && Number(ninth.slice(1)) < lastFret) {
      moved.color = ninth[0] + (Number(ninth.slice(1)) + 1);
      moved.returnNote = ninth;
    } else {
      moved.returnNote = shapePlaces(shape).at(-1);
    }
  }
  return moved;
}

export function applyChordShapes(
  pattern: Pattern,
  preferences: ShapePreferences,
): Pattern {
  const chords = { ...pattern.chords };
  for (const [symbol, shape] of Object.entries(chords)) {
    const selected = selectedShape(symbol, preferences);
    if (selected) {
      chords[symbol] = movePatternShape(shape, selected.places);
    }
  }
  return { ...pattern, chords };
}

export function placesAt(shape: Shape, stroke: Stroke) {
  const all = shapePlaces(shape);
  const bass = all[0];
  switch (stroke) {
    case "chord":
    case "together":
      return all;
    case "bass":
      return [bass];
    case "pair":
      return shape.pair ? [bass, shape.pair] : [];
    case "reach":
      return shape.reach ? [bass, shape.reach] : [];
    case "fifth":
      return shape.fifth ? [shape.fifth] : [];
    case "return":
      return shape.returnNote ? [shape.returnNote] : all.slice(-1);
    case "color":
      return shape.color ? [shape.color] : [];
    case "top":
      return all.slice(shape.upper ? -shape.upper : 1);
    default:
      return [];
  }
}
export type Layer = "fullBand" | "lowPart" | "highPart";
export const layers: Layer[] = ["fullBand", "lowPart", "highPart"];
export function layerPlaces(shape: Shape, stroke: Stroke, layer: Layer) {
  const places = placesAt(shape, stroke);
  if (layer === "fullBand") {
    return places;
  }
  const root = shapePlaces(shape)[0];
  return places.filter(
    (place) => (stroke === "fifth" || place === root) === (layer === "lowPart"),
  );
}
export function layerRhythm(shape: Shape, rhythm: Stroke[], layer: Layer) {
  if (layer === "fullBand") {
    return rhythm;
  }
  return rhythm.map((stroke): Stroke => {
    if (stroke === "mute" && layer === "highPart") {
      return stroke;
    }
    if (!layerPlaces(shape, stroke, layer).length) {
      return "rest";
    }
    return stroke;
  });
}
export function countName(unit: number, index: number, straight = false) {
  const within = index % unit;
  const beat = String(Math.floor(index / unit) + 1);
  if (straight && unit === 3 && within === 2) {
    return beat + " &";
  }
  if (!within) {
    return beat;
  }
  return (
    beat +
    " " +
    (unit === 3
      ? ["", "trip", "let"]
      : unit === 4
        ? ["", "e", "&", "a"]
        : ["", "&"])[within]
  );
}
export function patternBar(
  pattern: Pattern,
  bar: number,
  rhythm: Stroke[],
  straight: boolean,
  layer: Layer = "fullBand",
) {
  const shape = pattern.chords[pattern.form[bar]];
  // Six ticks put straight eighths (0, 3) and shuffle pairs (0, 4) on the same clock.
  const scale = pattern.unit === 3 ? 2 : 1;
  const slots = pattern.unit * beatsPerBar * scale;
  const sequence = Array.from({ length: slots }, (): number[] => []);
  const lengths = sequence.map(() => 1);
  const accents = sequence.map(() => 1);
  const markers = sequence.map((_, index) => Math.floor(index / scale));
  const ticks = rhythm.map(
    (_, index) =>
      index * scale - (straight && scale === 2 && index % 3 === 2 ? 1 : 0),
  );
  for (const [index, stroke] of rhythm.entries()) {
    const tick = ticks[index];
    markers[tick] = index;
    if (stroke === "rest") {
      continue;
    }
    const places = layerPlaces(shape, stroke, layer);
    const scratch = stroke === "mute";
    sequence[tick] = scratch
      ? placesAt(shape, "top").map(pitch)
      : places.map(pitch);
    if (pattern.upstroke && stroke === "top") {
      sequence[tick].reverse();
    }
    const next = rhythm.findIndex(
      (value, slot) => slot > index && value !== "rest",
    );
    const gap = (next === -1 ? slots : ticks[next]) - tick;
    const short = pattern.clipped && !straight && stroke !== "bass";
    const decay = pattern.unit === 3 ? 0.75 : 0.94;
    lengths[tick] = scratch
      ? 0.23
      : short
        ? 0.52
        : Math.min(
            gap * decay,
            (pattern.holdBeats ?? 2) * pattern.unit * scale,
          );
    accents[tick] = scratch ? 0.34 : index % pattern.unit === 0 ? 1 : 0.78;
  }
  return { sequence, lengths, accents, markers };
}
