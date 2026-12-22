// Copyright 2026 Earwood
import { names, tuning } from "@app/common/music/backing";
import {
  chordShapes,
  selectedShape,
  type ShapePreferences,
} from "@app/common/music/chordShapes";
import { getTranslation as t } from "@app/i18n";
// First digit is the string number, the remaining digits are the fret.
export const grips: Record<string, string[]> = {
  D: ["40", "32"],
  E: ["60", "42", "31"],
  A: ["50", "42", "32"],
  C: ["53", "42", "30"],
  G: ["63", "52", "40"],
  G7: ["63", "43", "34"],
  F: ["43", "32"],
  Am: ["50", "42", "32"],
  Em: ["60", "42", "30"],
  A7: ["65", "45", "36"],
  D7: ["55", "44", "35"],
  E7: ["60", "40", "31"],
  Dm7: ["55", "43", "35"],
  Cmaj7: ["53", "42", "34"],
  Am9: ["50", "45", "35"],
  Dm9: ["55", "43", "35"],
  Am7: ["65", "45", "35"],
  Em7: ["60", "40", "30"],
  B7: ["52", "41", "32"],
  Gmaj7: ["63", "44", "34"],
  Bm7: ["67", "47", "37"],
  "F♯m7♭5": ["62", "42", "32", "21"],
  F13: ["61", "41", "32", "23"],
  G9: ["63", "52", "43", "32"],
  C9: ["53", "42", "33", "23"],
};
export function marker(place: string) {
  return ["", "e", "B", "G", "D", "A", "E"][Number(place[0])] + place.slice(1);
}
export const pitch = (place: string) =>
  tuning[6 - Number(place[0])] + Number(place.slice(1));
export const noteName = (place: string) => names[pitch(place) % 12];
export const placeLabel = (place: string) =>
  noteName(place) +
  " · string " +
  place[0] +
  (place.slice(1) === "0" ? " open" : " fret " + place.slice(1));
export const finger = (place: string) =>
  ["", "Ring", "Middle", "Index", "Thumb", "Thumb", "Thumb"][Number(place[0])];

import {
  Piece,
  songs,
  type Bar,
  type Study,
} from "@app/common/music/repertoire";
export { Piece, songs, type Bar };
export const layers = [
  "Tune",
  "Bass",
  "Shapes",
  "Chords",
  "Bass + tune",
  "All parts",
  "Backing",
] as const;
export type Layer = (typeof layers)[number];
export const partNames = {
  Tune: "Melody",
  Bass: "Bass",
  Chords: "Chords",
  "Bass + tune": "Bass + melody",
  "All parts": "Full mix",
  Backing: "Backing",
  Shapes: t("guideShapes"),
};
export function partName(piece: number, layer: Layer) {
  if (piece === Piece.Asturias && layer === "Tune") {
    return "Open B";
  }
  if (piece === Piece.Asturias && layer === "Bass") {
    return "Thumb melody";
  }
  if (piece === Piece.Recuerdos && layer === "Bass") {
    return "Thumb";
  }
  if (piece === Piece.RisingSun && layer === "Tune") {
    return "Top notes";
  }
  if (piece === Piece.Romance && layer === "Chords") {
    return "Inner notes";
  }
  return partNames[layer];
}
export function allowedLayers(bar: Bar) {
  if (bar.bass && !bar.inside) {
    return layers.filter(
      (layer) =>
        layer === "Tune" ||
        layer === "Bass" ||
        layer === "All parts" ||
        layer === "Shapes",
    );
  }
  return layers.filter(
    (layer) => !(bar.inside && layer === "Backing" && bar.bass),
  );
}
export function countAt(piece: number, column: number) {
  const { subdivisions } = songs[piece];
  if (piece === Piece.RisingSun) {
    return String(column + 1);
  }
  const slot = column % subdivisions;
  if (!slot) {
    return String(Math.floor(column / subdivisions) + 1);
  }
  if (piece === Piece.Recuerdos) {
    return ["", "r", "m", "i"][slot];
  }
  return (
    subdivisions === 2
      ? ["", "&"]
      : subdivisions === 3
        ? ["", "trip", "let"]
        : ["", "e", "&", "a"]
  )[slot];
}
export function pickingFinger(
  piece: number,
  place: string,
  part: string,
  column: number,
  middle: string[] = [],
) {
  if (part === "bass") {
    return "Thumb";
  }
  if (piece === Piece.Recuerdos) {
    return ["Thumb", "Ring", "Middle", "Index"][column % 4];
  }
  if (part === "middle" && middle.length > 1) {
    return ["Index", "Middle", "Ring"][middle.indexOf(place)];
  }
  if (piece === Piece.Bourree) {
    return column % 2 ? "Middle" : "Index";
  }
  if (piece === Piece.Asturias) {
    return column % 4 === 1 ? "Index" : "Middle";
  }
  return finger(place);
}
const harmonyIndex = (item: Bar, column: number) =>
  Math.floor((column * item.harmony.length) / item.lead.length);
export function arrangeBar(
  item: Bar,
  layer: Layer,
  preferences?: ShapePreferences,
) {
  return item.lead.map((lead, i) => {
    const symbol = item.harmony[harmonyIndex(item, i)];
    const start = i % (item.lead.length / item.harmony.length);
    if (layer === "Shapes") {
      // Keep the written melody and independent bass lines intact in the other parts.
      const shape =
        (preferences && selectedShape(symbol, preferences)) ??
        chordShapes(symbol)[0];
      const places = start === 0 ? shape.places : [];
      return {
        symbol,
        bass: places.slice(0, 1),
        middle: places.slice(1),
        top: [],
        places,
      };
    }
    const [root, ...inside] = grips[symbol];
    const low = item.bass ? item.bass[i] : start === 0 ? root : "";
    const bass =
      low && layer !== "Tune" && !(layer === "Chords" && item.isolateInner)
        ? [low]
        : [];
    const fill =
      layer === "All parts" || layer === "Backing" || layer === "Chords";
    const middle = !fill
      ? []
      : item.bass
        ? [item.inside?.[i] ?? ""].filter(Boolean)
        : start === (layer === "Chords" ? 0 : 1)
          ? inside
          : [];
    const top =
      lead &&
      (layer === "Tune" || layer === "Bass + tune" || layer === "All parts")
        ? [lead]
        : [];
    return { symbol, bass, middle, top, places: [...bass, ...middle, ...top] };
  });
}
export function pulseGrid(source: Study) {
  const units = source.beats * (source.swing ? 3 : source.subdivisions);
  return Array.from({ length: units }, (_, i) =>
    source.swing ? Math.floor(i / 3) * 2 + Number(i % 3 === 2) : i,
  );
}
const chordIntervals: Record<string, number[]> = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  "7": [0, 4, 7, 10],
  m7: [0, 3, 7, 10],
  maj7: [0, 4, 7, 11],
  m9: [0, 3, 7, 10, 2],
  "9": [0, 4, 7, 10, 2],
  "13": [0, 4, 7, 10, 2, 9],
  "m7♭5": [0, 3, 6, 10],
};
export function explainNote(bars: Bar[], bar: number, column: number) {
  const place = bars[bar].lead[column];
  if (!place) {
    return "";
  }
  const symbol = bars[bar].harmony[harmonyIndex(bars[bar], column)];
  const root = pitch(grips[symbol][0]);
  const pitchClass = (pitch(place) - root + 12) % 12;
  const chord = chordIntervals[symbol.replace(/^[A-G][♯♭]?/, "")];
  const previous = bars
    .slice(0, bar)
    .flatMap((item) => item.lead)
    .concat(bars[bar].lead.slice(0, column))
    .filter(Boolean)
    .at(-1);
  const difference = previous ? pitch(place) - pitch(previous) : 0;
  const movement = !previous
    ? "Start on " + noteName(place) + "."
    : difference === 0
      ? "Repeat " + noteName(place) + "."
      : noteName(previous) +
        " → " +
        noteName(place) +
        " moves " +
        (difference > 0 ? "up " : "down ") +
        Math.abs(difference) +
        (Math.abs(difference) === 1 ? " fret in pitch." : " frets in pitch.");
  if (bars[bar].bass && !bars[bar].inside) {
    const bass = bars[bar].bass
      ?.slice(0, column + 1)
      .filter(Boolean)
      .at(-1);
    return (
      movement + (bass ? " Listen for " + noteName(bass) + " underneath." : "")
    );
  }
  if (chord.includes(pitchClass)) {
    return (
      movement +
      " " +
      noteName(place) +
      " belongs to " +
      symbol +
      ". Try holding it as the chord rings."
    );
  }
  const distance =
    [1, -1, 2, -2, 3, -3].find((value) =>
      chord.includes((pitchClass + value + 12) % 12),
    ) ?? 1;
  return (
    movement +
    " " +
    noteName(place) +
    " sits outside " +
    symbol +
    ". Keep it short or move to " +
    names[(pitch(place) + distance) % 12] +
    ". Listen for the tension to ease."
  );
}
