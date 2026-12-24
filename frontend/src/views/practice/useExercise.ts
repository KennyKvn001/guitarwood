// Copyright 2026 Earwood
import { useCallback, useEffect, useMemo, useState } from "react";
import { play, stop } from "@app/common/audio/audio";
import { round, voiceExercise } from "@app/common/music/course";
import { matchLesson } from "@app/common/music/matchNotes";
import { useChordShapes } from "@app/hooks/useChordShapes";
import { getTranslation as t } from "@app/i18n";

const directionLesson = 1;
const melodyLesson = 2;
const keyLesson = 3;
const songLesson = 10;
const microphoneLessons = [
  matchLesson,
  directionLesson,
  melodyLesson,
  songLesson,
];
const slowFactor = 1.5;
const chordSeconds = 1.3;
const noteSeconds = 0.68;
const ringSeconds = 0.65;

function playChoice(name: string, sample: number[], index: number) {
  if (sample.length) {
    play([sample], 1, true);
  } else if (index === directionLesson) {
    play([[67], [name === "Up" ? 69 : name === "Down" ? 64 : 67]], 0.48, true);
  } else {
    play([[64 + Number(name)]], 1, true);
  }
}

export function useExercise(index: number) {
  const [preview, setPreview] = useState("");
  const [turn, setTurn] = useState(0);
  const [question, setQuestion] = useState(() => round(index, 0));
  const [guess, setGuess] = useState<string[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [count, setCount] = useState(0);
  const controls = useChordShapes();
  const task = useMemo(
    () => voiceExercise(question, controls.preferences),
    [question, controls.preferences],
  );
  const correct = guess.join() === task.answer.join();
  const wrong = guess.some((item, position) => item !== task.answer[position]);
  const finished = revealed || correct;
  const speed =
    (slow ? slowFactor : 1) *
    (index === keyLesson ? chordSeconds : noteSeconds);

  useEffect(() => {
    if (!playing) {
      return;
    }
    play(task.sounds, speed);
    const timer = window.setTimeout(
      () => {
        setPlaying(false);
      },
      1_000 * (task.sounds.length * speed + ringSeconds),
    );
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [playing, task, speed]);

  const handleAnswer = useCallback(
    (name: string) => {
      setPreview(name);
      if (finished) {
        return;
      }
      const next = wrong ? [name] : [...guess, name];
      setGuess(next);
      if (next.join() === task.answer.join()) {
        setCount((previous) => previous + 1);
      }
    },
    [finished, wrong, guess, task.answer],
  );

  const handleMatch = useCallback(() => {
    setGuess(task.answer);
    setCount((previous) => previous + 1);
  }, [task.answer]);

  function handleChoice(position: number) {
    const name = task.choices[position];
    playChoice(name, task.samples[position], index);
    handleAnswer(name);
  }

  function handlePreview(position: number) {
    setPlaying(false);
    setPreview(task.choices[position]);
    play([task.samples[position]], 1, true);
  }

  function handlePlay() {
    setPreview("");
    setPlaying((active) => !active);
  }

  function clearAttempt() {
    setPlaying(false);
    setPreview("");
    setRevealed(false);
    setGuess([]);
  }

  function handleRetry() {
    clearAttempt();
    // A fresh sound list resets the guitar and microphone without drawing a new question.
    setQuestion({ ...question, sounds: [...question.sounds] });
  }

  function handleNext() {
    if (!finished) {
      setRevealed(true);
      return;
    }
    clearAttempt();
    setQuestion(round(index, turn + 1));
    setTurn(turn + 1);
  }

  function retryHint() {
    if (index !== matchLesson) {
      return t("msgPracticeReplay");
    }
    const chosen = task.samples[task.choices.indexOf(guess[0])][0];
    return t(chosen < task.sounds[0][0] ? "msgGoHigher" : "msgGoLower");
  }

  return {
    task,
    controls,
    count,
    preview,
    playing,
    slow,
    speed,
    guess,
    correct,
    wrong,
    finished,
    hint: wrong && !finished ? retryHint() : "",
    prompt:
      index === matchLesson
        ? t("msgMatchPractice")
        : t(index === keyLesson ? "msgKeyPractice" : "msgGuitarPractice"),
    supportsMicrophone: microphoneLessons.includes(index),
    handleAnswer,
    handleChoice,
    handleMatch,
    handlePreview,
    handlePlay,
    handleRetry,
    handleNext,
    handleSpeed: () => setSlow((previous) => !previous),
  };
}
