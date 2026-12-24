// Copyright 2026 Earwood
import React from "react";
import { expect, it, vi, afterEach } from "vitest";
import {
  act,
  cleanup,
  render,
  screen,
  fireEvent,
} from "@testing-library/react";
import { buildChart } from "@app/views/mySong/youtube/chordChart";
import { MySong } from "@app/views/mySong/MySong";
import { play } from "@app/common/audio/audio";
import { getTranslation as t } from "@app/i18n/songText";
import { getTranslation as instrumentText } from "@app/i18n";
import { analysisRate } from "@app/views/mySong/songAnalysis";
import type { Recording } from "@app/views/mySong/useRecording";

vi.mock("@app/common/audio/audio", () => ({
  play: vi.fn(),
  stop: vi.fn(),
  playbackActive: () => false,
  audioTime: () => 0,
}));

const duration = 6;
const rate = analysisRate / 2;
const recording: Recording = {
  file: new File(["local fixture"], "example.wav", { type: "audio/wav" }),
  storageKey: "test.guitar.recording",
  study: {
    samples: Float32Array.from({ length: duration * rate }, (_, index) =>
      Math.sin((2 * Math.PI * 329.63 * index) / rate),
    ),
    duration,
    tempo: 80,
    waveform: [0.3, 0.6, 0.5],
    keys: [{ root: 0, quality: "major" }],
  },
};
function renderWorkshop(track: Recording = recording) {
  return render(
    <MySong
      library={{
        video: undefined,
        importVideo: vi.fn(),
        acceptLocal: vi.fn(),
        recording: track,
        loading: false,
        failed: false,
        load: vi.fn(),
      }}
    />,
  );
}
const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
function stubMedia() {
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = vi.fn(() => "blob:example");
      static revokeObjectURL = vi.fn();
    },
  );
}
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it("applies a barre preference to the chart and carries a different C fingering into chord practice", () => {
  stubMedia();
  const chart = buildChart({
    duration,
    tempo: 80,
    key: "C",
    segments: [
      { start: 0, end: 1.5, label: "C" },
      { start: 1.5, end: 3, label: "Am" },
      { start: 3, end: duration, label: "C" },
    ],
  });
  if (!chart) {
    throw new Error("Invalid fixture");
  }
  renderWorkshop({ ...recording, chart, local: true });
  const preference = screen.getByRole("switch", {
    name: instrumentText("msgPreferBarre"),
  });
  expect(preference.getAttribute("aria-checked")).toBe("false");
  fireEvent.click(preference);
  expect(
    screen.getByText(instrumentText("msgBarreInstruction")(3, 5, 1)),
  ).toBeTruthy();
  click(instrumentText("msgBarreShape") + " 8");
  expect(screen.getByText(instrumentText("msgBarreForm")("E"))).toBeTruthy();
  const highC = [[48, 55, 60, 64, 67, 72]];
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual(highC);
  click(/Beat 3 Am/);
  click(t("listenShape"));
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([
    [45, 52, 57, 60, 64, 69],
  ]);
  click("Bar 2 · C");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual(highC);
  click(instrumentText("msgStrumString") + " 1");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[72]]);
  click("6 " + t("steps")[5]);
  click("Play 1");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual(highC);
  click(instrumentText("msgCompactShape"));
  click("Play 1");
  expect(vi.mocked(play).mock.lastCall?.[0][0]).toHaveLength(3);
  click("3 " + t("steps")[2]);
  expect(
    screen.getByRole("button", { name: "Bar 2 · C", pressed: true }),
  ).toBeTruthy();
});

it("turns a key, chord and fret picks into a saved fingerstyle bar and only compares entered melody notes", () => {
  stubMedia();
  const { unmount } = renderWorkshop();
  click(t("next"));
  expect(screen.queryByText(t("keyHint"))).toBeNull();
  click(t("reveal"));
  click("C");
  click(t("hearRoot"));
  expect(play).toHaveBeenLastCalledWith([[48]], 0.9, true);
  click(t("keepKey") + " C");
  click(t("next"));
  click(/String 5, fret 3,/);
  click(t("keepChord") + " C");
  click(t("next"));
  click(t("reveal"));
  expect(screen.queryByText(t("agrees"), { exact: false })).toBeNull();
  expect(screen.getByText(t("melodyFirst"), { exact: false })).toBeTruthy();
  click(/String 1, fret 0,/);
  expect(screen.getByText(t("melodyAgrees"), { exact: false })).toBeTruthy();
  click("2 –");
  click(/String 1, fret 3,/);
  expect(screen.getByText(t("melodyDiffers"), { exact: false })).toBeTruthy();
  click(t("next"));
  click(t("pinched"));
  click("Play 1");
  expect(play).toHaveBeenLastCalledWith(
    [[48, 64]],
    0.85,
    true,
    undefined,
    0,
    1,
    false,
    undefined,
    0,
  );
  expect(
    screen
      .getByRole("button", { name: t("compareSong") })
      .hasAttribute("disabled"),
  ).toBe(false);
  unmount();
  renderWorkshop();
  expect(screen.getByText(t("titles")[4])).toBeTruthy();
  expect(screen.getByText("Bar 1 · C · 1")).toBeTruthy();
  click("Play 3");
  expect(play).toHaveBeenLastCalledWith(
    [[67]],
    0.85,
    true,
    undefined,
    0,
    1,
    false,
    undefined,
    0,
  );
});

it("retains a user selected seventh and a later chord change while moving between bars", () => {
  stubMedia();
  renderWorkshop();
  click("3 " + t("steps")[2]);
  click(/String 5, fret 3,/);
  fireEvent.click(screen.getByText(t("color")));
  click("Cmaj7");
  click(t("keepChord") + " Cmaj7");
  click(/Beat 3 → Cmaj7/);
  click(/String 6, fret 3,/);
  click(t("keepChord") + " G");
  click(t("nextBar"));
  expect(
    screen.getByRole("combobox", { name: t("jump") }).textContent,
  ).toContain("Bar 2 / 2");
  click("1 " + t("steps")[0]);
  expect(
    (screen.getByRole("spinbutton", { name: t("start") }) as HTMLInputElement)
      .value,
  ).toEqual("3.00");
  click(t("prevBar"));
  click("3 " + t("steps")[2]);
  expect(screen.getByRole("button", { name: /Beat 2 → Cmaj7/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: /Beat 4 → G/ })).toBeTruthy();
});

it("opens a user-selected audio file and displays decode failures with a retry control", () => {
  const load = vi.fn();
  render(
    <MySong
      library={{
        video: undefined,
        importVideo: vi.fn(),
        acceptLocal: vi.fn(),
        loading: false,
        recording: undefined,
        failed: true,
        load,
      }}
    />,
  );
  expect(screen.getByRole("alert").textContent).toBe(t("failure"));
  const file = recording.file;
  fireEvent.change(screen.getByLabelText(t("file")), {
    target: { files: [file] },
  });
  expect(load).toHaveBeenCalledWith(file);
});
it("shows a walkthrough beyond bar one, saves a guide and checks a missed note again", () => {
  stubMedia();
  renderWorkshop();
  click(t("nextBar"));
  click("4 " + t("steps")[3]);
  expect(
    screen.getByRole("button", { name: t("barLesson") + " 2" }),
  ).toBeTruthy();
  click(t("useBar"));
  click("6 " + t("steps")[5]);
  click(/String 1, fret 1,/);
  expect(screen.getByText(/I heard F4. Move down 1 fret/)).toBeTruthy();
  expect(
    screen
      .getByRole("button", { name: /String 1, fret 1,/ })
      .classList.contains("missedPitch"),
  ).toBe(true);
  expect(
    screen
      .getByRole("button", { name: /String 1, fret 0,/ })
      .classList.contains("soundingNote"),
  ).toBe(true);
  click(t("playFix"));
  expect(play).toHaveBeenLastCalledWith([[65], [64]], 0.8);
  click(/String 1, fret 0,/);
  expect(screen.getByText(/Bar complete · 0\/1/)).toBeTruthy();
  click(t("retryMissed"));
  click(/String 1, fret 0,/);
  expect(screen.getByText(/Review complete · 1\/1/)).toBeTruthy();
});
it("runs the real pitch checker on a simulated mic, waits for the correction and releases the stream", async () => {
  stubMedia();
  vi.useFakeTimers();
  let inputNote = 65;
  const stop = vi.fn();
  const stream = { getTracks: () => [{ stop }], getAudioTracks: () => [] };
  const analyser = {
    fftSize: 0,
    getFloatTimeDomainData: (values: Float32Array) => {
      const frequency = 440 * 2 ** ((inputNote - 69) / 12);
      for (let i = 0; i < values.length; i++) {
        values[i] = 0.23 * Math.sin((2 * Math.PI * frequency * i) / 48000);
      }
    },
  };
  const mediaDevices = { getUserMedia: vi.fn(async () => stream) };
  const original = Object.getOwnPropertyDescriptor(navigator, "mediaDevices");
  Object.defineProperty(navigator, "mediaDevices", {
    value: mediaDevices,
    configurable: true,
  });
  const close = vi.fn();
  vi.stubGlobal(
    "AudioContext",
    class {
      sampleRate = 48000;
      resume = vi.fn();
      close = close;
      createAnalyser = () => analyser;
      createMediaStreamSource = () => ({ connect: vi.fn() });
    },
  );
  try {
    renderWorkshop();
    click("6 " + t("steps")[5]);
    expect(mediaDevices.getUserMedia).not.toHaveBeenCalled();
    await act(async () => {
      click(t("startMic"));
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(165);
    });
    expect(screen.getByText(/I heard F4/)).toBeTruthy();
    inputNote = 64;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(200);
    });
    expect(screen.getByText(/Bar complete · 0\/1/)).toBeTruthy();
    expect(stop).toHaveBeenCalledTimes(1);
    expect(close).toHaveBeenCalledTimes(1);
  } finally {
    if (original) {
      Object.defineProperty(navigator, "mediaDevices", original);
    } else {
      Reflect.deleteProperty(navigator, "mediaDevices");
    }
  }
});
it("lets the player strum a melody without overwriting the entered note or changing the selected chord", () => {
  stubMedia();
  renderWorkshop();
  click("4 " + t("steps")[3]);
  click(/String 1, fret 3,/);
  click(instrumentText("msgStrumString") + " 2");
  expect(play).toHaveBeenLastCalledWith([[59]], expect.any(Number), true);
  expect(screen.getByRole("button", { name: "1 G" })).toBeTruthy();

  click("3 " + t("steps")[2]);
  click(/String 5, fret 3,/);
  click(instrumentText("msgStrumString") + " 1");
  expect(
    screen.getByRole("button", { name: t("keepChord") + " C" }),
  ).toBeTruthy();
});
it("keeps a hand-entered melody through a whole-song draft, then previews the next bar", async () => {
  stubMedia();
  vi.spyOn(window, "confirm").mockReturnValue(true);
  renderWorkshop();
  click("4 " + t("steps")[3]);
  click(/String 1, fret 3,/);
  click(t("makeDraft"));
  await screen.findByText(t("draftReady"));
  expect(screen.getByText(t("projectBars") + " · 2 / 2")).toBeTruthy();
  expect(screen.getByRole("button", { name: "1 G" })).toBeTruthy();
  click(t("nextBar"));
  expect(screen.getByRole("button", { name: "1 E" })).toBeTruthy();
});
it("opens local predictions on the chord step and lets the learner hear and edit a detected bar", () => {
  stubMedia();
  const chart = buildChart({
    duration,
    tempo: 80,
    key: "C",
    segments: [
      { start: 0, end: 3, label: "C:maj" },
      { start: 3, end: duration, label: "A:min" },
    ],
  });
  if (!chart) {
    throw new Error("Invalid fixture");
  }
  renderWorkshop({ ...recording, chart, local: true });
  expect(screen.getByText(t("msgLocalSource"))).toBeTruthy();
  expect(screen.queryByText(t("msgSource"))).toBeNull();
  click("Bar 2 · Am");
  expect(play).toHaveBeenCalled();
  expect(
    screen.getByRole("button", { name: t("keepChord") + " Am" }),
  ).toBeTruthy();
  click(/String 5, fret 3,/);
  click(t("keepChord") + " Cm");
  expect(screen.getByRole("button", { name: "Bar 2 · Cm" })).toBeTruthy();
});
it("auditions the seventh missing from a plain G prediction and persists G7 on the intended beat", () => {
  stubMedia();
  const chart = buildChart({
    duration,
    tempo: 80,
    key: "C",
    segments: [{ start: 0, end: duration, label: "G:maj" }],
  });
  if (!chart) {
    throw new Error("Invalid fixture");
  }
  const track = { ...recording, chart, local: true };
  const { unmount } = renderWorkshop(track);
  click("Bar 1 · G");
  const major = vi.mocked(play).mock.lastCall?.[0];
  fireEvent.click(screen.getByText(t("color")));
  click("G7");
  const seventh = vi.mocked(play).mock.lastCall?.[0];
  expect(seventh).not.toEqual(major);
  expect(
    screen.getByRole("button", { name: t("listenShape") }).textContent,
  ).toContain("F");
  click(t("keepChord") + " G7");
  unmount();
  renderWorkshop(track);
  expect(screen.getByRole("button", { name: "Bar 1 · G7" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Bar 2 · G" })).toBeTruthy();
});

it("explains the five-bar demo and gives it a direct route back to song selection", () => {
  stubMedia();
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  renderWorkshop({ ...recording, isDemo: true });
  expect(screen.getByText(t("msgDemoListen"))).toBeTruthy();
  click(t("msgBackSongs"));
  expect(screen.getByRole("textbox", { name: t("videoInput") })).toBeTruthy();
  expect(screen.getByRole("button", { name: t("backToSong") })).toBeTruthy();
});
