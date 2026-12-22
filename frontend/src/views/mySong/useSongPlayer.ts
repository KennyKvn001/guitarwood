// Copyright 2026 Earwood
import { useCallback, useEffect, useRef, useState, useMemo } from "react";
import {
  videoMedia,
  videoStates,
  type VideoTrack,
} from "@app/views/mySong/youtube/player";
import { audioTime, stop } from "@app/common/audio/audio";
import { timeAt, type Phrase, type Row } from "@app/views/mySong/songDraft";
import { scheduleBar } from "@app/views/songTeacher/useScorePlayback";
export type Playback = "compare" | "song" | "bar" | "slice" | "guitar" | "all";
interface Run {
  mode: Playback;
  begin: number;
  end: number;
  selected: number;
}
interface Options {
  file: File | VideoTrack;
  renderGuide?: () => File;
  duration: number;
  bars: Phrase[];
  rows: Row[];
  selected: number;
}
export function useSongPlayer({
  file,
  renderGuide,
  duration,
  bars,
  rows,
  selected,
}: Readonly<Options>) {
  const video = "player" in file ? file.player : undefined;
  const media = useMemo(() => (video ? videoMedia(video) : undefined), [video]);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const [run, setRun] = useState<Run>();
  const [speed, setSpeed] = useState(1);
  const [loop, setLoop] = useState(false);
  const [error, setError] = useState(false);
  const [time, setTime] = useState(bars[selected].start);
  const [frame, setFrame] = useState({ column: 0, bar: 0 });
  const scheduled = useRef(0);
  const request = useRef(0);
  useEffect(() => {
    const element = audio.current;
    if (!element || "player" in file) {
      return;
    }
    if (!renderGuide) {
      element.src = URL.createObjectURL(file);
      element.preload = "auto";
    }
    return () => {
      element.pause();
      if (element.src) {
        URL.revokeObjectURL(element.src);
      }
      element.removeAttribute("src");
    };
  }, [file, renderGuide]);
  const pause = useCallback(() => {
    request.current++;
    (media ?? audio.current)?.pause();
    setVideoPlaying(false);
    stop();
    setRun(undefined);
  }, [media]);
  useEffect(() => {
    if (!video) {
      return;
    }
    // Keep the lesson in step with seeks and pauses made in YouTube’s own controls.
    let wasPlaying = false;
    const poll = window.setInterval(() => {
      const state = video.getPlayerState();
      const running =
        state === videoStates.playing || state === videoStates.buffering;
      if (!run) {
        setVideoPlaying(running);
        if (running || wasPlaying || state === videoStates.paused) {
          setTime(video.getCurrentTime());
        }
        if (state === videoStates.playing) {
          setSpeed(video.getPlaybackRate());
        }
      } else if (run.mode === "guitar" || run.mode === "all") {
        if (state === videoStates.playing) {
          video.pauseVideo();
        }
      } else if (wasPlaying && state === videoStates.paused) {
        setTime(video.getCurrentTime());
        setRun(undefined);
        setVideoPlaying(false);
      }
      wasPlaying = running;
    }, 120);
    return () => window.clearInterval(poll);
  }, [run, video]);
  const start = useCallback(
    (mode: Playback, column = 0, width = 1) => {
      const element = media ?? audio.current;
      if (!element) {
        return;
      }
      pause();
      setError(false);
      if (
        (run?.mode === mode && mode !== "slice") ||
        (!run && videoPlaying && mode === "song")
      ) {
        return;
      }
      const bar = bars[selected];
      const begin =
        mode === "song"
          ? time >= duration - 0.05
            ? 0
            : time
          : mode === "slice"
            ? timeAt(bar, column)
            : bar.start;
      const end =
        mode === "song"
          ? duration
          : mode === "slice"
            ? timeAt(bar, Math.min(bar.melody.length, column + width))
            : bar.end;
      const next = { mode, begin, end, selected };
      setFrame({
        column: mode === "slice" ? column : 0,
        bar: mode === "all" ? 0 : selected,
      });
      setRun(next);
      if (mode === "guitar" || mode === "all") {
        return;
      }
      // A long guide can take seconds to mix. Render once on demand, never while browsing shapes.
      if (renderGuide && audio.current && !audio.current.src) {
        audio.current.src = URL.createObjectURL(renderGuide());
      }
      const id = request.current;
      element.currentTime = begin;
      element.playbackRate = speed;
      element.preservesPitch = true;
      setTime(begin);
      void element.play().catch(() => {
        if (request.current === id) {
          setError(true);
          pause();
        }
      });
    },
    [
      bars,
      selected,
      speed,
      run,
      time,
      pause,
      duration,
      media,
      videoPlaying,
      renderGuide,
    ],
  );
  const isGuitar = run?.mode === "guitar" || run?.mode === "all";
  useEffect(() => {
    const element = media ?? audio.current;
    if (!run || !element) {
      return;
    }
    let animation = 0;
    // Automatically mapped sections can be blank until a guide is accepted.
    // Skip those bars when previewing the complete arrangement.
    const order =
      run.mode === "all"
        ? rows.flatMap((row, i) =>
            row.some((cell) => cell.places.length) &&
            (bars[i].melody.some(Boolean) || bars[i].changes.some(Boolean))
              ? [i]
              : [],
          )
        : [run.selected];
    const first = order[0];
    if (first === undefined) {
      pause();
      return;
    }
    const last = order[order.length - 1];
    const following = (index: number) =>
      order[order.indexOf(index) + 1] ?? bars.length;
    let position = first;
    let base = isGuitar ? audioTime() : 0;
    let cursor = base;
    let nextBar = first;
    scheduled.current = 0;
    const length = (index: number) =>
      (bars[index].end - bars[index].start) / speed;
    function playThrough() {
      const now = audioTime();
      if (now - base > length(position) + 0.5) {
        base = now;
        cursor = now;
        nextBar = position;
        scheduled.current = 0;
      }
      if (now - base >= length(position)) {
        base += length(position);
        if (position === last && !loop) {
          pause();
          return;
        }
        position = position === last ? first : following(position);
      }
      if (cursor <= now + 0.1 && (loop || nextBar <= last)) {
        if (nextBar > last) {
          nextBar = first;
        }
        const row = rows[nextBar],
          duration = length(nextBar);
        scheduleBar(
          row,
          row.map((_, i) => i),
          duration / row.length,
          Math.max(0, cursor - now),
          scheduled.current > 0,
        );
        scheduled.current++;
        cursor += duration;
        nextBar = following(nextBar);
      }
      const column = Math.min(
        rows[position].length - 1,
        Math.floor(((now - base) * rows[position].length) / length(position)),
      );
      setFrame((previous) =>
        previous.column === column && previous.bar === position
          ? previous
          : { column, bar: position },
      );
      animation = requestAnimationFrame(playThrough);
    }
    if (isGuitar) {
      playThrough();
    } else {
      const { begin, end, mode } = run;
      const media = element;
      const selectedBar = bars[run.selected];
      media.playbackRate = speed;
      function follow() {
        if (media.ended || media.currentTime >= end) {
          if (mode === "compare") {
            media.pause();
            setTime(end);
            setFrame({ column: 0, bar: first });
            setRun({ mode: "guitar", selected: first, begin, end });
            return;
          }
          if (!loop || mode === "song" || mode === "slice") {
            setTime(end);
            pause();
            return;
          }
          media.currentTime = begin;
          if (media.paused) {
            void media.play().catch(() => {
              setError(true);
              pause();
            });
          }
        }
        const current = media.currentTime;
        setTime(current);
        if (mode !== "song") {
          const column = Math.max(
            0,
            Math.min(
              selectedBar.melody.length - 1,
              Math.floor(
                ((current - selectedBar.start) * selectedBar.melody.length) /
                  (selectedBar.end - selectedBar.start),
              ),
            ),
          );
          setFrame((previous) =>
            previous.column === column ? previous : { column, bar: first },
          );
        }
        animation = requestAnimationFrame(follow);
      }
      animation = requestAnimationFrame(follow);
    }
    return () => {
      cancelAnimationFrame(animation);
      if (isGuitar) {
        stop();
      }
    };
  }, [bars, rows, isGuitar, loop, pause, run, speed, media]);
  const seek = useCallback(
    (value: number) => {
      const next = Math.max(0, Math.min(duration, value));
      setTime(next);
      const source = media ?? audio.current;
      if (source) {
        source.currentTime = next;
      }
      if (run?.mode !== "song") {
        pause();
      }
    },
    [duration, run, pause, media],
  );
  const handleSpeed = useCallback(
    (value: number) => {
      setSpeed(value);
      if (media) {
        media.playbackRate = value;
      }
    },
    [media],
  );
  return {
    audio,
    videoRates: video?.getAvailablePlaybackRates(),
    mode: run?.mode ?? (videoPlaying ? "song" : undefined),
    frame,
    time,
    loop,
    setLoop,
    speed,
    setSpeed: handleSpeed,
    error,
    seek,
    start,
    pause,
  };
}
export type SongPlayer = ReturnType<typeof useSongPlayer>;
