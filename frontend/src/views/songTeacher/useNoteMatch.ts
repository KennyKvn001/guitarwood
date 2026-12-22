// Copyright 2026 Earwood
import { useCallback, useEffect, useMemo, useState } from "react";
import { play, stop } from "@app/common/audio/audio";
import { names } from "@app/common/music/backing";
import {
  MatchStep,
  openingNote,
  openingPositions,
  shuffledPitches,
} from "@app/common/music/matchNotes";
import { getTranslation as t } from "@app/i18n";

type Phase = "ready" | "playing" | "answering" | "matched";
const referenceSeconds = 0.9;
const highString = 1;

export function useNoteMatch(step: MatchStep) {
  const [pitches] = useState(shuffledPitches);
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("ready");
  const [feedback, setFeedback] = useState("");
  const [positions, setPositions] = useState<string[]>([]);
  const challenge = step === MatchStep.Challenge;
  const blind = challenge || step === MatchStep.Recognize;
  const target = blind ? pitches[index] : openingNote;
  const sounds = useMemo(() => [[target]], [target]);
  const matched = phase === "matched";
  const count = index + Number(matched);
  const passed = challenge && count === pitches.length;
  const playing = phase === "playing";

  useEffect(() => {
    if (!playing) {
      return;
    }
    const timer = window.setTimeout(
      () => setPhase("answering"),
      referenceSeconds * 1_000,
    );
    return () => {
      window.clearTimeout(timer);
      stop();
    };
  }, [playing]);

  const handlePlay = useCallback(() => {
    if (playing || passed) {
      return;
    }
    const next = matched && blind ? (index + 1) % pitches.length : index;
    setIndex(next);
    setPhase("playing");
    setFeedback("");
    play([[blind ? pitches[next] : openingNote]], referenceSeconds, false, [1]);
  }, [playing, passed, matched, blind, index, pitches]);

  // Both the mic and the fretboard can report the same note. Only a fresh
  // reference starts the next round, so repeated input can never add credit.
  const handleMatch = useCallback(() => {
    if (phase !== "answering") {
      return;
    }
    setPhase("matched");
    setFeedback(t("msgMatchCorrect")(names[target % names.length]));
  }, [phase, target]);

  const handlePick = useCallback(
    (note: number, string: number, fret: number) => {
      if (step === MatchStep.Explore) {
        const place = String(string) + fret;
        if (openingPositions.includes(place)) {
          setPositions((previous) => [...new Set([...previous, place])]);
        }
        return;
      }
      if (phase !== "answering" || step === MatchStep.Listen) {
        return;
      }
      if (!challenge && string !== highString) {
        setFeedback(t("msgMatchString"));
        return;
      }
      if (note === target) {
        handleMatch();
        return;
      }
      setFeedback(t(note < target ? "msgMatchHigher" : "msgMatchLower"));
    },
    [step, phase, challenge, target, handleMatch],
  );

  return {
    blind,
    challenge,
    count,
    passed,
    matched,
    playing,
    sounds,
    phase,
    feedback,
    positions,
    handlePlay,
    handlePick,
    handleMatch,
  };
}
