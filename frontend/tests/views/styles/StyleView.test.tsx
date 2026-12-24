// Copyright 2026 Earwood
import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { getTranslation as t, type Genre } from "@app/i18n/styleText";
import { StyleView } from "@app/views/styles/StyleView";
import { play } from "@app/common/audio/audio";
import { pitch } from "@app/common/music/arrangements";
import { chordShapes } from "@app/common/music/chordShapes";
import {
  lessonRhythm,
  patternBar,
  patterns,
  shapePlaces,
  layerRhythm,
  layerPlaces,
  applyChordShapes,
  placesAt,
} from "@app/views/styles/stylePatterns";

vi.mock("@app/common/audio/audio", () => ({
  play: vi.fn(),
  stop: vi.fn(),
  audioTime: () => 0,
  playbackActive: () => false,
}));
afterEach(() => {
  cleanup();
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});
const openStyle = (genre: Genre, practice = false) =>
  render(
    <StyleView
      genre={genre}
      practice={practice}
      onComplete={vi.fn()}
      onPractice={vi.fn()}
    />,
  );
const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
for (const [id, pattern] of Object.entries(patterns)) {
  it(
    id + " keeps every stroke on the fretboard when the chord shape changes",
    () => {
      for (const symbol of Object.keys(pattern.chords)) {
        for (const choice of chordShapes(symbol)) {
          const moved = applyChordShapes(pattern, {
            preferBarre: false,
            choices: { [symbol]: choice },
          });
          const shape = moved.chords[symbol];
          expect(placesAt(shape, "chord")).toEqual(choice.places);
          for (const stroke of pattern.options) {
            for (const place of placesAt(shape, stroke)) {
              expect(place, symbol + " " + stroke).toMatch(
                /^[1-6](?:[0-9]|1[012])$/,
              );
            }
          }
          if (shape.pair && shape.reach) {
            expect(pitch(shape.pair) - pitch(choice.places[0])).toBe(7);
            expect(pitch(shape.reach) - pitch(choice.places[0])).toBe(9);
          }
          if (shape.color) {
            expect(
              pitch(shape.color) - pitch(placesAt(shape, "return")[0]),
            ).toBe(1);
          }
          if (shape.fifth) {
            expect(
              (pitch(shape.fifth) - pitch(choice.places[0]) + 12) % 12,
            ).toBe(7);
          }
        }
      }
    },
  );
  it(
    id +
      " uses playable, synchronized string positions in every teaching step and splits the backing into two parts",
    () => {
      for (const [bar, symbol] of pattern.form.entries()) {
        const shape = pattern.chords[symbol];
        const places = shapePlaces(shape);
        const fretted = places
          .map((place) => Number(place.slice(1)))
          .filter(Boolean);
        expect(Math.max(...fretted) - Math.min(...fretted)).toBeLessThanOrEqual(
          4,
        );
        for (const place of places) {
          expect(
            t("noteRoles")[(pitch(place) - pitch(places[0])) % 12],
          ).toBeTruthy();
        }
        for (let step = 0; step < t("tabs").length; step++) {
          const rhythm = lessonRhythm(pattern, step);
          expect(rhythm).toHaveLength(4 * pattern.unit);
          const score = patternBar(pattern, bar, rhythm, false);
          expect(score.sequence.flat().length).toBeGreaterThan(0);
          score.sequence.forEach((notes, i) => {
            if (!notes.length) {
              return;
            }
            expect(notes.every((note) => note >= 40 && note <= 77)).toBe(true);
            const stroke = rhythm[score.markers[i]];
            if (stroke !== "mute") {
              expect([...notes].sort()).toEqual(
                layerPlaces(shape, stroke, "fullBand").map(pitch).sort(),
              );
            }
          });
        }
        for (const part of ["lowPart", "highPart"] as const) {
          const split = layerRhythm(shape, pattern.groove, part);
          const played = patternBar(pattern, bar, split, false, part);
          expect(played.sequence.flat().length).toBeGreaterThan(0);
        }
      }
    },
  );
}
it("delays the second shuffle note by one sixth of a beat and keeps the twelve-bar blues changes intact", () => {
  const pattern = patterns.blues;
  const even = patternBar(pattern, 0, pattern.basic, true);
  const shuffle = patternBar(pattern, 0, pattern.basic, false);
  expect(even.sequence[3]).toEqual([45, 52]);
  expect(shuffle.sequence[3]).toEqual([]);
  expect(shuffle.sequence[4]).toEqual([45, 52]);
  expect(pattern.form.join(" ")).toEqual("A7 A7 A7 A7 D7 D7 A7 A7 E7 D7 A7 E7");
});
it("plays the jazz guide tones F and B over G7 and highlights only the two sounding strings", () => {
  openStyle("jazz");
  click(/4 Touch/);
  click(/Bar 2 · G7/);
  click(/Count 1 · High strings/);
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[53, 59]]);
  expect(
    screen.getByRole("button", { name: /String 3, fret 4,/ }).className,
  ).toContain("soundingNote");
  expect(
    screen.getByRole("button", { name: /String 6, fret 3,/ }).className,
  ).not.toContain("soundingNote");
  click(/2 Chords/);
  click(new RegExp(t("noteRoles")[3].replace(/[()]/g, "\\$&")));
  expect(screen.getByText(t("noteTips")[3])).toBeTruthy();
});
it("moves from the neo-soul top B to C and back without changing the bass", () => {
  openStyle("neo-soul");
  click(/4 Touch/);
  for (const [count, expected] of [
    ["2", 71],
    ["2 e", 72],
    ["2 &", 71],
  ]) {
    click(new RegExp("Count " + count + " ·"));
    expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[expected]]);
  }
});
it("edits one bar’s chord and stroke, restores them on return and keeps the written lesson independent", () => {
  const session = openStyle("reggae", true);
  const change = () =>
    screen.getByRole("combobox", { name: t("barChord") }) as HTMLSelectElement;
  fireEvent.change(change(), { target: { value: "F" } });
  click(/Count 1 & · High strings/);
  const editor = () =>
    within(screen.getByRole("group", { name: t("editLabel") }));
  fireEvent.click(editor().getByRole("button", { name: t("rest") }));
  session.unmount();
  const returned = openStyle("reggae", true);
  expect(change().value).toBe("F");
  expect(screen.getByRole("button", { name: "Count 1 & · Rest" })).toBeTruthy();
  const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
  click(t("restore"));
  expect(change().value).toBe("F");
  confirm.mockReturnValue(true);
  click(t("restore"));
  expect(change().value).toBe("Am");
  returned.unmount();
  openStyle("reggae");
  click(/5 Arrange/);
  click(t("lowPart"));
  click(t("play"));
  expect(vi.mocked(play).mock.lastCall?.[0].flat()).toEqual([45, 45]);
  expect(screen.queryByRole("combobox", { name: t("barChord") })).toBeNull();
});
