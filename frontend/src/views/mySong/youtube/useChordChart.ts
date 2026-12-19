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
const pendingResult = 409;
const retryableStatus = new Set([502, 503, 504]);
const maximumRetries = 3;
const millisecondsPerSecond = 1_000;
const defaultCooldownSeconds = 30;
const maximumCooldownSeconds = 90;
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
function waitForPoll(signal: AbortSignal, delay = pollMilliseconds) {
  return new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      signal.removeEventListener("abort", cancel);
      resolve();
    }, delay);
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
export function retrySeconds(header: string | null) {
  if (!header) {
    return defaultCooldownSeconds;
  }
  const delay = /^\d+$/.test(header)
    ? Number(header)
    : (Date.parse(header) - Date.now()) / millisecondsPerSecond;
  return Number.isFinite(delay)
    ? Math.max(1, Math.ceil(delay))
    : defaultCooldownSeconds;
}
async function findChords(
  id: string,
  signal: AbortSignal,
  onProgress: (value: number) => void,
  onCooldown: (value: number) => void,
) {
  function options(): RequestInit {
    return {
      signal: AbortSignal.any([signal, AbortSignal.timeout(requestTimeout)]),
      headers: { "X-GuitarWood": "chords" },
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
    };
  }
  async function requestWithBackoff(
    request: () => ReturnType<typeof requestChords>,
  ) {
    for (let attempt = 0; ; attempt++) {
      signal.throwIfAborted();
      const response = await request();
      const status: number = response.status;
      if (
        attempt >= maximumRetries ||
        (status !== rateLimited && !retryableStatus.has(status))
      ) {
        return response;
      }
      const delay =
        status === rateLimited || response.headers.has("retry-after")
          ? retrySeconds(response.headers.get("retry-after"))
          : ((attempt + 1) * pollMilliseconds) / millisecondsPerSecond;
      if (delay > maximumCooldownSeconds) {
        throw new ImportProblem(
          t("msgQuota") +
            " " +
            t("msgRetryMinutes") +
            " " +
            Math.ceil(delay / 60) +
            " " +
            t("msgMinutes"),
        );
      }
      const resumeAt = Date.now() + delay * millisecondsPerSecond;
      while (Date.now() < resumeAt) {
        const remaining = resumeAt - Date.now();
        onCooldown(Math.ceil(remaining / millisecondsPerSecond));
        await waitForPoll(signal, Math.min(millisecondsPerSecond, remaining));
      }
      onCooldown(0);
    }
  }
  const job = unwrap(
    await requestWithBackoff(() =>
      requestChords({ url: videoPage + id }, options()),
    ),
    true,
  );
  const handle = job.job_id;
  if (typeof handle !== "string" || !/^[A-Za-z0-9_-]{1,160}$/.test(handle)) {
    throw new ImportProblem(t("msgUnavailable"));
  }
  let state = job.status;
  for (;;) {
    signal.throwIfAborted();
    if (state === "complete") {
      const result = await requestWithBackoff(() =>
        getChordResult(handle, options()),
      );
      const status: number = result.status;
      if (status !== pendingResult) {
        return unwrap(result);
      }
      state = "processing";
    }
    if (state === "failed" || state === "error" || state === "cancelled") {
      throw new ImportProblem(t("msgNoChart"));
    }
    await waitForPoll(signal);
    const progress = unwrap(
      await requestWithBackoff(() => getChordProgress(handle, options())),
    );
    state = progress.status;
    if (typeof progress.progress_percentage === "number") {
      onProgress(
        Math.round(Math.min(99, Math.max(0, progress.progress_percentage))),
      );
    }
  }
}

export function useChordChart(id: string, automatic: boolean) {
  const [chart, setChart] = useState(() => readSaved(id));
  const [problem, setProblem] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [progress, setProgress] = useState<number | null>(
    automatic && !chart ? 0 : null,
  );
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
    setCooldown(0);
    setProgress(null);
  }, []);
  const analyze = useCallback(async () => {
    if (ongoing.current) {
      return;
    }
    if (location.protocol === "file:") {
      setProgress(null);
      setProblem(t("msgServer"));
      return;
    }
    const task = new AbortController();
    ongoing.current = task;
    setProblem("");
    setCooldown(0);
    setProgress(0);
    const signal = AbortSignal.any([
      task.signal,
      AbortSignal.timeout(timeoutMilliseconds),
    ]);
    try {
      const data = await findChords(
        id,
        signal,
        (value) => {
          if (!signal.aborted) {
            setProgress(value);
          }
        },
        (value) => {
          if (!signal.aborted) {
            setCooldown(value);
          }
        },
      );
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
  useEffect(() => {
    if (!automatic || chart) {
      return;
    }
    // Defer submission until the route is mounted so repeated effect setup
    // cannot spend a second job on the same paste.
    const timer = window.setTimeout(() => void analyze(), 0);
    return () => window.clearTimeout(timer);
  }, [automatic, chart, analyze]);
  return { chart, analyze, cancel, progress, problem, temporary, cooldown };
}
