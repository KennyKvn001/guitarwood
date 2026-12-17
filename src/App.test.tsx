// Copyright 2026 GuitarWood
import React from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import App from "@app/App";
import { getTranslation as t } from "@app/i18n";
import { getTranslation as styleText } from "@app/i18n/styleText";
import { lessons } from "@app/common/music/course";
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

it("keeps numbered sidebar entries and confirms completion on the current page until the learner continues", () => {
  openLesson("#match");
  expect(screen.queryByText(t("msgLessonComplete"))).toBeNull();
  click(teaching[0].steps.at(-1)?.[0] ?? "");
  click(t("finish"));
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
  click(t("finish"));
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

it("uses the same completion and restart controls for ear training practice", () => {
  openLesson("#match");
  fireEvent.click(
    screen.getByRole("button", { name: t("practice"), pressed: false }),
  );
  click(t("msgCompleteLesson"));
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
