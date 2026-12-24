// Copyright 2026 GuitarWood
import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import App from "@app/App";
import { play } from "@app/common/audio/audio";
import { getTranslation as t } from "@app/i18n";
import { getTranslation as styleText } from "@app/i18n/styleText";
import { lessons } from "@app/common/music/course";
import { names } from "@app/common/music/backing";
import { matchPitches } from "@app/common/music/matchNotes";
import { teaching } from "@app/views/songTeacher/teaching";
import { lessonStepKey, styleStepKey } from "@app/common/music/lessonProgress";
import { lessonOrder } from "@app/views/styles/stylePatterns";

vi.mock("@app/common/audio/audio", () => ({
  play: vi.fn(),
  stop: vi.fn(),
  audioTime: () => 0,
  playbackActive: () => false,
}));

beforeEach(() => {
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, "", "#home");
  vi.restoreAllMocks();
});

function openLesson(hash: string, completed: number[] = []) {
  history.replaceState(null, "", hash);
  localStorage.setItem("earwoodV2", JSON.stringify(completed));
  render(<App />);
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function lessonMenu() {
  return within(screen.getByRole("navigation", { name: t("menu") }));
}

it("closes the menu with Escape and resets practice when the browser changes lessons", () => {
  openLesson("#direction");
  const menu = screen.getByRole("button", { name: t("menu") });
  fireEvent.click(menu);
  expect(menu.getAttribute("aria-expanded")).toBe("true");
  fireEvent.keyDown(window, { key: "Escape" });
  expect(menu.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(
    screen.getByRole("button", { name: t("practice"), pressed: false }),
  );
  fireEvent.click(menu);
  history.replaceState(null, "", "#melody");
  fireEvent(window, new HashChangeEvent("hashchange"));
  expect(menu.getAttribute("aria-expanded")).toBe("false");
  expect(
    lessonMenu().getByRole("button", { current: "page" }).textContent,
  ).toContain(lessons[2][0]);
  expect(
    screen.getByRole("button", { name: t("lesson"), pressed: true }),
  ).toBeTruthy();
});

it("reads legacy song progress and falls back to home for an unknown hash", () => {
  localStorage.setItem("earwood", "[6,7]");
  history.replaceState(null, "", "#unknown");
  render(<App />);
  expect(
    screen.getByRole("button", { name: new RegExp(t("msgResume")) }),
  ).toBeTruthy();
  expect(screen.getByText("1 / " + lessonOrder.length)).toBeTruthy();
  fireEvent.click(lessonMenu().getByText(lessons[10][0]));
  expect(location.hash).toBe("#by-ear");
  expect(screen.getByText(t("msgLessonComplete"))).toBeTruthy();
});

function playReference(button: string) {
  fireEvent.click(screen.getByText(button));
  const note = vi.mocked(play).mock.lastCall?.[0][0][0];
  if (note === undefined) {
    throw new Error("Missing reference note");
  }
  return note;
}

function answerPitch(note: number) {
  fireEvent.click(
    screen.getByTitle(`String 1, fret ${note - 64}, ${names[note % 12]}`),
  );
}

function matchFiveNotes() {
  vi.useFakeTimers();
  const heard: number[] = [];
  for (let round = 0; round < 5; round++) {
    expect(screen.queryByText(t("finish"))).toBeNull();
    const note = playReference(t(round ? "msgMatchNext" : "msgMatchPlayNote"));
    heard.push(note);
    act(() => vi.advanceTimersByTime(1_000));
    answerPitch(note);
    expect(screen.getByText(t("msgMatchCount")(round + 1, 5))).toBeTruthy();
  }
  expect(heard.sort()).toEqual(matchPitches);
  expect(screen.queryByText(t("msgLessonComplete"))).toBeNull();
  click(t("finish"));
  vi.useRealTimers();
}

it("uses the preferred shape in another course and keeps both the melody and hidden-note challenge intact", () => {
  openLesson("#match");
  click(t("guideShapes"));
  fireEvent.click(screen.getByRole("switch", { name: t("msgPreferBarre") }));
  click("Play 1");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[52, 59, 64, 67, 71]]);
  click(t("hide"));
  expect(
    screen.queryByRole("switch", { name: t("msgPreferBarre") }),
  ).toBeNull();
  expect(screen.queryByText(t("msgBarreInstruction")(7, 5, 1))).toBeNull();
  click(t("show"));
  click("Melody");
  click("Play 1");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[71]]);
  click("08 " + styleText("lessons").blues.name);
  expect(
    screen.getByRole("switch", { name: t("msgPreferBarre"), checked: true }),
  ).toBeTruthy();
  expect(screen.getByText(t("msgBarreInstruction")(5, 6, 1))).toBeTruthy();
});

it("shows the same high C on the guide guitar and in the sound hole, then browses an accidental root", () => {
  openLesson("#guide");
  const library = within(screen.getByRole("group", { name: t("guideShapes") }));
  fireEvent.click(library.getByRole("button", { name: "C" }));
  click(t("msgBarreShape") + " 8");
  click(t("msgStrumString") + " 5");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[55]]);
  fireEvent.change(library.getByRole("combobox", { name: t("msgChordRoot") }), {
    target: { value: "F♯" },
  });
  fireEvent.change(
    library.getByRole("combobox", { name: t("msgChordQuality") }),
    { target: { value: "m7♭5" } },
  );
  expect(
    screen.getByRole("group", { name: t("guideShapes") + " · F♯m7♭5" }),
  ).toBeTruthy();
  click(t("msgHearChord"));
  expect(
    vi
      .mocked(play)
      .mock.lastCall?.[0][0].map((note) => note % 12)
      .sort((left, right) => left - right),
  ).toEqual([0, 4, 6, 9]);
});

it("keeps the same song across all five steps and compares the opening B in two positions", () => {
  vi.useFakeTimers();
  openLesson("#match");
  expect(
    screen.getByRole("heading", { name: t("msgListenStep") }),
  ).toBeTruthy();
  expect(playReference(t("msgMatchPlayNote"))).toBe(71);
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[71]]);
  click(t("next"));
  expect(screen.getByRole("heading", { name: t("msgMatchStep") })).toBeTruthy();
  expect(playReference(t("msgMatchPlayNote"))).toBe(71);
  act(() => vi.advanceTimersByTime(1_000));
  click("String 2, fret 12, B");
  expect(screen.getByText(t("msgMatchString"))).toBeTruthy();
  answerPitch(71);
  expect(screen.getByText(t("msgMatchCorrect")("B"))).toBeTruthy();
  click(t("next"));
  expect(
    screen.getByRole("heading", { name: t("msgRecognizeStep") }),
  ).toBeTruthy();
  const hidden = playReference(t("msgMatchPlayNote"));
  expect(
    document.querySelector(".soundingNote, .shapeDot, .tabSheet"),
  ).toBeNull();
  act(() => vi.advanceTimersByTime(1_000));
  answerPitch(hidden);
  expect(screen.getByText(t("msgMatchNext"))).toBeTruthy();
  click(t("next"));
  expect(
    screen.getByRole("heading", { name: t("msgExploreStep") }),
  ).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Spanish Romance" })).toBeTruthy();
  answerPitch(71);
  answerPitch(71);
  expect(screen.getByText(t("msgMatchOther"))).toBeTruthy();
  click("String 2, fret 12, B");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[71]]);
  expect(screen.getByText(t("msgMatchBoth"))).toBeTruthy();
  click(t("next"));
  expect(
    screen.getByRole("heading", { name: t("msgChallengeStep") }),
  ).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Spanish Romance" })).toBeTruthy();
  expect(screen.getByText(t("msgMatchCount")(0, 5))).toBeTruthy();
});

it("requires listening before each answer and keeps a single match through misses and repeated taps", () => {
  vi.useFakeTimers();
  openLesson("#match");
  click(t("msgChallengeStep"));
  for (const note of matchPitches) {
    answerPitch(note);
  }
  const first = playReference(t("msgMatchPlayNote"));
  answerPitch(first);
  expect(screen.getByText(t("msgMatchCount")(0, 5))).toBeTruthy();
  expect(screen.queryByText(t("names"))).toBeNull();
  expect(screen.queryByText("Show answer")).toBeNull();
  expect(
    document.querySelector(".soundingNote, .shapeDot, .tabSheet"),
  ).toBeNull();
  act(() => vi.advanceTimersByTime(1_000));
  expect(playReference(t("msgMatchReplay"))).toBe(first);
  act(() => vi.advanceTimersByTime(1_000));
  answerPitch(first);
  answerPitch(first);
  const second = playReference(t("msgMatchNext"));
  act(() => vi.advanceTimersByTime(1_000));
  answerPitch(first);
  expect(
    screen.getByText(t(first < second ? "msgMatchHigher" : "msgMatchLower")),
  ).toBeTruthy();
  expect(screen.getByText(t("msgMatchCount")(1, 5))).toBeTruthy();
  expect(screen.queryByText(t("finish"))).toBeNull();
  expect(localStorage.getItem("earwoodV2")).toBe("[]");
  answerPitch(second);
  expect(screen.getByText(t("msgMatchCount")(2, 5))).toBeTruthy();
});

it("keeps numbered sidebar entries and confirms completion on the current page until the learner continues", () => {
  openLesson("#match");
  expect(screen.queryByText(t("msgLessonComplete"))).toBeNull();
  click(teaching[0].steps.at(-1)?.[0] ?? "");
  matchFiveNotes();
  expect(location.hash).toBe("#match");
  expect(screen.getByText(t("msgLessonComplete"))).toBeTruthy();
  expect(
    lessonMenu()
      .getByRole("button", { name: "01 " + lessons[0][0] })
      .getAttribute("aria-current"),
  ).toBe("page");
  expect(screen.getByText("1 / " + lessonOrder.length)).toBeTruthy();
  expect(screen.queryByRole("button", { name: t("finish") })).toBeNull();
  click(t("msgNextLesson"));
  expect(location.hash).toBe("#direction");
  expect(screen.queryByText(t("msgLessonComplete"))).toBeNull();
  click("01 " + lessons[0][0]);
  expect(screen.getByText(t("msgLessonComplete"))).toBeTruthy();
});

it("restarts a saved lesson at step one, retains credit, and never counts a repeat twice", () => {
  sessionStorage.setItem(lessonStepKey(0), "3");
  sessionStorage.setItem(lessonStepKey(1), "2");
  openLesson("#match", [0, 1]);
  click(t("msgTryAgain"));
  expect(screen.queryByText(t("msgLessonComplete"))).toBeNull();
  expect(
    screen.getByRole("heading", { name: teaching[0].steps[0][0] }),
  ).toBeTruthy();
  expect(sessionStorage.getItem(lessonStepKey(1))).toBe("2");
  expect(screen.getByText("2 / " + lessonOrder.length)).toBeTruthy();
  click(teaching[0].steps.at(-1)?.[0] ?? "");
  matchFiveNotes();
  expect(screen.getByText(t("msgLessonComplete"))).toBeTruthy();
  expect(localStorage.getItem("earwoodV2")).toBe("[0,1]");
});

it("retries a style lesson without clearing other study positions, grooves or song edits", () => {
  sessionStorage.setItem(styleStepKey("blues"), "2");
  sessionStorage.setItem(lessonStepKey(8), "1");
  localStorage.setItem("earwoodRepertoire", "{}");
  localStorage.setItem("earwood.groove.jazz", "{}");
  openLesson("#jazz");
  const tabs = styleText("tabs");
  click(tabs.length + " " + tabs.at(-1));
  click(styleText("finish"));
  expect(location.hash).toBe("#jazz");
  click(t("msgTryAgain"));
  expect(
    screen
      .getByRole("button", { name: "1 " + tabs[0] })
      .getAttribute("aria-pressed"),
  ).toBe("true");
  expect(sessionStorage.getItem(lessonStepKey(8))).toBeNull();
  expect(sessionStorage.getItem(styleStepKey("blues"))).toBe("2");
  expect(localStorage.getItem("earwood.groove.jazz")).toBe("{}");
  expect(localStorage.getItem("earwoodRepertoire")).toBe("{}");
  expect(localStorage.getItem("earwoodV2")).toBe("[8]");
});

it("requires the same five matches after revealing an answer in free practice", () => {
  openLesson("#match");
  fireEvent.click(
    screen.getByRole("button", { name: t("practice"), pressed: false }),
  );
  expect(screen.queryByText(t("msgCompleteLesson"))).toBeNull();
  expect(screen.getByRole("button", { name: "Preview B" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Preview F♯" })).toBeTruthy();
  click("Show answer");
  click(t("msgMatchStart"));
  expect(localStorage.getItem("earwoodV2")).toBe("[]");
  matchFiveNotes();
  expect(location.hash).toBe("#match");
  click(t("msgTryAgain"));
  expect(
    screen.getByRole("heading", { name: teaching[0].steps[0][0] }),
  ).toBeTruthy();
});

it("lets the learner go home from the last completed lesson and hides the status there", () => {
  openLesson("#fingerstyle", [...lessonOrder]);
  expect(
    lessonMenu().getByRole("button", { name: "15 " + lessons[11][0] }),
  ).toBeTruthy();
  const completion = screen.getByRole("group", {
    name: t("msgLessonComplete"),
  });
  fireEvent.click(
    within(completion).getByRole("button", { name: t("msgHome") }),
  );
  expect(location.hash).toBe("#home");
  expect(screen.queryByText(t("msgLessonComplete"))).toBeNull();
});
