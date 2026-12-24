// Copyright 2026 Earwood
import {
  ArrowRight,
  Headphones,
  Lightbulb,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { lessons } from "@app/common/music/course";
import { matchFrets, matchLesson } from "@app/common/music/matchNotes";
import { ExerciseGuitar } from "@app/components/ExerciseGuitar";
import { Listener } from "@app/components/Listener";
import { getTranslation as t } from "@app/i18n";
import { useExercise } from "@app/views/practice/useExercise";

interface ExerciseProps {
  index: number;
  onContinue: () => void;
}

const waveform = Array.from({ length: 100 }, (_, index) => {
  const height =
    2 + Math.abs(Math.sin(index * 0.31) * Math.cos(index * 0.11)) * 14;
  return `M${index * 5 + 2} ${18 - height}v${height * 2}`;
});

export function Exercise({ index, onContinue }: Readonly<ExerciseProps>) {
  const exercise = useExercise(index);
  const { task, playing, finished, guess, wrong } = exercise;
  const [, , question, ...tips] = lessons[index];

  return (
    <>
      <article>
        <div className="between">
          <label>
            <Headphones size={18} /> {t("msgEarTraining")}
          </label>
          <small>{t("msgPracticeScore")(exercise.count)}</small>
        </div>
        <h2>{question}</h2>
        <div className="player">
          <button
            className="play"
            aria-label={t(playing ? "stop" : "play")}
            onClick={exercise.handlePlay}
          >
            {playing ? (
              <Square fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <div className="track">
            <b>{task.label}</b>
            <svg
              viewBox="0 0 500 36"
              preserveAspectRatio="none"
              className={playing ? "active" : ""}
            >
              {waveform.map((path) => (
                <path
                  strokeWidth="3"
                  strokeLinecap="round"
                  key={path}
                  d={path}
                />
              ))}
            </svg>
          </div>
          <button onClick={exercise.handleSpeed}>
            {t(exercise.slow ? "msgSlow" : "msgNormalSpeed")}
          </button>
        </div>
        <p>{exercise.prompt}</p>
        <ExerciseGuitar
          controls={exercise.controls}
          index={index}
          task={task}
          speed={exercise.speed}
          playing={playing}
          finished={finished}
          preview={exercise.preview}
          onAnswer={exercise.handleAnswer}
        />
        {exercise.supportsMicrophone && (
          <Listener
            sounds={task.sounds}
            playing={playing}
            finished={finished}
            onMatch={exercise.handleMatch}
          />
        )}
        <div className="row answers">
          {task.choices.map((name, i) => (
            <div key={name}>
              <button
                className={
                  finished && task.answer.includes(name)
                    ? "right"
                    : wrong && guess.at(-1) === name
                      ? "wrong"
                      : ""
                }
                onClick={() => exercise.handleChoice(i)}
              >
                {name}
                {index === matchLesson && (
                  <small>
                    {matchFrets[i]
                      ? t("fret") + " " + matchFrets[i]
                      : t("open")}
                  </small>
                )}
              </button>
              {!!task.samples[i].length && (
                <button
                  aria-label={t("msgPreviewChoice")(name)}
                  onClick={() => exercise.handlePreview(i)}
                >
                  <Volume2 size={17} />
                </button>
              )}
            </div>
          ))}
        </div>
        <div role="status">
          {finished ? (
            <p>
              <b>
                {t(
                  exercise.correct ? "msgPracticeCorrect" : "msgPracticeAnswer",
                )}{" "}
                {task.answer.join(" → ")}
              </b>{" "}
              {task.hint}
            </p>
          ) : wrong ? (
            <p>
              {guess.join(" → ")} · {exercise.hint}
            </p>
          ) : guess.length > 0 ? (
            <p>{guess.join(" → ")} …</p>
          ) : null}
        </div>
        <footer>
          <button onClick={exercise.handleRetry}>
            <RotateCcw size={16} /> {t("msgPracticeRetry")}
          </button>
          <button onClick={exercise.handleNext}>
            {t(finished ? "msgNextRound" : "msgShowAnswer")}{" "}
            <ArrowRight size={16} />
          </button>
        </footer>
      </article>
      <article>
        <label>
          <Lightbulb size={19} /> {t("msgOnYourGuitar")}
        </label>
        {tips.map((line, position) => (
          <p key={line}>
            <b>{t("msgGuitarSteps")[position]} </b>
            {line}
          </p>
        ))}
        <button className="next" onClick={onContinue}>
          {t(index === matchLesson ? "msgMatchStart" : "msgCompleteLesson")}{" "}
          <ArrowRight size={18} />
        </button>
      </article>
    </>
  );
}
