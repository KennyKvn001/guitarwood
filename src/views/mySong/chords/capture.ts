// Copyright 2026 Earwood
import { getTranslation as t } from "@app/i18n/songText";
import { LocalProblem } from "@app/views/mySong/chords/localChords";
import { maximumDuration } from "@app/views/mySong/youtube/chordChart";

export type InputSource = "mic" | "tab";
const milliseconds = 1_000;
const timeLimit = (maximumDuration - 1) * milliseconds;
export async function startListening(source: InputSource, signal: AbortSignal) {
  const devices = navigator.mediaDevices;
  if (
    !devices ||
    typeof MediaRecorder === "undefined" ||
    (source === "tab" ? !devices.getDisplayMedia : !devices.getUserMedia)
  ) {
    throw new LocalProblem(
      t(source === "tab" ? "msgTabUnsupported" : "msgMicUnavailable"),
    );
  }
  const input = await (
    source === "tab"
      ? devices.getDisplayMedia({ video: true, audio: true })
      : devices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        })
  ).catch(() => {
    throw new LocalProblem(
      t(source === "tab" ? "msgShareFailed" : "msgRecordBlocked"),
    );
  });
  function release() {
    for (const track of input.getTracks()) {
      track.stop();
    }
  }
  try {
    signal.throwIfAborted();
    const audio = input.getAudioTracks();
    if (!audio.length) {
      throw new LocalProblem(t("msgMissingAudio"));
    }
    // getDisplayMedia needs the browser picker. Never pass pixels to the recorder.
    for (const track of input.getVideoTracks()) {
      track.enabled = false;
    }
    const recorder = new MediaRecorder(new MediaStream(audio));
    const pieces: Blob[] = [];
    function finish() {
      if (recorder.state !== "inactive") {
        recorder.stop();
      }
      release();
    }
    function cancel() {
      pieces.length = 0;
      finish();
    }
    recorder.ondataavailable = (event) => {
      if (!signal.aborted && event.data.size) {
        pieces.push(event.data);
      }
    };
    recorder.start(milliseconds);
    const timer = window.setTimeout(finish, timeLimit);
    signal.addEventListener("abort", cancel, { once: true });
    for (const track of input.getTracks()) {
      track.addEventListener("ended", finish, { once: true });
    }
    const captured = new Promise<Blob>((resolve, reject) => {
      recorder.onerror = () =>
        reject(new LocalProblem(t("msgRecordingFailed")));
      recorder.onstop = () => {
        if (signal.aborted) {
          reject(signal.reason);
          return;
        }
        resolve(new Blob(pieces, { type: recorder.mimeType }));
      };
    }).finally(() => {
      window.clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
      release();
    });
    return { finish, captured };
  } catch (error) {
    release();
    throw error;
  }
}
