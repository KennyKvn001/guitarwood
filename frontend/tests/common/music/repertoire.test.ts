// Copyright 2026 Earwood
import { it, expect } from "vitest";
import {
  arrangeBar,
  allowedLayers,
  explainNote,
  Piece,
  pitch,
  pulseGrid,
  songs,
  pickingFinger,
} from "@app/common/music/arrangements";
import { teaching } from "@app/views/songTeacher/teaching";
import {
  matchLesson,
  matchPitches,
  openingPositions,
} from "@app/common/music/matchNotes";

it("uses the same high B throughout Match a note and tests the pitches of the first three bars", () => {
  const lesson = teaching[matchLesson];
  expect(lesson.steps).toHaveLength(5);
  for (const [, , , , , piece = lesson.song] of lesson.steps) {
    expect(piece).toBe(Piece.Romance);
  }
  const melody = songs[lesson.song].bars
    .slice(0, 3)
    .flatMap((bar) => bar.lead.filter(Boolean).map(pitch));
  expect(openingPositions.map(pitch)).toEqual([melody[0], melody[0]]);
  expect(matchPitches).toEqual([...new Set(melody)].sort());
});
it("maps every part to playable strings with synchronized visual and audio positions", () => {
  for (const song of songs) {
    const cells = song.beats * song.subdivisions;
    expect([...new Set(pulseGrid(song))]).toHaveLength(cells);
    for (const [barNumber, bar] of song.bars.entries()) {
      expect(bar.lead).toHaveLength(cells);
      for (const part of [bar.bass, bar.inside]) {
        if (part) {
          expect(part).toHaveLength(cells);
        }
      }
      for (const layer of allowedLayers(bar)) {
        const row = arrangeBar(bar, layer);
        for (const [column, cell] of row.entries()) {
          const places = cell.places;
          const strings = new Set(places.map((value) => value[0]));
          expect(
            strings.size,
            song.title + " bar " + (barNumber + 1) + " column " + column,
          ).toBe(places.length);
          expect(
            places.every(
              (place) =>
                /^[1-6](?:[0-9]|1[012])$/.test(place) &&
                pitch(place) >= 40 &&
                pitch(place) <= 76,
            ),
          ).toBe(true);
          if (cell.top.length) {
            expect(explainNote(song.bars, barNumber, column)).toBeTruthy();
          }
        }
      }
    }
  }
});
it("uses correct opening pitches for Romance, Bach and the fretted B of Asturias", () => {
  const first = (index: number) =>
    arrangeBar(songs[index].bars[0], "All parts").map((cell) =>
      cell.places.map(pitch),
    );
  expect(first(Piece.Romance)).toEqual([
    [40, 71],
    [59],
    [55],
    [71],
    [59],
    [55],
    [71],
    [59],
    [55],
  ]);
  expect(first(Piece.Bourree)).toEqual([
    [40, 67],
    [],
    [45, 66],
    [64],
    [47, 63],
    [],
    [45, 64],
    [66],
  ]);
  expect(first(Piece.Asturias).flat()).toEqual([
    52, 59, 59, 59, 60, 59, 57, 59, 59, 59, 55, 59,
  ]);
});
it("keeps thumb, ring, middle and index separate for all six tremolo groups", () => {
  const row = arrangeBar(songs[Piece.Recuerdos].bars[0], "All parts");
  expect(row).toHaveLength(24);
  expect(
    row.map((item, i) =>
      pickingFinger(
        Piece.Recuerdos,
        item.places[0],
        item.bass.length ? "bass" : "top",
        i,
      ),
    ),
  ).toEqual(Array(6).fill(["Thumb", "Ring", "Middle", "Index"]).flat());
});
it("starts every guided step at a valid bar on an audible layer", () => {
  for (const lesson of teaching) {
    for (const [
      title,
      voice,
      ,
      ,
      start = 0,
      piece = lesson.song,
      length = 1,
    ] of lesson.steps) {
      const { bars } = songs[piece];
      expect(allowedLayers(bars[start]), title).toContain(voice);
      expect(length).toBeLessThanOrEqual(bars.length);
      expect(
        arrangeBar(bars[start], voice).some((cell) => cell.places.length),
        title,
      ).toBe(true);
    }
  }
});
