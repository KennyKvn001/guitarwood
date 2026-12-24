// Copyright 2026 Earwood
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { play, stop } from "@app/common/audio/audio";
import { getTranslation as t } from "@app/i18n";
import { Exercise } from "@app/views/practice/Exercise";

vi.mock("@app/common/audio/audio", () => ({
  play: vi.fn(),
  stop: vi.fn(),
  playbackActive: () => false,
}));

const directionLesson = 1;

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

it("keeps the same question on retry and gives credit only once per answer", () => {
  const random = vi.spyOn(Math, "random").mockReturnValue(0);
  render(<Exercise index={directionLesson} onContinue={vi.fn()} />);
  click(t("msgShowAnswer"));
  expect(screen.getByText(t("msgPracticeAnswer") + " Down")).toBeTruthy();
  expect(screen.getByText(t("msgPracticeScore")(0))).toBeTruthy();

  random.mockReturnValue(0.99);
  click(t("msgPracticeRetry"));
  click("Up");
  expect(screen.getByText(t("msgPracticeScore")(0))).toBeTruthy();
  click("Down");
  click("Down");
  expect(screen.getByText(t("msgPracticeScore")(1))).toBeTruthy();
  click(t("msgNextRound"));
  click("Up");
  expect(screen.getByText(t("msgPracticeScore")(2))).toBeTruthy();
});

it("replays the same prompt slowly and stops playback when leaving practice", () => {
  const { unmount } = render(
    <Exercise index={directionLesson} onContinue={vi.fn()} />,
  );
  click(t("play"));
  const [prompt, speed] = vi.mocked(play).mock.calls[0];
  click(t("msgNormalSpeed"));
  const [slowerPrompt, slowerSpeed] = vi.mocked(play).mock.calls[1];
  expect(slowerPrompt).toEqual(prompt);
  expect(slowerSpeed).toBeGreaterThan(speed ?? 0);
  vi.mocked(stop).mockClear();
  unmount();
  expect(stop).toHaveBeenCalledOnce();
});
