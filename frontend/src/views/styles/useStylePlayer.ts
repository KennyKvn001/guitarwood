// Copyright 2026 Earwood
import { useCallback, useEffect, useMemo, useState } from "react";
import { audioTime, play, stop } from "@app/common/audio/audio";
import {
  patternBar,
  beatsPerBar,
  type Layer,
  type Pattern,
  type Stroke,
} from "@app/views/styles/stylePatterns";
import type { Genre } from "@app/i18n/styleText";
const secondsAhead = 0.12;
const tickMilliseconds = 20;
const secondsPerMinute = 60;
interface PlayerOptions {
  genre: Genre;
  pattern: Pattern;
  layer: Layer;
  bars: Stroke[][];
  tempo: number;
  selected: number;
  whole: boolean;
  loop: boolean;
  straight: boolean;
}
export function useStylePlayer({
  genre,
  pattern,
  layer,
  bars,
  tempo,
  selected,
  whole,
  loop,
  straight,
}: Readonly<PlayerOptions>) {
  const score = useMemo(
    () =>
      bars.map((rhythm, bar) =>
        patternBar(pattern, bar, rhythm, straight, layer),
      ),
    [bars, pattern, straight, layer],
  );
  const [playing, setPlaying] = useState(false);
  const [frame, setFrame] = useState({ bar: selected, column: 0 });
  const pause = useCallback(() => {
    stop();
    setPlaying(false);
  }, []);
  const handlePlay = useCallback(() => {
    if (playing) {
      pause();
      return;
    }
    setFrame({ bar: selected, column: 0 });
    setPlaying(true);
  }, [pause, selected, playing]);
  useEffect(() => {
    if (!playing) {
      return;
    }
    const barLength = (secondsPerMinute * beatsPerBar) / tempo;
    const count = whole ? score.length : 1;
    const start = audioTime();
    let scheduled = -1;
    const barAt = (offset: number) =>
      (selected + (offset % count)) % score.length;
    function tick() {
      const elapsed = audioTime() - start;
      const position = Math.floor(elapsed / barLength);
      if (!loop && position >= count) {
        pause();
        return;
      }
      const bar = barAt(position);
      const markers = score[bar].markers;
      const column =
        markers[
          Math.min(
            markers.length - 1,
            Math.floor(
              ((elapsed - position * barLength) * markers.length) / barLength,
            ),
          )
        ];
      setFrame((previous) =>
        previous.bar === bar && previous.column === column
          ? previous
          : { bar, column },
      );
      const due = Math.floor((elapsed + secondsAhead) / barLength);
      if (due <= scheduled || (!loop && due >= count)) {
        return;
      }
      const { sequence, lengths, accents } = score[barAt(due)];
      const join = scheduled >= 0;
      play(
        sequence,
        barLength / sequence.length,
        join,
        lengths,
        Math.max(0, due * barLength - elapsed),
        1,
        join,
        accents,
        genre === "reggae" ? 0.011 : 0.005,
      );
      scheduled = due;
    }
    tick();
    const timer = window.setInterval(tick, tickMilliseconds);
    return () => {
      window.clearInterval(timer);
      stop();
    };
  }, [playing, tempo, whole, score, selected, loop, genre, pause]);
  return { playing, frame, handlePlay, pause };
}
