// Copyright 2026 Earwood
import React from "react";
import { it, expect, vi, afterEach } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { TuneByEar, tuningPairs } from "@app/views/tuneByEar/TuneByEar";
import { pitch } from "@app/common/music/arrangements";
import { compareStrings } from "@app/common/audio/audio";
import { getTranslation as t } from "@app/i18n";
vi.mock("@app/common/audio/audio", () => ({
  compareStrings: vi.fn(),
  stop: vi.fn(),
  play: vi.fn(),
}));
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
it("shows each fretted and open pair in unison, with fret four for the G string", () => {
  render(<TuneByEar onBack={vi.fn()} />);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  expect(tuningPairs.map((pair) => pair[0][1]).join("")).toBe("55545");
  for (const [index, [held, open]] of tuningPairs.entries()) {
    expect(pitch(held)).toBe(pitch(open));
    for (const place of [held, open]) {
      const name = new RegExp(
        "String " + place[0] + ", fret " + place[1] + ",",
      );
      expect(
        screen.getByRole("button", { name }).classList.contains("soundingNote"),
      ).toBe(true);
    }
    fireEvent.click(
      screen.getByRole("button", {
        name: t(index === 4 ? "lastPair" : "nextPair"),
      }),
    );
  }
  expect(screen.getByText(t("checkTuning"))).toBeTruthy();
});
it("keeps the offset hidden until the ear drill is checked and allows a perfect match", () => {
  vi.spyOn(Math, "random").mockReturnValue(0);
  render(<TuneByEar onBack={vi.fn()} />);
  const tap = (name: string) =>
    fireEvent.click(screen.getByRole("button", { name }));
  tap(t("compare"));
  expect(compareStrings).toHaveBeenCalledWith(45, -35);
  expect(screen.queryByText(t("flat"))).toBeNull();
  tap(t("check"));
  expect(screen.getByText(t("flat"))).toBeTruthy();
  for (let i = 0; i < 7; i++) {
    tap(t("higher"));
  }
  tap(t("check"));
  expect(screen.getByText(t("correct"))).toBeTruthy();
  tap(t("higher"));
  tap(t("check"));
  expect(screen.getByText(t("sharp"))).toBeTruthy();
});
