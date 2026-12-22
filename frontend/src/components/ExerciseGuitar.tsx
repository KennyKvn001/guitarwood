// Copyright 2026 Earwood
import React, { useEffect, useState, useRef } from "react";
import { Instrument } from "@app/components/Instrument";
import type { voiceExercise } from "@app/common/music/course";
import { matchFrets, matchLesson } from "@app/common/music/matchNotes";
import { ChordShapePicker } from "@app/components/ChordShapePicker";
import { placesForFrets, selectedShape } from "@app/common/music/chordShapes";
import { chordAt } from "@app/common/music/backing";
import type { ShapeControls } from "@app/hooks/useChordShapes";
interface ExerciseGuitarProps {
  index: number;
  task: ReturnType<typeof voiceExercise>;
  controls: ShapeControls;
  speed: number;
  playing: boolean;
  finished: boolean;
  preview: string;
  onAnswer: (value: string) => void;
}
export function ExerciseGuitar({
  controls,
  index,
  task,
  speed,
  playing,
  finished,
  preview,
  onAnswer,
}: Readonly<ExerciseGuitarProps>) {
  const [watch, setWatch] = useState(true),
    [frame, setFrame] = useState(0),
    [explore, setExplore] = useState(false),
    [first, setFirst] = useState<number | null>(null);
  const pending = useRef<number[]>([]);
  const [strings, displayStrings] = useState<number[]>([]);
  function setStrings(notes: number[]) {
    pending.current = notes;
    displayStrings(notes);
  }
  const harmony = index >= 3 && index <= 5;
  const { chords } = task;
  useEffect(() => {
    setFrame(0);
    setStrings([]);
    setFirst(null);
    if (!playing) {
      return;
    }
    const interval = setInterval(
      () => setFrame((value) => Math.min(value + 1, task.sounds.length - 1)),
      speed * 1000,
    );
    return () => clearInterval(interval);
  }, [playing, task, speed]);
  useEffect(() => {
    setStrings([]);
  }, [preview]);
  const visible = watch || finished;
  const current = task.sounds[frame] ?? task.sounds[0];
  const group =
    index === 5 && current.length === 1 ? task.sounds[frame + 1] : current;
  const matching = Object.keys(chords).find(
    (name) => chords[name].join() === group?.join(),
  );
  const symbol = playing
    ? visible
      ? matching
      : undefined
    : preview || (finished ? task.answer.at(-1) : undefined);
  const choice = task.choices.indexOf(preview);
  const sample =
    index === 1
      ? preview === "Up"
        ? 69
        : preview === "Down"
          ? 64
          : 67
      : (task.samples[choice]?.[0] ?? Number(preview) + 64);
  const positions =
    index === matchLesson
      ? matchFrets.map((fret) => "e" + fret)
      : index === 1
        ? ["e0", "e3", "e5"]
        : task.choices.map((value) => "e" + value);
  const focus = playing
    ? visible
      ? "e" + (current[0] - 64)
      : undefined
    : preview
      ? "e" + (sample - 64)
      : undefined;
  function answer(note: number) {
    if (explore || finished || playing) {
      return;
    }
    if (harmony) {
      const attempt = [...pending.current, note];
      const match = task.choices.find(
        (name) => chords[name].join() === attempt.join(),
      );
      if (match) {
        setStrings([]);
        onAnswer(match);
        return;
      }
      const partial = task.choices.some((name) =>
        attempt.every((pitch, i) => chords[name][i] === pitch),
      );
      setStrings(
        partial
          ? attempt
          : task.choices.some((name) => chords[name][0] === note)
            ? [note]
            : [],
      );
      return;
    }
    if (index === 1) {
      if (first === null) {
        setFirst(note);
        return;
      }
      onAnswer(first === note ? "Same" : first < note ? "Up" : "Down");
      setFirst(null);
      return;
    }
    const value =
      index === 0
        ? task.choices[task.samples.findIndex((group) => group[0] === note)]
        : String(note - 64);
    if (task.choices.includes(value)) {
      onAnswer(value);
    }
  }
  return (
    <>
      <div className="library">
        <button aria-pressed={watch} onClick={() => setWatch(!watch)}>
          {watch ? "Switch to ear only" : "Follow playback"}
        </button>
        {!harmony && (
          <button
            aria-pressed={explore}
            onClick={() => {
              setExplore(!explore);
              setFirst(null);
            }}
          >
            {explore ? "Answer on guitar" : "Explore freely"}
          </button>
        )}
      </div>
      {harmony && symbol && (
        <ChordShapePicker
          symbol={symbol}
          original={placesForFrets(chordAt(symbol, 0).frets)}
          controls={controls}
        />
      )}
      <Instrument
        symbol={harmony ? symbol : undefined}
        voicing={
          harmony && symbol
            ? selectedShape(symbol, controls.preferences)
            : undefined
        }
        positions={harmony ? [] : positions}
        focus={harmony ? undefined : focus}
        active={playing && visible ? current : []}
        onPick={answer}
      />
      {harmony && strings.length > 0 && !finished && (
        <small>
          {strings.length} strings picked · Continue toward the thin e.
        </small>
      )}
      <small>
        {harmony
          ? "Tap a speaker below to see the shape. To answer, pick its dots from the thickest sounding string to the thinnest, or tap the chord name."
          : explore
            ? "Free play is on. Tap Answer on guitar to score notes again."
            : index === 1
              ? first === null
                ? "Play two pitches to answer Up, Down or Same."
                : "Play your second pitch."
              : "After playback, tap the blue positions in order to answer. Other pitches are free to explore."}{" "}
        {watch
          ? "Switch to ear only to hide playback cues."
          : "Press Follow playback to see the notes."}
      </small>
    </>
  );
}
