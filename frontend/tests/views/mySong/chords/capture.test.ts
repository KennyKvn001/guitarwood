// Copyright 2026 Earwood
import { afterEach, expect, it, vi } from "vitest";
import { startListening } from "@app/views/mySong/chords/capture";
import { getTranslation as t } from "@app/i18n/songText";

function setup(withAudio = true) {
  const microphone = Object.assign(new EventTarget(), { stop: vi.fn() });
  const video = Object.assign(new EventTarget(), {
    enabled: true,
    stop: vi.fn(),
  });
  const audio = withAudio ? [microphone] : [];
  const stream = {
    getAudioTracks: () => audio,
    getVideoTracks: () => [video],
    getTracks: () => [...audio, video],
  };
  const getDisplayMedia = vi.fn(async () => stream);
  const getUserMedia = vi.fn(async () => stream);
  vi.stubGlobal("navigator", {
    mediaDevices: { getDisplayMedia, getUserMedia },
  });
  const recorded = vi.fn();
  vi.stubGlobal(
    "MediaStream",
    class {
      constructor(tracks: unknown[]) {
        recorded(tracks);
      }
    },
  );
  vi.stubGlobal(
    "MediaRecorder",
    class {
      mimeType = "audio/webm";
      state = "inactive";
      ondataavailable?: (event: { data: Blob }) => void;
      onstop?: () => void;
      start() {
        this.state = "recording";
      }
      stop() {
        this.state = "inactive";
        this.ondataavailable?.({ data: new Blob(["audio"]) });
        this.onstop?.();
      }
    },
  );
  return { microphone, video, recorded, getDisplayMedia, getUserMedia };
}
afterEach(() => vi.unstubAllGlobals());

it("listens to only the audio track and releases both tracks when the tab closes", async () => {
  const { microphone, video, recorded, getDisplayMedia, getUserMedia } =
    setup();
  const session = await startListening("tab", new AbortController().signal);
  expect(getDisplayMedia).toHaveBeenCalledOnce();
  expect(getUserMedia).not.toHaveBeenCalled();
  expect(video.enabled).toBe(false);
  expect(recorded).toHaveBeenCalledWith([microphone]);
  video.dispatchEvent(new Event("ended"));
  const result = await session.captured;
  expect(result.size).toBe(5);
  expect(result.type).toBe("audio/webm");
  expect(video.stop).toHaveBeenCalled();
  expect(microphone.stop).toHaveBeenCalled();
});

it("releases a video-only share and explains how to enable tab audio", async () => {
  const { video, recorded } = setup(false);
  await expect(
    startListening("tab", new AbortController().signal),
  ).rejects.toThrow(t("msgMissingAudio"));
  expect(recorded).not.toHaveBeenCalled();
  expect(video.stop).toHaveBeenCalled();
});

it("discards microphone audio when the learner cancels", async () => {
  const { microphone, getUserMedia, getDisplayMedia } = setup();
  const controller = new AbortController();
  const session = await startListening("mic", controller.signal);
  controller.abort();
  await expect(session.captured).rejects.toBe(controller.signal.reason);
  expect(getUserMedia).toHaveBeenCalledOnce();
  expect(getDisplayMedia).not.toHaveBeenCalled();
  expect(microphone.stop).toHaveBeenCalled();
});

it("releases a microphone permission that resolves after the lesson has closed", async () => {
  const { microphone, recorded } = setup();
  const controller = new AbortController();
  const opening = startListening("mic", controller.signal);
  controller.abort();
  await expect(opening).rejects.toBe(controller.signal.reason);
  expect(microphone.stop).toHaveBeenCalled();
  expect(recorded).not.toHaveBeenCalled();
});
