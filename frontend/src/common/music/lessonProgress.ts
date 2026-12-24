// Copyright 2026 GuitarWood
import type { Genre } from "@app/i18n/styleText";

const completionKey = "earwoodV2";
const legacyCompletionKey = "earwood";
const removedLegacyLesson = 6;
const legacySongLesson = 7;
const songLesson = 10;

export function readCompletedLessons(): number[] {
  try {
    const saved = localStorage.getItem(completionKey);
    const stored: unknown = JSON.parse(
      saved || localStorage.getItem(legacyCompletionKey) || "[]",
    );
    if (!Array.isArray(stored)) {
      return [];
    }
    const ids = stored.filter((value): value is number =>
      Number.isInteger(value),
    );
    if (saved) {
      return ids;
    }
    return ids
      .filter((id) => id !== removedLegacyLesson)
      .map((id) => (id === legacySongLesson ? songLesson : id));
  } catch {
    return [];
  }
}

export function saveCompletedLessons(done: readonly number[]) {
  try {
    localStorage.setItem(completionKey, JSON.stringify(done));
  } catch {
    // Keep progress in memory when the browser blocks storage.
  }
}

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
