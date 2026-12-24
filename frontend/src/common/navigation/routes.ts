// Copyright 2026 Earwood
export const panelHashes = {
  home: "#home",
  song: "#my-song",
  tune: "#tune",
  guide: "#guide",
};

// Keep these in saved lesson ID order. The menu uses lessonOrder instead.
export const lessonRoutes = [
  "match",
  "direction",
  "melody",
  "key",
  "major-minor",
  "chords",
  "solos",
  "blues",
  "jazz",
  "neo-soul",
  "by-ear",
  "fingerstyle",
  "funk",
  "bossa-nova",
  "reggae",
];

export type Activity = "lesson" | "practice" | "study" | "improv" | "challenge";

export interface LessonRoute {
  panel: "lesson";
  index: number;
  activity: Activity;
  retrying: boolean;
}

export type AppRoute = LessonRoute | { panel: keyof typeof panelHashes };

export function lessonRoute(
  index: number,
  activity: Activity = "lesson",
): LessonRoute {
  return { panel: "lesson", index, activity, retrying: false };
}

export function routeFromHash(hash: string): AppRoute {
  switch (hash) {
    case panelHashes.song:
      return { panel: "song" };
    case panelHashes.tune:
      return { panel: "tune" };
    case panelHashes.guide:
      return { panel: "guide" };
    default: {
      const index = lessonRoutes.indexOf(hash.slice(1));
      return index >= 0 ? lessonRoute(index) : { panel: "home" };
    }
  }
}

export function isStyleExtra(activity: Activity) {
  return activity === "study" || activity === "improv";
}
