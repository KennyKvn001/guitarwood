// Copyright 2026 Earwood
import { expect, it } from "vitest";
import { grips, pitch } from "@app/common/music/arrangements";
import {
  arrange,
  chordAt,
  lastFret,
  names,
  shapes,
  tracks,
} from "@app/common/music/backing";
import { round, voiceExercise } from "@app/common/music/course";
import {
  chordShapes,
  fretsForPlaces,
  placesForFrets,
  selectedShape,
} from "@app/common/music/chordShapes";
import { patterns } from "@app/views/styles/stylePatterns";

const intervals = {
  "": [0, 4, 7],
  m: [0, 3, 7],
  "7": [0, 4, 7, 10],
  maj7: [0, 4, 7, 11],
  m7: [0, 3, 7, 10],
  sus2: [0, 2, 7],
  sus4: [0, 5, 7],
  "7sus2": [0, 2, 7, 10],
  "7sus4": [0, 5, 7, 10],
  dim: [0, 3, 6],
  aug: [0, 4, 8],
  "m7♭5": [0, 3, 6, 10],
  "9": [0, 2, 4, 7, 10],
  m9: [0, 2, 3, 7, 10],
  "13": [0, 2, 4, 7, 9, 10],
};

for (const [quality, tones] of Object.entries(intervals)) {
  it(`voices every ${quality || "major"} chord with the root in the bass and a reachable barre`, () => {
    for (const [root, name] of names.entries()) {
      const symbol = name + quality;
      const options = chordShapes(symbol);
      expect(
        new Set(options.map((shape) => shape.places.join())).size,
        symbol,
      ).toBeGreaterThanOrEqual(2);
      expect(
        options.some((shape) => shape.barre),
        symbol,
      ).toBe(true);
      for (const { places, barre } of options) {
        const frets = fretsForPlaces(places);
        const notes = places.map(pitch);
        const description = symbol + " " + frets.join(" ");
        expect(placesForFrets(frets), description).toEqual(places);
        expect(notes[0] % names.length, description).toBe(root);
        const actual = [
          ...new Set(notes.map((note) => (note - root) % names.length)),
        ].sort((left, right) => left - right);
        // Extended jazz voicings can leave the fifth and ninth to another instrument.
        const expected = tones.filter((tone) => {
          if (tone === 2 && quality === "13") {
            return actual.includes(tone);
          }
          return (
            tone !== 7 ||
            actual.includes(7) ||
            (tones.length <= 4 && symbol !== "C7")
          );
        });
        expect(actual, description).toEqual(expected);
        expect(Math.max(...frets), description).toBeLessThanOrEqual(lastFret);
        expect(
          Math.max(...frets) - Math.min(...frets.filter((fret) => fret > 0)),
          description,
        ).toBeLessThanOrEqual(3);
        if (barre) {
          const span = frets.slice(6 - barre.from, 7 - barre.to);
          expect(span[0], description).toBe(barre.fret);
          expect(span.at(-1), description).toBe(barre.fret);
          expect(Math.min(...span), description).toBe(barre.fret);
          expect(barre.fret).toBeGreaterThan(0);
        }
      }
    }
  });
}

it("offers a barre for each song, guide and style chord", () => {
  const symbols = new Set([
    ...Object.keys(grips),
    ...Object.keys(shapes),
    ...Object.values(patterns).flatMap((pattern) => pattern.form),
  ]);
  for (const symbol of symbols) {
    expect(
      selectedShape(symbol, { preferBarre: true, choices: {} })?.barre,
      symbol,
    ).toBeDefined();
  }
});

it("keeps C major available in open position and both common barre positions", () => {
  const options = chordShapes("C");
  expect(options.map((shape) => fretsForPlaces(shape.places))).toEqual(
    expect.arrayContaining([
      [-1, 3, 2, 0, 1, 0],
      [-1, 3, 5, 5, 5, 3],
      [8, 10, 10, 9, 8, 8],
    ]),
  );
  expect(
    selectedShape("C", { preferBarre: false, choices: {} }),
  ).toBeUndefined();
  expect(
    selectedShape("C", { preferBarre: true, choices: { C: null } }),
  ).toBeUndefined();
});

it("revoices the same ear training question and its bass cues without changing single-note exercises", () => {
  const preferences = { preferBarre: true, choices: {} };
  const question = round(5, 0);
  const exercise = voiceExercise(question, preferences);
  expect(exercise.answer).toEqual(question.answer);
  for (const [index, symbol] of exercise.answer.entries()) {
    const notes = selectedShape(symbol, preferences)?.places.map(pitch);
    expect(exercise.sounds[index * 2]).toEqual(notes?.slice(0, 1));
    expect(exercise.sounds[index * 2 + 1]).toEqual(notes);
    expect(exercise.samples[question.choices.indexOf(symbol)]).toEqual(notes);
  }
  const note = round(0, 0);
  expect(voiceExercise(note, preferences).samples).toEqual(note.samples);
});

it("keeps alternate shapes and ornaments synchronized with the backing guitar behind a capo", () => {
  const shift = 3;
  for (const [style, track] of tracks.entries()) {
    for (const symbol of new Set(track.bars)) {
      for (const shape of chordShapes(symbol)) {
        const frets = fretsForPlaces(shape.places);
        const chord = chordAt(symbol, shift, style, frets);
        const { sequence } = arrange(style, symbol, shift, frets);
        const playable = new Set(
          shape.places.map((place) => pitch(place) + shift),
        );
        if (chord.movement) {
          const { string, fret } = chord.movement;
          expect(fret).toBeLessThanOrEqual(lastFret);
          playable.add(pitch(String(6 - string) + fret) + shift);
        }
        if (chord.ornament) {
          playable.add(chord.ornament.note);
        }
        expect(
          sequence.flat().every((note) => playable.has(note)),
          symbol + " " + frets.join(),
        ).toBe(true);
      }
    }
  }
});
