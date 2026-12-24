// Copyright 2026 Earwood
import { lessons } from "@app/common/music/course";
import { getTranslation as styleText } from "@app/i18n/styleText";
import { courseStyles, lessonOrder } from "@app/views/styles/stylePatterns";

export function lessonName(id: number) {
  const genre = courseStyles[id];
  return genre ? styleText("lessons")[genre].name : lessons[id][0];
}

export function lessonNumber(index: number) {
  return String(lessonOrder.indexOf(index) + 1).padStart(2, "0");
}

export const chapters = [0, 7, 10];
export function chapterOf(index: number) {
  return (
    chapters.filter(
      (start) => lessonOrder.indexOf(index) >= lessonOrder.indexOf(start),
    ).length - 1
  );
}
