// Copyright 2026 Earwood
import { useState, useRef, useEffect, useCallback } from "react";
import { stop } from "@app/common/audio/audio";
import { getTranslation as t } from "@app/i18n/songText";
import type { Recording } from "@app/views/mySong/useRecording";
import {
  LocalProblem,
  analyzeLocal,
} from "@app/views/mySong/chords/localChords";
import {
  startListening,
  type InputSource,
} from "@app/views/mySong/chords/capture";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";

type Activity = "idle" | "permission" | "listening" | "analyzing";
export interface LocalOptions {
  source?: Recording;
  reference?: VideoLink;
  onResult: (track: Recording) => void;
}
export function useLocalAnalysis({
  source,
  reference,
  onResult,
}: Readonly<LocalOptions>) {
  const [activity, setActivity] = useState<Activity>("idle");
  const [progress, setProgress] = useState(0);
  const [problem, setProblem] = useState("");
  const gate = useRef<AbortController | null>(null);
  const finish = useRef<() => void>(() => {});
  useEffect(
    () => () => {
      gate.current?.abort();
    },
    [],
  );
  const cancel = useCallback(() => {
    gate.current?.abort();
    gate.current = null;
    setActivity("idle");
  }, []);
  const start = useCallback(
    async (input: File | InputSource) => {
      if (gate.current) {
        return;
      }
      const task = new AbortController();
      const { signal } = task;
      gate.current = task;
      setProgress(0);
      setProblem("");
      stop();
      try {
        let audio: Blob;
        if (input instanceof File) {
          audio = input;
        } else {
          setActivity("permission");
          const capture = await startListening(input, signal);
          finish.current = capture.finish;
          setActivity("listening");
          audio = await capture.captured;
        }
        signal.throwIfAborted();
        setActivity("analyzing");
        const result = await analyzeLocal(
          audio,
          signal,
          setProgress,
          reference,
          source,
        );
        if (!signal.aborted) {
          onResult(result);
        }
      } catch (error) {
        if (!signal.aborted) {
          setProblem(
            error instanceof LocalProblem ? error.message : t("msgModelIssue"),
          );
        }
      } finally {
        if (gate.current === task && !signal.aborted) {
          gate.current = null;
          finish.current = () => {};
          setActivity("idle");
        }
      }
    },
    [onResult, reference, source],
  );
  return { progress, activity, start, cancel, problem, finish };
}
