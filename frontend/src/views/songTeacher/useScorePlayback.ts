// Copyright 2026 Earwood
import { useEffect, useMemo } from "react";
import { audioTime, play, stop } from "@app/common/audio/audio";
import { pitch, pulseGrid, arrangeBar } from "@app/common/music/arrangements";
import type { Study } from "@app/common/music/repertoire";

export const parts = ["bass", "middle", "top"] as const;
const volumes = { bass: 0.71, middle: 0.52, top: 1 };
const secondsAhead = 0.14;
const tickMilliseconds = 20;
type Row = ReturnType<typeof arrangeBar>;
interface PlaybackOptions {
  source: Study;
  score: Row[];
  tempo: number;
  playing: boolean;
  length: number;
  loop: boolean;
  startBar: number;
  setBar: (index: number) => void;
  setColumn: (column: number) => void;
  setPlaying: (playing: boolean) => void;
}
export function scheduleBar(
  row: Row,
  grid: number[],
  unit: number,
  offset: number,
  playing: boolean,
) {
  for (const part of parts) {
    const sequence = grid.map((column, index) =>
      grid[index - 1] === column ? [] : row[column][part].map(pitch),
    );
    const lengths = sequence.map((group, i) => {
      if (!group.length) {
        return 0;
      }
      const next = sequence.findIndex((notes, j) => j > i && notes.length);
      const units = (next < 0 ? sequence.length : next) - i;
      return units * (part === "middle" ? 1.35 : 0.98);
    });
    const join = playing || part !== "bass";
    play(
      sequence,
      unit,
      join,
      lengths,
      offset,
      volumes[part],
      join,
      undefined,
      0,
    );
  }
}
export function useScorePlayback({
  source,
  score,
  tempo,
  playing,
  length,
  loop,
  startBar,
  setBar,
  setColumn,
  setPlaying,
}: Readonly<PlaybackOptions>) {
  const grid = useMemo(() => pulseGrid(source), [source]);

  useEffect(() => {
    if (!playing) {
      return;
    }
    const duration = (60 * source.beats) / tempo;
    const unit = duration / grid.length;
    const start = audioTime();

    let scheduled = 0;
    function tick() {
      const elapsed = audioTime() - start;
      const position = Math.floor(elapsed / duration);
      if (!loop && position >= length) {
        setPlaying(false);
        setColumn(0);
        setBar(startBar);
        return;
      }
      const index = Math.min(
        grid.length - 1,
        Math.floor((elapsed % duration) / unit),
      );
      setColumn(grid[index]);
      setBar((startBar + (position % length)) % score.length);
      // Skip bars missed while a background browser tab was asleep.
      scheduled = Math.max(position, scheduled);
      if (
        scheduled * duration <= elapsed + secondsAhead &&
        (loop || scheduled < length)
      ) {
        const offset = Math.max(0, scheduled * duration - elapsed);
        scheduleBar(
          score[(startBar + (scheduled % length)) % score.length],
          grid,
          unit,
          offset,
          scheduled > 0,
        );
        scheduled++;
      }
    }
    tick();
    const timer = window.setInterval(tick, tickMilliseconds);
    return () => {
      clearInterval(timer);
      stop();
    };
  }, [
    playing,
    grid,
    source,
    tempo,
    loop,
    length,
    score,
    startBar,
    setBar,
    setColumn,
    setPlaying,
  ]);
}
