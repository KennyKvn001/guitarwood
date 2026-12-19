// Copyright 2026 Earwood
import { getTranslation as t } from "@app/i18n/songText";
import {
  analysisRate,
  analyzeRecording,
  type AudioStudy,
} from "@app/views/mySong/songAnalysis";
import { sectionKey } from "@app/views/mySong/chords/sectionKey";
import { label } from "@app/views/mySong/songDraft";
import { guitarReference } from "@app/views/mySong/youtube/chartRecording";
import {
  buildChart,
  isObject,
  maximumDuration,
} from "@app/views/mySong/youtube/chordChart";
import type { Recording } from "@app/views/mySong/useRecording";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";

const modelRate = 22_050;
const minimumSeconds = 1;
const minimumSignal = 0.0007;
const silenceThreshold = 0.004;
const startTolerance = 0.12;
const timeout = 5 * 60_000;
const chartCache = "earwood.local.last.";
export class LocalProblem extends Error {}

function runModel(
  samples: Float32Array,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
) {
  if (location.protocol === "file:") {
    throw new LocalProblem(t("msgServer"));
  }
  const worker = new Worker("/chord-model/analyze.mjs", { type: "module" });
  return new Promise<unknown[]>((resolve, reject) => {
    function release() {
      worker.terminate();
      window.clearTimeout(timer);
      signal.removeEventListener("abort", cancel);
    }
    function cancel() {
      release();
      reject(signal.reason);
    }
    function fail() {
      release();
      reject(new LocalProblem(t("msgModelIssue")));
    }
    const timer = window.setTimeout(fail, timeout);
    signal.addEventListener("abort", cancel, { once: true });
    worker.onerror = fail;
    worker.onmessageerror = fail;
    worker.onmessage = ({ data }: MessageEvent<unknown>) => {
      if (!isObject(data)) {
        fail();
        return;
      }
      if (typeof data.progress === "number") {
        onProgress(data.progress);
        return;
      }
      if (!Array.isArray(data.segments)) {
        fail();
        return;
      }
      release();
      resolve(data.segments);
    };
    if (signal.aborted) {
      cancel();
      return;
    }
    worker.postMessage(samples, [samples.buffer]);
  });
}

function downmix(buffer: AudioBuffer) {
  const samples = new Float32Array(buffer.length);
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const source = buffer.getChannelData(channel);
    for (let index = 0; index < samples.length; index++) {
      samples[index] += source[index] / buffer.numberOfChannels;
    }
  }
  let energy = 0;
  let peak = 0;
  for (const value of samples) {
    energy += value * value;
    peak = Math.max(peak, Math.abs(value));
  }
  if (
    peak < silenceThreshold ||
    Math.sqrt(energy / samples.length) < minimumSignal
  ) {
    throw new LocalProblem(t("msgSilence"));
  }
  return samples;
}

async function studyAudio(buffer: AudioBuffer) {
  const offline = new OfflineAudioContext(
    1,
    Math.ceil(buffer.duration * analysisRate),
    analysisRate,
  );
  const player = offline.createBufferSource();
  player.buffer = buffer;
  player.connect(offline.destination);
  player.start();
  return analyzeRecording(await offline.startRendering());
}

function stamp(study: AudioStudy) {
  return study.waveform.reduce(
    (hash, level) => (Math.imul(hash, 31) + Math.round(level * 100)) | 0,
    Math.round(study.duration * 1000),
  );
}

// The detector names intervals, not beats. Prefer a tempo close to the
// measured pulse that places the most chord changes on whole beats.
export function refineTempo(tempo: number, starts: number[]) {
  if (starts.length < 3) {
    return tempo;
  }
  const range = Math.round(tempo * 0.09);
  let best = tempo;
  let maximum = -Infinity;
  for (let candidate = tempo - range; candidate <= tempo + range; candidate++) {
    const score =
      starts.slice(1).reduce((total, time, index) => {
        const beats = ((time - starts[index]) * candidate) / 60;
        return total + Math.cos(2 * Math.PI * beats);
      }, 0) /
        (starts.length - 1) -
      Math.abs(candidate - tempo) / tempo;
    if (score > maximum) {
      best = candidate;
      maximum = score;
    }
  }
  return best;
}

function prepareChart(segments: unknown[], study: AudioStudy) {
  const changes = segments.flatMap((point) => {
    if (
      !isObject(point) ||
      typeof point.start !== "number" ||
      typeof point.label !== "string"
    ) {
      return [];
    }
    return [
      {
        start: point.start < startTolerance ? 0 : point.start,
        end: point.end,
        label: point.label,
      },
    ];
  });
  return {
    segments: changes,
    tempo: refineTempo(
      study.tempo,
      changes.map((change) => change.start),
    ),
    duration: study.duration,
    key: study.keys[0] ? label(study.keys[0]) : null,
  };
}

function localGuideKey(link?: VideoLink) {
  return chartCache + (link?.id ?? "capture");
}
export function readLocalGuide(link?: VideoLink) {
  try {
    const data: unknown = JSON.parse(
      localStorage.getItem(localGuideKey(link)) ?? "null",
    );
    if (!isObject(data) || typeof data.stamp !== "number") {
      return;
    }
    const chart = buildChart(data);
    if (!chart) {
      return;
    }
    const fingerprint = data.stamp;
    // Defer rendering the local guitar track until the learner opens the chart.
    return (): Recording => ({
      file: guitarReference(chart),
      chart,
      reference: link
        ? {
            id: link.id,
            start: typeof data.offset === "number" ? data.offset : 0,
          }
        : undefined,
      local: true,
      study: {
        duration: chart.duration,
        tempo: chart.tempo,
        samples: new Float32Array(),
        waveform: [],
        keys: chart.key ? [chart.key] : [],
      },
      storageKey: "earwood.local." + fingerprint,
    });
  } catch {
    return;
  }
}

export async function analyzeLocal(
  audio: Blob,
  signal: AbortSignal,
  onProgress: (percent: number) => void,
  reference?: VideoLink,
  source?: Recording,
): Promise<Recording> {
  const bytes = await audio.arrayBuffer();
  signal.throwIfAborted();
  const context = new OfflineAudioContext(1, 1, modelRate);
  const buffer = await context.decodeAudioData(bytes).catch(() => {
    throw new LocalProblem(t("failure"));
  });
  if (buffer.duration > maximumDuration) {
    throw new LocalProblem(t("msgTooLong"));
  }
  if (buffer.duration < minimumSeconds) {
    throw new LocalProblem(t("msgShort"));
  }
  signal.throwIfAborted();
  const samples = downmix(buffer);
  const study = source?.study ?? (await studyAudio(buffer));
  signal.throwIfAborted();
  const segments = await runModel(samples, signal, onProgress);
  signal.throwIfAborted();
  const data = prepareChart(segments, study);
  const chart = buildChart(data);
  if (!chart) {
    throw new LocalProblem(t("msgNoLocalChords"));
  }
  const opening = sectionKey(chart.bars, 0)?.key;
  if (opening) {
    chart.key = opening;
    data.key = label(opening);
  }
  const fingerprint = stamp(study);
  if (reference || !(audio instanceof File)) {
    try {
      localStorage.setItem(
        localGuideKey(reference),
        JSON.stringify({
          ...data,
          offset: reference?.start,
          stamp: fingerprint,
        }),
      );
    } catch {
      /* The live lesson still works without persistent storage. */
    }
  }
  const file = audio instanceof File ? audio : guitarReference(chart);
  // Mic and shared-tab samples are discarded. Only the user's chosen file
  // remains available as a recording for melody and fingerstyle hints.
  return {
    file,
    reference,
    chart,
    isDemo: source?.isDemo,
    local: true,
    storageKey: "earwood.local." + fingerprint,
    study:
      audio instanceof File
        ? study
        : { ...study, samples: new Float32Array(), waveform: [] },
  };
}
