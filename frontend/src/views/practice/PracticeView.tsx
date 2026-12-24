// Copyright 2026 Earwood
import { soloStyleIndex } from "@app/common/music/solos";
import { lessonName, lessonNumber } from "@app/common/navigation/lessons";
import { getTranslation as t } from "@app/i18n";
import { Fingerstyle } from "@app/views/fingerstyle/Fingerstyle";
import { Exercise } from "@app/views/practice/Exercise";
import { Solo } from "@app/views/solos/Solo";

interface PracticeViewProps {
  index: number;
  onComplete: () => void;
}

const fingerstyleLesson = 11;

export function PracticeView({
  index,
  onComplete,
}: Readonly<PracticeViewProps>) {
  const styleIndex = soloStyleIndex(index);
  return (
    <>
      <div className="practiceTitle">
        <label>
          {t("practice")} · {lessonNumber(index)}
        </label>
        <h1>{lessonName(index)}</h1>
      </div>
      {index === fingerstyleLesson ? (
        <Fingerstyle onComplete={onComplete} />
      ) : styleIndex !== undefined ? (
        <Solo styleIndex={styleIndex} onComplete={onComplete} />
      ) : (
        <Exercise index={index} onContinue={onComplete} />
      )}
    </>
  );
}
