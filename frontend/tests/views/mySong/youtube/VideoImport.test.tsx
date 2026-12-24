// Copyright 2026 Earwood
import React from "react";
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import {
  getChordProgress,
  getChordResult,
  requestChords,
} from "@app/api/chords";
import { retrySeconds } from "@app/views/mySong/youtube/useChordChart";
import { parseVideoLink } from "@app/views/mySong/youtube/videoLink";
import {
  videoMedia,
  videoStates,
  type VideoPlayer,
} from "@app/views/mySong/youtube/player";
import { MySong } from "@app/views/mySong/MySong";
import { useRecording } from "@app/views/mySong/useRecording";
import { getTranslation as t } from "@app/i18n/songText";
import { getTranslation as instrumentText } from "@app/i18n";
import { play } from "@app/common/audio/audio";
vi.mock("@app/api/chords", () => ({
  requestChords: vi.fn(),
  getChordProgress: vi.fn(),
  getChordResult: vi.fn(),
}));
vi.mock("@app/common/audio/audio", () => ({
  play: vi.fn(),
  stop: vi.fn(),
  audioTime: () => 0,
  playbackActive: () => false,
}));
const id = "u7k_11C-ab2";
it("accepts shared links, watch links, shorts and embedded videos with timestamps", () => {
  for (const text of [
    "https://www.youtube.com/watch?v=" + id + "&t=62s",
    "youtu.be/" + id + "?t=1m2s",
    "music.youtube.com/watch?t=62&v=" + id,
    "https://m.youtube.com/shorts/" + id + "#t=62",
    '<iframe src="https://www.youtube-nocookie.com/embed/' +
      id +
      '?start=62"></iframe>',
    '<iframe width="560" height="315" src="https://www.youtube.com/embed/' +
      id +
      '?rel=0&amp;start=62" allowfullscreen></iframe>',
  ]) {
    expect(parseVideoLink(text)).toEqual({ id, start: 62 });
  }
});
it("rejects playlists without a video id, untrusted hosts, malformed markup and non-web protocols", () => {
  for (const raw of [
    "",
    "https://youtu.be/short",
    "https://youtube.com.evil.invalid/watch?v=" + id,
    "https://youtube.com@other.invalid/watch?v=" + id,
    "youtube.com/playlist?list=" + id,
    '<iframe src="javascript:alert(1)"></iframe>',
    "file:///video.mp4",
    "<img src='https://youtu.be/" + id + "' alt='yt'>",
  ]) {
    expect(parseVideoLink(raw)).toBeNull();
  }
});
function createPlayer() {
  const frame = document.createElement("iframe");
  frame.title = "Live lesson";
  let position = 0;
  let state: number = videoStates.cued;
  let speed = 1;
  return {
    getDuration: () => 42,
    getCurrentTime: () => position,
    getPlayerState: () => state,
    getPlaybackRate: () => speed,
    getAvailablePlaybackRates: () => [0.5, 0.75, 1],
    playVideo: vi.fn(() => {
      state = videoStates.playing;
    }),
    pauseVideo: vi.fn(() => {
      state = videoStates.paused;
    }),
    seekTo: vi.fn((time: number, _allow: boolean) => {
      position = time;
    }),
    setPlaybackRate: vi.fn((rate: number) => {
      speed = rate;
    }),
    getIframe: () => frame,
    destroy: vi.fn(),
  } satisfies VideoPlayer;
}
type PlayerOptions = ConstructorParameters<
  NonNullable<Window["YT"]>["Player"]
>[1];
function Workshop() {
  const library = useRecording();
  return <MySong library={library} />;
}
const click = (name: string | RegExp) =>
  fireEvent.click(screen.getByRole("button", { name }));
function openLink(value: string) {
  const automatic = screen.getByRole("checkbox", { name: t("msgAutoChords") });
  if (automatic instanceof HTMLInputElement && automatic.checked) {
    fireEvent.click(automatic);
  }
  fireEvent.change(screen.getByRole("textbox", { name: t("videoInput") }), {
    target: { value },
  });
  click(t("msgOpenVideo"));
}
function installPlayer(
  player: VideoPlayer,
  onCreate: (options: PlayerOptions) => void,
) {
  const constructor = vi.fn(function (
    _element: HTMLElement,
    options: PlayerOptions,
  ) {
    onCreate(options);
    return player;
  });
  window.YT = { Player: constructor };
}
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  vi.useRealTimers();
  delete window.YT;
  localStorage.clear();
});
it("never sends invalid input to the player and handles a video whose owner disabled embedding", async () => {
  const player = createPlayer();
  const report = vi.fn((config: PlayerOptions) =>
    config.events.onError({ target: player, data: 101 }),
  );
  installPlayer(player, report);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(<Workshop />);
  openLink("example.org/video");
  expect(screen.getByRole("alert").textContent).toBe(t("videoInvalid"));
  expect(report).not.toHaveBeenCalled();
  openLink("youtu.be/" + id);
  expect((await screen.findByRole("alert")).textContent).toEqual(
    t("videoBlocked"),
  );
  expect(requestChords).not.toHaveBeenCalled();
  fireEvent.click(screen.getByText(t("msgOtherSources")));
  expect(
    screen.getByRole("button", { name: t("msgAnalyzeFile") }),
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: t("msgListenMic") })).toBeTruthy();

  click(t("swap"));
  expect(player.destroy).toHaveBeenCalled();
  expect(screen.getByRole("textbox")).toBeTruthy();
});
it("uses the video time, loops a marked bar and saves only learner-entered notes in the video’s own project", async () => {
  const player = createPlayer();
  const loaded = vi.fn((config: PlayerOptions) =>
    config.events.onReady({ target: player }),
  );
  installPlayer(player, loaded);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(<Workshop />);
  openLink("youtu.be/" + id + "?t=8");
  await screen.findByRole("button", { name: t("playBar") });
  expect(loaded.mock.calls[0][0].videoId).toBe(id);
  expect(loaded.mock.calls[0][0].playerVars.start).toBe(8);
  expect(screen.queryByText(t("makeDraft"))).toBeNull();
  expect(
    (screen.getByRole("spinbutton", { name: t("start") }) as HTMLInputElement)
      .value,
  ).toBe("8.00");
  fireEvent.change(screen.getByRole("combobox", { name: t("speed") }), {
    target: { value: "0.5" },
  });
  expect(player.setPlaybackRate).toHaveBeenCalledWith(0.5);
  vi.useFakeTimers();
  click(t("loop"));
  click(t("playBar"));
  expect(player.seekTo).toHaveBeenCalledWith(8, true);
  expect(player.playVideo).toHaveBeenCalled();
  player.seekTo(11.1, true);
  act(() => {
    vi.advanceTimersByTime(80);
  });
  expect(player.getCurrentTime()).toBe(8);
  click("4 " + t("steps")[3]);
  click(/String 1, fret 5,/);
  expect(screen.queryByText(t("reveal"))).toBeNull();
  const saved = JSON.parse(
    localStorage.getItem("earwood.youtube." + id) ?? "null",
  );
  expect(saved.bars[0].melody[0]).toBe("15");
  expect(saved.bars[0].changes.every((value: unknown) => value === null)).toBe(
    true,
  );
  click(t("swap"));
  expect(player.destroy).toHaveBeenCalledOnce();
});
it("ignores a stale video timestamp during a backward seek", () => {
  const player = createPlayer();
  player.seekTo(20, true);
  const media = videoMedia(player);
  player.seekTo.mockImplementationOnce(() => {});
  media.currentTime = 4;
  expect(media.currentTime).toBe(4);
  player.seekTo(4.02, true);
  expect(media.currentTime).toBe(4.02);
});
it("offers offline analysis from the workshop before importing any link or granting access", () => {
  render(<Workshop />);
  click(t("msgFindChords"));
  expect(
    screen.getByRole("button", { name: t("msgAnalyzeFile") }),
  ).toBeTruthy();
  expect(screen.getByRole("button", { name: t("msgListenMic") })).toBeTruthy();
  expect(screen.queryByText(t("msgAnalyzeHelp"))).toBeNull();
  expect(screen.queryByRole("progressbar")).toBeNull();
});
function pasteLink(text: string) {
  fireEvent.paste(screen.getByRole("textbox", { name: t("videoInput") }), {
    clipboardData: { getData: () => text },
  });
}
const success = (data: unknown) => ({
  data,
  status: 200 as const,
  headers: new Headers(),
});
it("starts a whole-song chart on paste, without playing a blocked video, then reuses it on the next visit", async () => {
  const player = createPlayer();
  installPlayer(player, (config) =>
    config.events.onError({ target: player, data: 150 }),
  );
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
  vi.stubGlobal(
    "URL",
    class extends URL {
      static createObjectURL = vi.fn(() => "blob:guitar");
      static revokeObjectURL = vi.fn();
    },
  );
  vi.mocked(requestChords).mockResolvedValueOnce(
    success({ job_id: "test_job", status: "processing" }),
  );
  vi.mocked(getChordProgress).mockResolvedValueOnce(
    success({ status: "complete", progress_percentage: 100 }),
  );
  vi.mocked(getChordResult).mockResolvedValueOnce(
    success({
      duration: 9,
      tempo: 80,
      key: "G",
      segments: [
        { start: 0, end: 3, label: "G" },
        { start: 3, end: 6, label: "Em" },
        { start: 6, end: 9, label: "D7" },
      ],
    }),
  );
  render(<Workshop />);
  vi.useFakeTimers();
  pasteLink("https://youtu.be/" + id + "?t=4&si=discard");
  expect(
    screen.getByRole("progressbar", { name: t("msgChordLookup") }),
  ).toBeTruthy();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(4_100);
  });
  vi.useRealTimers();
  expect(requestChords).toHaveBeenCalledExactlyOnceWith(
    { url: "https://www.youtube.com/watch?v=" + id },
    expect.anything(),
  );
  expect(getChordResult).toHaveBeenCalledOnce();
  expect(player.playVideo).not.toHaveBeenCalled();
  expect(
    screen
      .getByRole("button", { name: "Bar 2 · Em" })
      .getAttribute("aria-pressed"),
  ).toBe("true");
  expect(screen.getByRole("button", { name: "Bar 1 · G" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Bar 3 · D7" })).toBeTruthy();
  click(instrumentText("msgBarreShape") + " 7");
  expect(vi.mocked(play).mock.lastCall?.[0]).toEqual([[52, 59, 64, 67, 71]]);
  expect(URL.createObjectURL).toHaveBeenCalledOnce();
  const playGuide = vi
    .spyOn(HTMLMediaElement.prototype, "play")
    .mockResolvedValue();
  click(t("msgGuideTrack"));
  expect(playGuide).toHaveBeenCalledOnce();
  expect(URL.createObjectURL).toHaveBeenCalledTimes(2);
  expect(player.playVideo).not.toHaveBeenCalled();
  click(t("swap"));
  pasteLink("youtu.be/" + id);
  await screen.findByRole("region", { name: t("msgChart") });
  expect(requestChords).toHaveBeenCalledOnce();
  expect(localStorage.getItem("earwood.youtube.chords.v1." + id)).not.toContain(
    "test_job",
  );
});

it("cancels a pending link lookup without requesting any microphone access", async () => {
  const player = createPlayer();
  installPlayer(player, (config) =>
    config.events.onError({ target: player, data: 101 }),
  );
  vi.mocked(requestChords).mockResolvedValueOnce(
    success({ job_id: "cancel_job", status: "processing" }),
  );
  const mic = vi.fn();
  vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: mic } });
  render(<Workshop />);
  vi.useFakeTimers();
  pasteLink("youtu.be/" + id);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(10);
  });
  click(t("msgStopWaiting"));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(6_000);
  });
  expect(mic).not.toHaveBeenCalled();
  expect(getChordProgress).not.toHaveBeenCalled();
  expect(screen.getByRole("button", { name: t("msgOnline") })).toBeTruthy();
});

it("offers a retry when a URL is unavailable and never posts a malformed paste", async () => {
  const player = createPlayer();
  installPlayer(player, (config) =>
    config.events.onError({ target: player, data: 101 }),
  );
  vi.mocked(requestChords).mockRejectedValueOnce(new Error("offline"));
  render(<Workshop />);
  pasteLink("https://example.net/watch?v=" + id);
  expect(requestChords).not.toHaveBeenCalled();
  pasteLink("youtu.be/" + id);
  await screen.findByRole("button", { name: t("msgRetryLookup") });
  expect(screen.getByText(t("msgUnavailable"))).toBeTruthy();
  expect(
    screen.getByRole("button", { name: t("msgAnalyzeFile") }),
  ).toBeTruthy();
});
it("respects service retry delays in seconds or as an HTTP date", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-01-01T10:00:00Z"));
  expect(retrySeconds("23")).toBe(23);
  expect(retrySeconds("Thu, 01 Jan 2026 10:00:45 GMT")).toBe(45);
  expect(retrySeconds("unavailable")).toBe(30);
});
it("waits for the requested cooldown before retrying a busy service", async () => {
  const player = createPlayer();
  installPlayer(player, (config) =>
    config.events.onError({ target: player, data: 101 }),
  );
  const busy = success({});
  Object.assign(busy, {
    status: 429,
    headers: new Headers({ "Retry-After": "6" }),
  });
  vi.mocked(requestChords)
    .mockResolvedValueOnce(busy)
    .mockResolvedValueOnce(
      success({ job_id: "resumed", status: "processing" }),
    );
  render(<Workshop />);
  vi.useFakeTimers();
  pasteLink("youtu.be/" + id);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5_900);
  });
  expect(requestChords).toHaveBeenCalledOnce();
  expect(screen.getByText(t("msgCooldown"), { exact: false })).toBeTruthy();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(200);
  });
  expect(requestChords).toHaveBeenCalledTimes(2);
  click(t("msgStopWaiting"));
});
