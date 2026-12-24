// Copyright 2026 Earwood
import { useCallback, useState } from "react";
import {
  readCompletedLessons,
  saveCompletedLessons,
} from "@app/common/music/lessonProgress";

export function useLessonProgress() {
  const [done, setDone] = useState(readCompletedLessons);
  const handleComplete = useCallback(
    (index: number) => {
      if (done.includes(index)) {
        return;
      }
      const updated = [...done, index];
      setDone(updated);
      saveCompletedLessons(updated);
    },
    [done],
  );

  return { done, handleComplete };
}
