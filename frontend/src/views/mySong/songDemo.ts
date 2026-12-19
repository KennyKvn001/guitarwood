// Copyright 2026 Earwood
import { getTranslation as t } from "@app/i18n/songText";
import { createGuitarTrack } from "@app/views/mySong/guitarTrack";
export const phraseSeconds = 3;
const harmony = [
  [48, 52, 55],
  [45, 52, 57, 60],
  [41, 48, 57],
  [43, 50, 59],
  [48, 52, 55],
];
export const high = [
  [64, 67, 69, 67],
  [64, 60, 62, 64],
  [65, 69, 67, 65],
  [62, 67, 65, 62],
  [64, 62, 60, 60],
];
// A short acoustic practice recording for trying the upload flow without a file.
export function demoFile() {
  const { pluck, finish } = createGuitarTrack(phraseSeconds * harmony.length);
  harmony.forEach((chord, bar) => {
    const start = bar * phraseSeconds;
    for (const pulse of [0, 1.5]) {
      chord.forEach((note, i) =>
        pluck(note, start + pulse + i * 0.024, i === 0 ? 0.53 : 0.28, 1.4),
      );
    }
    high[bar].forEach((note, i) =>
      pluck(note, start + i * 0.75 + 0.06, 0.76, 0.68),
    );
  });
  return finish(t("demoTitle"));
}
