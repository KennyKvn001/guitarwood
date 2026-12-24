// Copyright 2026 GuitarWood
import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { play } from "@app/common/audio/audio";
import { Instrument } from "@app/components/Instrument";
import { getTranslation as t } from "@app/i18n";

vi.mock("@app/common/audio/audio", () => ({ play: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

function stringButton(number: number) {
  return screen.getByRole("button", {
    name: t("msgStrumString") + " " + number,
  });
}

function heardNotes() {
  return vi.mocked(play).mock.calls.map(([notes]) => notes[0][0]);
}

it("sounds all six strings with the Spanish Romance melody visible and hidden", () => {
  const { rerender } = render(<Instrument grip={["17"]} />);
  for (const number of [1, 2, 3, 4, 5, 6]) {
    fireEvent.click(stringButton(number));
  }
  expect(heardNotes()).toEqual([71, 59, 55, 50, 45, 40]);
  rerender(<Instrument />);
  for (const number of [1, 2, 3, 4, 5, 6]) {
    fireEvent.click(stringButton(number));
  }
  expect(heardNotes().slice(6)).toEqual([64, 59, 55, 50, 45, 40]);
});

it("keeps the same pitches when note names are toggled and a capo is on", () => {
  render(<Instrument grip={["510", "20"]} shift={2} />);
  for (const number of [5, 2, 4]) {
    fireEvent.click(stringButton(number));
  }
  fireEvent.click(screen.getByRole("button", { name: t("names") }));
  for (const number of [5, 2, 4]) {
    fireEvent.click(stringButton(number));
  }
  expect(heardNotes()).toEqual([57, 61, 52, 57, 61, 52]);
});

it("strums intervening strings once each on a fast sweep in either direction", () => {
  render(<Instrument grip={["63", "17"]} />);
  const treble = stringButton(1);
  const area = treble.parentElement;
  if (!area) {
    throw new Error("Missing sound hole");
  }
  const rowHeight = 40;
  const center = (number: number) => (number - 0.5) * rowHeight;
  vi.spyOn(area, "getBoundingClientRect").mockReturnValue(
    new DOMRect(0, 0, 80, 6 * rowHeight),
  );
  Object.assign(area, {
    setPointerCapture: vi.fn(),
    hasPointerCapture: () => true,
  });
  fireEvent.pointerDown(treble, { pointerId: 1, clientY: center(1) });
  fireEvent.pointerMove(area, { pointerId: 1, clientY: center(1) });
  fireEvent.pointerMove(area, { pointerId: 1, clientY: center(6) });
  fireEvent.pointerMove(area, { pointerId: 1, clientY: center(1) });
  fireEvent.pointerUp(treble, { pointerId: 1, clientY: center(1) });
  fireEvent.click(treble, { detail: 1 });
  expect(heardNotes()).toEqual([71, 59, 55, 50, 45, 43, 45, 50, 55, 59, 71]);
});

it("keeps the two bass strings marked × silent in the open D chord", () => {
  render(<Instrument symbol="D" />);
  for (const number of [6, 5, 4, 3, 2, 1]) {
    fireEvent.click(stringButton(number));
  }
  expect(heardNotes()).toEqual([50, 57, 62, 66]);
});

it("plays a style chord beneath an accented note and respects the muted strings", () => {
  render(<Instrument grip={["26"]} chordShape={["55", "43", "35", "25"]} />);
  for (const number of [6, 5, 4, 3, 2, 1]) {
    fireEvent.click(stringButton(number));
  }
  expect(heardNotes()).toEqual([50, 53, 60, 65]);
  expect(stringButton(1).title).toBe(t("msgMutedString"));
  expect(stringButton(6).title).toBe(t("msgMutedString"));
});

it("plays the currently focused solo fret and leaves the other strings open", () => {
  const onPick = vi.fn();
  render(<Instrument focus="B10" positions={["B8", "B10"]} onPick={onPick} />);
  fireEvent.click(stringButton(2));
  fireEvent.click(stringButton(1));
  expect(heardNotes()).toEqual([69, 64]);
  expect(onPick.mock.calls).toEqual([
    [69, 2, 10],
    [64, 1, 0],
  ]);
});
