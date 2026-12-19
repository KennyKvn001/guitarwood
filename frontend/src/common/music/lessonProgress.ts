// Copyright 2026 GuitarWood
import type { Genre } from "@app/i18n/styleText";

export function lessonStepKey(index: number) {
  return "earwoodStep." + index;
}

export function styleStepKey(genre: Genre) {
  return "earwood.style." + genre;
}

export function resetLessonSteps(index: number, genre?: Genre) {
  try {
    sessionStorage.removeItem(lessonStepKey(index));
    if (genre) {
      sessionStorage.removeItem(styleStepKey(genre));
    }
  } catch {
    // With session storage disabled, the lesson starts at the first step on mount.
  }
}
