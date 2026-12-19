// Copyright 2026 Earwood
import { family, type Phrase } from "@app/views/mySong/songDraft";
import { pitchClass, type Harmony } from "@app/views/mySong/songAnalysis";

const windowBars = 8;
const minimumChords = 3;
const fourth = 5;
const fifth = 7;
const minimumFit = 0.75;
const tonicWeight = 1;
const cadenceWeight = 3;

function isDominantSeventh(chord: Harmony) {
  return chord.quality === "major" && chord.seventh === "minor";
}

function bluesKey(chords: Harmony[]) {
  if (!chords.every(isDominantSeventh)) {
    return;
  }
  // In a blues the home chord can itself be a dominant seventh.
  const roots = new Set(chords.map((chord) => chord.root));
  for (const root of roots) {
    const subdominant = pitchClass(root + fourth);
    const dominant = pitchClass(root + fifth);
    if (roots.size === 3 && roots.has(subdominant) && roots.has(dominant)) {
      return { root, quality: "major" } as const;
    }
    if (
      roots.size === 2 &&
      roots.has(subdominant) &&
      chords.filter((chord) => chord.root === root).length > chords.length / 2
    ) {
      return { root, quality: "major" } as const;
    }
  }
}

function inferHome(chords: Harmony[]) {
  if (
    chords.length < minimumChords ||
    new Set(chords.map((chord) => chord.root)).size < 2
  ) {
    return;
  }
  const blues = bluesKey(chords);
  if (blues) {
    return blues;
  }
  const candidates = new Map<string, Harmony>();
  for (const { root, quality, suspension, altered } of chords) {
    if (!suspension && !altered) {
      candidates.set(root + quality, { root, quality });
    }
  }
  let best: Harmony | undefined;
  let bestScore = 0;
  for (const key of candidates.values()) {
    const members = family(key);
    const isDominant = (chord: Harmony) =>
      chord.quality === "major" && chord.root === pitchClass(key.root + fifth);
    let matches = 0;
    let score = 0;
    for (const [index, chord] of chords.entries()) {
      const fits =
        isDominant(chord) ||
        members.some(
          (member) =>
            member.root === chord.root &&
            (chord.suspension || member.quality === chord.quality),
        );
      if (!fits) {
        continue;
      }
      matches++;
      if (chord.root === key.root && chord.quality === key.quality) {
        score += tonicWeight;
        if (index > 0 && isDominant(chords[index - 1])) {
          score += cadenceWeight;
        }
      }
    }
    if (matches < chords.length * minimumFit) {
      continue;
    }
    score += matches;
    if (score === bestScore) {
      best = undefined;
    } else if (score > bestScore) {
      bestScore = score;
      best = key;
    }
  }
  return best;
}

// Use nearby chords so a second section in another key cannot drown out the opening.
export function sectionKey(bars: Phrase[], selected: number) {
  const end = Math.min(
    bars.length,
    (Math.floor(selected / windowBars) + 1) * windowBars,
  );
  const start = Math.max(0, end - windowBars);
  const chords = bars
    .slice(start, end)
    .flatMap((bar) =>
      bar.changes.filter((change): change is Harmony => change !== null),
    );
  const key = inferHome(chords);
  return key ? { key, start, end } : undefined;
}
