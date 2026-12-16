// Copyright 2026 Earwood
import { useCallback, useState, useRef, useEffect } from "react";
import { playbackActive } from "@app/common/audio/audio";
import { createPluckReader, readingLevel } from "@app/views/mySong/practice";

type MicState =
  "off" | "waiting" | "listening" | "blocked" | "missing" | "paused";
interface PracticeMicOptions {
  onPluck: (heard: number[]) => void;
  paused: boolean;
  group: boolean;
  complete: boolean;
}
const pollInterval = 42;
export function usePracticeMic(options: Readonly<PracticeMicOptions>) {
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<MicState>("off");
  const [level, setLevel] = useState(0);
  const current = useRef(options);
  useEffect(() => {
    current.current = options;
  }, [options]);
  const handleToggle = useCallback(() => {
    setEnabled((enabled) => !enabled);
    setState("off");
  }, []);
  const running = enabled && !options.complete;
  useEffect(() => {
    if (!running) {
      return;
    }
    let timer = 0;
    let closed = false;
    let stream: MediaStream | undefined;
    let context: AudioContext | undefined;
    const release = () => {
      window.clearInterval(timer);
      stream?.getTracks().forEach((track) => track.stop());
      if (context && context.state !== "closed") {
        void context.close();
        context = undefined;
      }
    };
    function fail(state: MicState) {
      if (closed) {
        return;
      }
      release();
      setEnabled(false);
      setState(state);
    }
    async function open() {
      setState("waiting");
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          fail("missing");
          return;
        }
        const input = new AudioContext();
        context = input;
        void input.resume();
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
        if (closed) {
          release();
          return;
        }
        const analyser = input.createAnalyser();
        analyser.fftSize = input.sampleRate > 48000 ? 32768 : 16384;
        const samples = new Float32Array(analyser.fftSize);
        const reader = createPluckReader();
        input.createMediaStreamSource(stream).connect(analyser);
        stream.getAudioTracks().forEach((track) => {
          track.onended = () => fail("missing");
        });
        setState("listening");
        timer = window.setInterval(() => {
          const { paused, onPluck, group, complete } = current.current;
          if (paused || playbackActive() || complete) {
            setState("paused");
            setLevel(0);
            reader.reset();
            return;
          }
          setState("listening");
          analyser.getFloatTimeDomainData(samples);
          const volume = readingLevel(samples);
          setLevel(Math.min(1, volume * 10));
          const notes = reader.read(samples, input.sampleRate, group, volume);
          if (notes) {
            onPluck(notes);
          }
        }, pollInterval);
      } catch (error) {
        fail(
          error instanceof Error && error.name === "NotAllowedError"
            ? "blocked"
            : "missing",
        );
      }
    }
    void open();
    return () => {
      closed = true;
      release();
    };
  }, [running]);
  useEffect(() => {
    if (options.complete) {
      setEnabled(false);
      setState("off");
    }
  }, [options.complete]);
  return { enabled: running, state, level: running ? level : 0, handleToggle };
}
