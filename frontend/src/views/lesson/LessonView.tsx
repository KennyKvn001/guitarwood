// Copyright 2026 Earwood
import { useCallback } from "react";
import { stop } from "@app/common/audio/audio";
import { resetLessonSteps } from "@app/common/music/lessonProgress";
import { matchLesson, MatchStep } from "@app/common/music/matchNotes";
import { lessonName } from "@app/common/navigation/lessons";
import {
  isStyleExtra,
  type Activity,
  type LessonRoute,
} from "@app/common/navigation/routes";
import { LessonCompletion } from "@app/components/LessonCompletion";
import { PracticeView } from "@app/views/practice/PracticeView";
import { SongTeacher } from "@app/views/songTeacher/SongTeacher";
import { StyleView } from "@app/views/styles/StyleView";
import {
  courseStyles,
  lessonOrder,
  nextLesson,
} from "@app/views/styles/stylePatterns";
import { soloStyleIndex } from "@app/common/music/solos";

interface LessonViewProps {
  route: LessonRoute;
  completed: boolean;
  onHome: () => void;
  onLesson: (index: number, activity?: Activity) => void;
  onActivity: (activity: Activity, retrying?: boolean) => void;
  onComplete: (index: number) => void;
}

export function LessonView({
  route: { index, activity },
  completed,
  onHome,
  onLesson,
  onActivity,
  onComplete,
}: Readonly<LessonViewProps>) {
  const genre = courseStyles[index];
  const hasSolo = soloStyleIndex(index) !== undefined;
  const last = index === lessonOrder.at(-1);

  const handleComplete = useCallback(() => {
    stop();
    onComplete(index);
    onActivity("lesson", false);
  }, [index, onComplete, onActivity]);

  const handleRetry = useCallback(() => {
    stop();
    resetLessonSteps(index, genre);
    onActivity("lesson", true);
  }, [index, genre, onActivity]);

  const handleContinue = useCallback(() => {
    if (last) {
      onHome();
    } else {
      onLesson(nextLesson(index));
    }
  }, [last, onHome, onLesson, index]);

  const handleChallenge = useCallback(() => {
    stop();
    onActivity("challenge", true);
  }, [onActivity]);
  const handleStudy = useCallback(() => onActivity("study"), [onActivity]);
  const handleLead = useCallback(() => onActivity("improv"), [onActivity]);
  const handlePractice = useCallback(
    () => onActivity("practice"),
    [onActivity],
  );
  const handleLinkedLesson = useCallback(
    (target: number) =>
      onLesson(target, courseStyles[target] ? "study" : "lesson"),
    [onLesson],
  );

  return (
    <>
      {completed && (
        <LessonCompletion
          title={lessonName(index)}
          last={last}
          onRetry={handleRetry}
          onContinue={handleContinue}
        />
      )}
      {genre && !isStyleExtra(activity) ? (
        <StyleView
          key={genre + activity + completed}
          completed={completed && activity === "lesson"}
          genre={genre}
          practice={activity === "practice"}
          onPractice={handlePractice}
          onComplete={handleComplete}
          onStudy={hasSolo ? handleStudy : undefined}
          onLead={hasSolo ? handleLead : undefined}
        />
      ) : activity === "practice" || activity === "improv" ? (
        <PracticeView
          key={index}
          index={index}
          onComplete={index === matchLesson ? handleChallenge : handleComplete}
        />
      ) : (
        <SongTeacher
          key={index + "-" + completed}
          completed={completed && activity !== "study"}
          initialStep={
            activity === "challenge" ? MatchStep.Challenge : undefined
          }
          index={index}
          onLesson={handleLinkedLesson}
          onPractice={genre ? handleLead : handlePractice}
          onComplete={handleComplete}
        />
      )}
    </>
  );
}
