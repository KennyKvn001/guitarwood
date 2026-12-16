// Copyright 2026 Earwood
import { useCallback, useEffect, useRef, useState } from "react";
import {
  requestChords,
  getChordProgress,
  getChordResult,
} from "@app/api/chords";
import { getTranslation as t } from "@app/i18n/songText";
import { videoPage } from "@app/views/mySong/youtube/videoLink";
import {
  buildChart,
  isObject,
  maximumDuration,
} from "@app/views/mySong/youtube/chordChart";

const pollMilliseconds = 4_000;
const timeoutMilliseconds = 6 * 60_000;
const requestTimeout = 40_000;
const rateLimited = 429;
const missingEndpoint = 404;
const storagePrefix = "earwood.youtube.chords.v1.";
class ImportProblem extends Error {}

function readSaved(id: string) {
  try {
    const raw = localStorage.getItem(storagePrefix + id);
    return raw ? buildChart(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}
function waitForPoll(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, pollMilliseconds);
    function cancel() {
      window.clearTimeout(timer);
      reject(signal.reason);
    }
    signal.addEventListener("abort", cancel, { once: true });
    if (signal.aborted) {
      cancel();
    }
  });
}
function unwrap(
  response: Awaited<ReturnType<typeof requestChords>>,
  submitting = false,
) {
  const status: number = response.status;
  if (status === rateLimited) {
    throw new ImportProblem(t("msgQuota"));
  }
  if (submitting && (status === missingEndpoint || status === 501)) {
    throw new ImportProblem(t("msgServer"));
  }
  if (status !== 200 || !isObject(response.data)) {
    throw new ImportProblem(t("msgUnavailable"));
  }
  return response.data;
}
async function findChords(
  id: string,
  signal: AbortSignal,
  onProgress: (value: number) => void,
) {
  function options(): RequestInit {
    return {
      signal: AbortSignal.any([signal, AbortSignal.timeout(requestTimeout)]),
      headers: { "X-Earwood": "chords" },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    };
  }
  const job = unwrap(
    await requestChords({ url: videoPage + id }, options()),
    true,
  );
  const handle = job.job_id;
  if (typeof handle !== "string" || !/^[A-Za-z0-9_-]{1,160}$/.test(handle)) {
    throw new ImportProblem(t("msgUnavailable"));
  }
  let state = job.status;
  while (state !== "complete") {
    if (state === "failed" || state === "error" || state === "cancelled") {
      throw new ImportProblem(t("msgNoChart"));
    }
    await waitForPoll(signal);
    const progress = unwrap(await getChordProgress(handle, options()));
    state = progress.status;
    if (typeof progress.progress_percentage === "number") {
      onProgress(
        Math.round(Math.min(99, Math.max(0, progress.progress_percentage))),
      );
    }
  }
  return unwrap(await getChordResult(handle, options()));
}

export function useChordChart(id: string) {
  const [chart, setChart] = useState(() => readSaved(id));
  const [problem, setProblem] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const [temporary, setTemporary] = useState(false);
  const ongoing = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      ongoing.current?.abort();
    },
    [],
  );
  const cancel = useCallback(() => {
    ongoing.current?.abort();
    ongoing.current = null;
    setProgress(null);
  }, []);
  const analyze = useCallback(async () => {
    if (ongoing.current) {
      return;
    }
    if (location.protocol === "file:") {
      setProblem(t("msgServer"));
      return;
    }
    const task = new AbortController();
    ongoing.current = task;
    setProblem("");
    setProgress(0);
    const signal = AbortSignal.any([
      task.signal,
      AbortSignal.timeout(timeoutMilliseconds),
    ]);
    try {
      const data = await findChords(id, signal, (value) => {
        if (!signal.aborted) {
          setProgress(value);
        }
      });
      signal.throwIfAborted();
      if (
        typeof data.duration === "number" &&
        data.duration > maximumDuration
      ) {
        throw new ImportProblem(t("msgTooLong"));
      }
      const result = buildChart(data);
      if (!result) {
        throw new ImportProblem(t("msgNoChart"));
      }
      setChart(result);
      try {
        const {
          duration,
          key,
          tempo,
          segments,
          time_signature,
          measure_lattice,
        } = data;
        localStorage.setItem(
          storagePrefix + id,
          JSON.stringify({
            duration,
            key,
            tempo,
            segments,
            time_signature,
            measure_lattice,
          }),
        );
      } catch {
        setTemporary(true);
      }
    } catch (error) {
      if (!task.signal.aborted) {
        setProblem(
          error instanceof ImportProblem
            ? error.message
            : signal.aborted
              ? t("msgTimedOut")
              : t("msgUnavailable"),
        );
      }
    } finally {
      if (ongoing.current === task && !task.signal.aborted) {
        ongoing.current = null;
        setProgress(null);
      }
    }
  }, [id]);
  return { chart, analyze, cancel, progress, problem, temporary };
}
