// Copyright 2026 Earwood
import { getTranslation as t } from "@app/i18n/songText";
import { pitch } from "@app/common/music/arrangements";
import type { ShapePreferences } from "@app/common/music/chordShapes";
import { chordShape, chordAtBeat, label } from "@app/views/mySong/songDraft";
import { createGuitarTrack } from "@app/views/mySong/guitarTrack";
import type { Recording } from "@app/views/mySong/useRecording";
import type { ChordChart } from "@app/views/mySong/youtube/chordChart";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";

const strumDelay = 0.021;
const guideLevels = [0.43, 0.29, 0.32, 0.29, 0.27, 0.25];
const compactStrings = 3;
const guidePulseSeconds = 1.65;
export function guitarReference(
  chart: ChordChart,
  preferences?: ShapePreferences,
) {
  const { pluck, finish } = createGuitarTrack(chart.duration);
  const positions = new Map<string, number[]>();
  for (const bar of chart.bars) {
    const length = (bar.end - bar.start) / bar.changes.length;
    for (let beat = 0; beat < bar.changes.length; beat++) {
      const chord = chordAtBeat(bar, beat);
      if (!chord) {
        continue;
      }
      const symbol = label(chord);
      const notes =
        positions.get(symbol) ?? chordShape(chord, preferences).map(pitch);
      positions.set(symbol, notes);
      const accent = bar.changes[beat] || beat % 2 === 0;
      const strength =
        (accent ? 1 : 0.55) * Math.sqrt(compactStrings / notes.length);
      notes.forEach((note, string) => {
        const delay = strumDelay * string;
        pluck(
          note,
          bar.start + beat * length + delay,
          guideLevels[string] * strength,
          Math.min(length - delay, guidePulseSeconds),
        );
      });
    }
  }
  return finish(t("msgGuitarGuide"));
}

export function chartRecording(
  chart: ChordChart,
  link: VideoLink,
  original?: Recording,
): Recording {
  const video =
    original && "player" in original.file ? original.file : undefined;
  return {
    file: video ?? guitarReference(chart),
    storageKey: "earwood.youtube.workshop." + link.id,
    study: {
      duration: chart.duration,
      tempo: chart.tempo,
      keys: chart.key ? [chart.key] : [],
      samples: new Float32Array(),
      waveform: [],
    },
    chart,
    reference: link,
  };
}
