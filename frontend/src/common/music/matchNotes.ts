// Copyright 2026 Earwood
import { pitch } from "@app/common/music/arrangements";

export const matchLesson = 0;
export enum MatchStep {
  Listen,
  Match,
  Recognize,
  Explore,
  Challenge,
}

// The five different pitches in the opening three bars of Spanish Romance.
export const matchFrets = [0, 2, 3, 5, 7];
export const openingPositions = ["17", "212"];
export const openingNote = pitch(openingPositions[0]);
export const matchPitches = matchFrets.map((fret) => pitch("1" + fret));

export function shuffledPitches() {
  const remaining = [...matchPitches];
  return matchPitches.map(() => {
    const index = Math.floor(Math.random() * remaining.length);
    return remaining.splice(index, 1)[0];
  });
}
