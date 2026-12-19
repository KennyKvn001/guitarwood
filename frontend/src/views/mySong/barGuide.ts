// Copyright 2026 Earwood
import { getTranslation as t } from "@app/i18n/songText";
import { names } from "@app/common/music/backing";
import { high, phraseSeconds } from "@app/views/mySong/songDemo";
import {
  analyzeSlice,
  type AudioStudy,
  type Harmony,
} from "@app/views/mySong/songAnalysis";
import {
  arrangePhrase,
  blankPhrase,
  chordAtBeat,
  chordTones,
  counts,
  division,
  label,
  type Phrase,
  pickPlace,
  timeAt,
} from "@app/views/mySong/songDraft";
import { noteName, pitch, placeLabel } from "@app/common/music/arrangements";

const demoRoots = [0, 9, 5, 7, 0];
const alignmentTolerance = 0.05;
const lowestLead = 55;
const minimumAttack = 1.35;

function demoBar(bar: Phrase) {
  const index = Math.round(bar.start / phraseSeconds);
  if (
    !high[index] ||
    bar.meter !== 4 ||
    Math.abs(bar.start - index * phraseSeconds) > alignmentTolerance ||
    Math.abs(bar.end - (index + 1) * phraseSeconds) > alignmentTolerance
  ) {
    return;
  }
  const result = blankPhrase(bar.start, bar.end, bar.meter);
  result.changes[0] = {
    root: demoRoots[index],
    quality: index === 1 ? "minor" : "major",
  };
  high[index].forEach((note, beat) => {
    result.melody[beat * 2] = pickPlace(note);
  });
  return result;
}
function energy(samples: Float32Array, start: number, end: number) {
  let total = 0;
  for (
    let i = Math.max(0, Math.floor(start));
    i < Math.min(samples.length, Math.floor(end));
    i++
  ) {
    total += samples[i] * samples[i];
  }
  return total / Math.max(end - start, 1);
}
function hasAttack(study: AudioStudy, bar: Phrase, column: number) {
  const rate = study.samples.length / study.duration;
  const offset = timeAt(bar, column) * rate;
  const windowSize =
    Math.min(0.105, (bar.end - bar.start) / bar.melody.length / 2) * rate;
  const before = energy(study.samples, offset - windowSize, offset);
  const after = energy(study.samples, offset, offset + windowSize);
  return after > before * minimumAttack;
}
function commonChord(options: Harmony[], bass?: number) {
  return options.find((chord) => chord.root === bass) ?? options[0] ?? null;
}
export function suggestBar(study: AudioStudy, bar: Phrase, isDemo = false) {
  if (isDemo) {
    const written = demoBar(bar);
    if (written) {
      return { suggestion: written, exact: true };
    }
  }
  const result = blankPhrase(bar.start, bar.end, bar.meter);
  if (!study.samples.length) {
    return { suggestion: result, exact: false };
  }
  const unit = division(bar.meter);
  const full = analyzeSlice(study, bar.start, bar.end);
  const beats = result.changes.map((_, beat) =>
    analyzeSlice(
      study,
      timeAt(bar, beat * unit),
      timeAt(bar, (beat + 1) * unit),
    ),
  );
  for (const [beat, hint] of beats.entries()) {
    const previous = chordAtBeat(result, beat);
    const candidate =
      commonChord(hint.chords, hint.bass) ??
      (beat === 0 && hint.notes.length
        ? commonChord(full.chords, full.bass)
        : null);
    if (!candidate) {
      continue;
    }
    // A single melody attack often suggests a different triad over a held bass.
    const stable =
      previous &&
      (label(candidate) === label(previous) ||
        hint.bass === previous.root ||
        (hint.bass === undefined &&
          hint.chords.some((chord) => label(chord) === label(previous))));
    if (!stable) {
      result.changes[beat] = candidate;
    }
  }
  let lastNote: number | undefined;
  for (let i = 0; i < result.melody.length; i++) {
    const slice = analyzeSlice(study, timeAt(bar, i), timeAt(bar, i + 1));
    const heard =
      slice.notes.find((note) => note >= lowestLead) ?? slice.notes[0];
    if (heard === undefined) {
      lastNote = undefined;
      continue;
    }
    const attack = hasAttack(study, bar, i);
    if (
      (i % unit !== 0 && !attack && lastNote !== undefined) ||
      (heard === lastNote && !attack)
    ) {
      continue;
    }
    result.melody[i] = pickPlace(heard);
    lastNote = heard;
  }
  return { suggestion: result, exact: false };
}
export type BarEstimate = ReturnType<typeof suggestBar>;
export function combineBar(bar: Phrase, suggestion: Phrase): Phrase {
  return {
    ...bar,
    melody: bar.melody.some(Boolean) ? bar.melody : suggestion.melody,
    changes: bar.changes.some(Boolean) ? bar.changes : suggestion.changes,
  };
}
export const hasMusic = (bar: Phrase) =>
  bar.changes.some(Boolean) || bar.melody.some(Boolean);
export const barIdentity = (bar: Phrase) =>
  JSON.stringify([bar.start, bar.end, bar.changes, bar.melody]);
export function noteMotion(bar: Phrase, index: number) {
  const previous = bar.melody.slice(0, index).filter(Boolean).at(-1);
  return previous && bar.melody[index]
    ? pitch(bar.melody[index]) - pitch(previous)
    : undefined;
}

export function barAdvice(
  bar: Phrase,
  home: Harmony | null,
  previous?: Phrase,
) {
  const first = bar.changes[0];
  const last = previous
    ? chordAtBeat(previous, previous.changes.length - 1)
    : null;
  const common =
    first && home
      ? chordTones(home).find((tone) => chordTones(first).includes(tone))
      : undefined;
  const start = bar.melody.findIndex(Boolean);
  const lead = bar.melody[start];
  const chord = chordAtBeat(bar, Math.floor(start / division(bar.meter)));
  const pattern = arrangePhrase(bar, "full");
  const thumb = pattern.findIndex((cell) => cell.bass.length);
  const pinch = pattern[thumb];
  const advice = ["", "", "", "", ""];
  if (first && home && common !== undefined && label(home) !== label(first)) {
    advice[1] = [
      t("chordStart"),
      label(first) + ".",
      t("keyShares"),
      names[common] + ".",
      t("keyShared"),
    ].join(" ");
  }
  if (first) {
    advice[2] = last
      ? label(last) === label(first)
        ? t("holdChord") + " " + label(first) + "."
        : [t("chordTurn"), label(last), t("prevTo"), label(first) + "."].join(
            " ",
          )
      : t("chordStart") + " " + label(first) + ".";
  }
  if (lead) {
    const setup = t("openingNote") + " " + noteName(lead) + ".";
    advice[3] = chord
      ? setup +
        " " +
        t(
          chordTones(chord).includes(pitch(lead) % 12)
            ? "chordRest"
            : "chordTension",
        )
      : setup;
  }
  if (pinch) {
    advice[4] = [
      t("listenThumb"),
      placeLabel(pinch.bass[0]),
      t("countAt"),
      counts(bar.meter)[thumb] + ".",
    ].join(" ");
    if (pinch.top.length) {
      advice[4] += " " + t("addFinger") + " " + placeLabel(pinch.top[0]) + ".";
    }
  }
  return advice;
}
