// Copyright 2026 Earwood
import { useEffect, useState, useRef, useCallback } from "react";
import {
  analyzeRecording,
  analysisRate,
  type AudioStudy,
} from "@app/views/mySong/songAnalysis";
import { indexAt, type ChordChart } from "@app/views/mySong/youtube/chordChart";
import type { VideoTrack } from "@app/views/mySong/youtube/player";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";
import {
  blankPhrase,
  minimumBar,
  extendBars,
  initialProject,
  type Project,
} from "@app/views/mySong/songDraft";

export interface Recording {
  file: File | VideoTrack;
  study: AudioStudy;
  isDemo?: boolean;
  local?: boolean;
  reference?: VideoLink;
  chart?: ChordChart;
  storageKey: string;
}
function readProject(
  key: string,
  study: AudioStudy,
  start?: number,
  chart?: ChordChart,
) {
  try {
    const draft = JSON.parse(
      localStorage.getItem(key) ?? "null",
    ) as Project | null;
    if (
      draft &&
      draft.bars[draft.selected] &&
      draft.bars.every(
        (bar) =>
          bar.end <= study.duration + 0.01 &&
          bar.end > bar.start &&
          bar.melody.length >= 6,
      )
    ) {
      const last = draft.bars.at(-1);
      if (last && !draft.mapped) {
        draft.bars = [
          ...draft.bars.slice(0, -1),
          ...extendBars(last, study.duration),
        ];
      }
      return { ...draft, mapped: true };
    }
  } catch {
    /* Local storage can be disabled for file URLs. */
  }
  if (chart) {
    return {
      mapped: true,
      key: chart.key,
      step: 2,
      selected:
        start && start < study.duration
          ? indexAt(chart.bars, start)
          : Math.max(
              0,
              chart.bars.findIndex((bar) => bar.changes.some(Boolean)),
            ),
      bars: chart.bars,
    };
  }
  if (start !== undefined) {
    const offset = start + minimumBar <= study.duration ? start : 0;
    return {
      mapped: true,
      key: null,
      selected: 0,
      step: 0,
      bars: [
        blankPhrase(
          offset,
          Math.min(study.duration, offset + 240 / study.tempo),
        ),
      ],
    };
  }
  return initialProject(study.duration, study.tempo);
}
export function useRecording() {
  const [video, setVideo] = useState<VideoLink>();
  const [recording, setRecording] = useState<Recording>();
  const [loading, setLoading] = useState(false),
    [failed, setFailed] = useState(false);
  const run = useRef(0);
  useEffect(
    () => () => {
      run.current++;
    },
    [],
  );
  const load = useCallback(async (file: File, isDemo = false) => {
    const id = ++run.current;
    setLoading(true);
    setFailed(false);
    try {
      const data = await file.arrayBuffer();
      const decoder = new OfflineAudioContext(1, 1, analysisRate);
      const buffer = await decoder.decodeAudioData(data);
      if (id !== run.current) {
        return;
      }
      if (buffer.duration < 0.25) {
        setFailed(true);
        return;
      }
      const study = analyzeRecording(buffer);
      const stamp = study.waveform.reduce(
        (hash, value) => (Math.imul(hash, 31) + Math.round(value * 100)) | 0,
        0,
      );
      const storageKey = "earwood.upload." + file.size + "." + stamp;
      setVideo(undefined);
      setRecording({
        file,
        study,
        storageKey,
        isDemo,
      });
    } catch {
      if (run.current === id) {
        setFailed(true);
      }
    } finally {
      if (run.current === id) {
        setLoading(false);
      }
    }
  }, []);
  const importVideo = useCallback((link: VideoLink) => {
    run.current++;
    setLoading(false);
    setFailed(false);
    setRecording(undefined);
    setVideo(link);
  }, []);
  const acceptLocal = useCallback((track: Recording) => {
    run.current++;
    setFailed(false);
    setLoading(false);
    setVideo(undefined);
    setRecording(track);
  }, []);
  return { recording, loading, failed, load, video, importVideo, acceptLocal };
}
export function useProject(recording: Recording) {
  const [project, setProject] = useState(() =>
    readProject(
      recording.storageKey,
      recording.study,
      recording.local
        ? 0
        : (recording.reference?.start ??
            ("link" in recording.file ? recording.file.link.start : undefined)),
      recording.chart,
    ),
  );
  const [temporary, setTemporary] = useState(false);
  useEffect(() => {
    try {
      localStorage.setItem(recording.storageKey, JSON.stringify(project));
    } catch {
      setTemporary(true);
    }
  }, [project, recording.storageKey]);
  return { project, setProject, temporary };
}
