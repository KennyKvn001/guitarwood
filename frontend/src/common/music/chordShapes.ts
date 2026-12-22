// Copyright 2026 Earwood
import { lastFret, names, tuning } from "@app/common/music/backing";

const octave = names.length;
const muted = -1;

export interface Barre {
  fret: number;
  from: number;
  to: number;
  form?: string;
}
export interface ChordShape {
  places: string[];
  barre?: Barre;
}
export interface ShapePreferences {
  preferBarre: boolean;
  // An explicit null restores the written shape even when barre chords are preferred.
  choices: Partial<Record<string, ChordShape | null>>;
}

// Templates run from low E to high e. The optional pair marks the outer
// strings held by one finger, including strings fretted higher by other fingers.
type Template = [frets: string, span?: [from: number, to: number]];
const templates: Record<string, Template[]> = {
  "": [["022100", [6, 1]], ["x02220", [5, 1]], ["xx0232"]],
  m: [["022000", [6, 1]], ["x02210", [5, 1]], ["xx0231"]],
  "7": [["020100", [6, 1]], ["x02020", [5, 1]], ["xx0212"]],
  maj7: [
    ["021100", [6, 1]],
    ["x02120", [5, 1]],
    ["xx0222", [3, 1]],
  ],
  m7: [
    ["020000", [6, 1]],
    ["x02010", [5, 1]],
    ["xx0211", [2, 1]],
  ],
  sus2: [["x02200", [5, 1]], ["xx0230", [4, 1]], ["3x023x"]],
  sus4: [
    ["022200", [6, 1]],
    ["x02230", [5, 1]],
    ["xx0233", [2, 1]],
  ],
  "7sus2": [["x02000", [5, 1]], ["xx0210", [4, 1]], ["3x323x"]],
  "7sus4": [["020200", [6, 1]], ["x02030", [5, 1]], ["xx0213"]],
  dim: [["x0121x", [4, 2]], ["xx0131", [3, 1]], ["34x3xx"]],
  aug: [
    ["032110", [6, 1]],
    ["x0322x", [3, 2]],
    ["xx0332", [3, 2]],
  ],
  "m7♭5": [
    ["x2323x", [5, 3]],
    ["2x221x", [4, 3]],
    ["xx0111", [3, 1]],
  ],
  "9": [["020102", [6, 2]], ["x32333", [3, 1]], ["3232xx"]],
  m9: [["020002", [6, 2]], ["x31333", [3, 1]], ["3132xx"]],
  "13": [
    ["1x1233", [2, 1]],
    ["x32335", [3, 2]],
    ["32325x", [5, 3]],
    ["x323x5"],
  ],
};
export const chordQualities = [
  "",
  "m",
  "7",
  "m7",
  "maj7",
  "sus2",
  "sus4",
  "7sus2",
  "7sus4",
  "dim",
  "aug",
  "m7♭5",
  "9",
  "m9",
  "13",
];
const openShapes: Record<string, string> = {
  C: "x32010",
  C7: "x32310",
  Cmaj7: "x32000",
  G: "320003",
  G7: "320001",
  Gmaj7: "320002",
  B7: "x21202",
  Fmaj7: "xx3210",
};

export function fretsForPlaces(places: readonly string[]): number[] {
  const frets = tuning.map(() => muted);
  for (const place of places) {
    frets[tuning.length - Number(place[0])] = Number(place.slice(1));
  }
  return frets;
}

export function placesForFrets(frets: readonly number[]): string[] {
  return frets.flatMap((fret, index) =>
    fret === muted ? [] : [String(tuning.length - index) + fret],
  );
}

function moveShape(
  root: number,
  [pattern, span]: Template,
  quality: string,
): ChordShape | undefined {
  const bass = pattern.search(/\d/);
  const offset =
    (root - ((tuning[bass] + Number(pattern[bass])) % octave) + octave) %
    octave;
  const frets = Array.from(pattern, (fret) =>
    fret === "x" ? muted : Number(fret) + offset,
  );
  if (Math.max(...frets) > lastFret) {
    return;
  }
  const places = placesForFrets(frets);
  if (span) {
    const [from, to] = span;
    const fret = frets[tuning.length - from];
    if (fret > 0) {
      const form =
        pattern[bass] === "0" && from === tuning.length - bass
          ? names[tuning[bass] % octave] + quality
          : undefined;
      return { places, barre: { fret, from, to, form } };
    }
  }
  return { places };
}

export function firstFret(shape: ChordShape): number {
  return Math.min(...shape.places.map((place) => Number(place.slice(1))));
}

function buildShapes(symbol: string): ChordShape[] {
  const match = /^([A-G][♯♭]?)(.*)$/.exec(symbol);
  if (!match) {
    return [];
  }
  const root = names.indexOf(match[1]);
  if (root < 0 || !Object.hasOwn(templates, match[2])) {
    return [];
  }
  const forms = templates[match[2]];
  const options = forms.flatMap(
    (form) => moveShape(root, form, match[2]) ?? [],
  );
  const open = openShapes[symbol];
  if (open) {
    const shape = moveShape(root, [open], match[2]);
    if (shape) {
      options.push(shape);
    }
  }
  return options.sort((left, right) => firstFret(left) - firstFret(right));
}

// Long charts repeat the same chords on hundreds of beats.
const shapes = new Map<string, ChordShape[]>();
export function chordShapes(symbol: string): ChordShape[] {
  const saved = shapes.get(symbol);
  if (saved) {
    return saved;
  }
  const options = buildShapes(symbol);
  shapes.set(symbol, options);
  return options;
}

export function matchingShape(
  symbol: string,
  places: string[],
): ChordShape | undefined {
  const key = places.join();
  return chordShapes(symbol).find((shape) => shape.places.join() === key);
}

export function selectedShape(
  symbol: string,
  preferences: ShapePreferences,
): ChordShape | undefined {
  const choice = preferences.choices[symbol];
  if (choice !== undefined) {
    return choice ?? undefined;
  }
  if (!preferences.preferBarre) {
    return;
  }
  // Prefer a movable E or A shape over a two-string barre with an open bass.
  const options = chordShapes(symbol);
  return (
    options.find(({ barre }) => barre && barre.from >= 5) ??
    options.find((shape) => shape.barre)
  );
}
