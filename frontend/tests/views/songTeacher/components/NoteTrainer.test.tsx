// Copyright 2026 Earwood
import React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { play, playbackActive } from "@app/common/audio/audio";
import { MatchStep } from "@app/common/music/matchNotes";
import { getTranslation as t } from "@app/i18n";
import { NoteTrainer } from "@app/views/songTeacher/components/NoteTrainer";

vi.mock("@app/common/audio/audio", () => ({
  play: vi.fn(),
  stop: vi.fn(),
  playbackActive: vi.fn(() => false),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("ignores the speaker and wrong octaves, then awards exactly one match per microphone reference", async () => {
  vi.useFakeTimers();
  let heard = 71;
  const sampleRate = 44_100;
  const release = vi.fn();
  vi.stubGlobal("navigator", {
    mediaDevices: {
      getUserMedia: async () => ({ getTracks: () => [{ stop: release }] }),
    },
  });
  vi.stubGlobal(
    "AudioContext",
    class {
      async resume() {}
      async close() {}
      createMediaStreamSource() {
        return { connect: vi.fn() };
      }
      createAnalyser() {
        return {
          context: { sampleRate },
          getFloatTimeDomainData(data: Float32Array) {
            const frequency = 440 * 2 ** ((heard - 69) / 12);
            data.forEach((_, index) => {
              data[index] = Math.sin(
                (2 * Math.PI * frequency * index) / sampleRate,
              );
            });
          },
        };
      }
    },
  );
  const complete = vi.fn();
  render(<NoteTrainer step={MatchStep.Challenge} onComplete={complete} />);
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Use microphone" }));
  });
  const listen = (duration: number) =>
    act(() => vi.advanceTimersByTime(duration));
  listen(300);
  expect(screen.getByText(t("msgMatchMicReady"))).toBeTruthy();
  for (let index = 0; index < 5; index++) {
    fireEvent.click(
      screen.getByText(t(index ? "msgMatchNext" : "msgMatchPlayNote")),
    );
    const reference = vi.mocked(play).mock.lastCall?.[0][0][0];
    if (reference === undefined) {
      throw new Error("Missing reference note");
    }
    heard = reference;
    vi.mocked(playbackActive).mockReturnValue(true);
    listen(1_000);
    listen(250);
    vi.mocked(playbackActive).mockReturnValue(false);
    heard = reference - 12;
    listen(250);
    expect(screen.getByText(t("msgMatchCount")(index, 5))).toBeTruthy();
    heard = reference;
    listen(250);
    listen(500);
    expect(screen.getByText(t("msgMatchCount")(index + 1, 5))).toBeTruthy();
  }
  expect(release).toHaveBeenCalledOnce();
  expect(complete).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: t("finish") }));
  expect(complete).toHaveBeenCalledOnce();
});
