// Copyright 2026 GuitarWood
import React from "react";
import { ArrowRight, Check, House, RotateCcw } from "lucide-react";
import { getTranslation as t } from "@app/i18n";

interface LessonCompletionProps {
  title: string;
  last: boolean;
  onRetry: () => void;
  onContinue: () => void;
}

export function LessonCompletion({
  title,
  last,
  onRetry,
  onContinue,
}: Readonly<LessonCompletionProps>) {
  return (
    <div
      className="lessonCompletion"
      role="group"
      aria-label={t("msgLessonComplete")}
    >
      <div className="completionStatus" role="status">
        <Check size={18} aria-hidden="true" />
        <div>
          <b>{t("msgLessonComplete")}</b>
          <small>{title}</small>
        </div>
      </div>
      <div className="completionActions">
        <button onClick={onRetry}>
          <RotateCcw size={16} aria-hidden="true" />
          {t("msgTryAgain")}
        </button>
        <button className="next" onClick={onContinue}>
          {last ? t("msgHome") : t("msgNextLesson")}
          {last ? (
            <House size={16} aria-hidden="true" />
          ) : (
            <ArrowRight size={16} aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
