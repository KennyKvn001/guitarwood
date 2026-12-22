// Copyright 2026 Earwood
import React from "react";
import { Check, Headphones, Play, RotateCcw } from "lucide-react";
import { marker } from "@app/common/music/arrangements";
import {
  MatchStep,
  matchFrets,
  openingPositions,
} from "@app/common/music/matchNotes";
import { Instrument } from "@app/components/Instrument";
import { Listener } from "@app/components/Listener";
import { getTranslation as t } from "@app/i18n";
import { useNoteMatch } from "@app/views/songTeacher/useNoteMatch";
import "@app/themes/noteTrainer.css";

const singleString = matchFrets.map((fret) => "e" + fret);
const bothStrings = openingPositions.map(marker);
const firstPosition = [bothStrings[0]];

interface NoteTrainerProps {
  step: MatchStep;
  onComplete: () => void;
}

function coachMessage(step: MatchStep, match: ReturnType<typeof useNoteMatch>) {
  if (step === MatchStep.Explore) {
    if (match.positions.length === openingPositions.length) {
      return t("msgMatchBoth");
    }
    return t(match.positions.length ? "msgMatchOther" : "msgMatchTryBoth");
  }
  if (match.passed) {
    return t("msgMatchPassed");
  }
  if (match.playing) {
    return t("msgMatchPlaying");
  }
  if (step === MatchStep.Listen) {
    return t("msgMatchHum");
  }
  return (
    match.feedback ||
    t(match.phase === "ready" ? "msgMatchReady" : "msgMatchFind")
  );
}

export function NoteTrainer({ step, onComplete }: Readonly<NoteTrainerProps>) {
  const match = useNoteMatch(step);
  const listen = step === MatchStep.Listen;
  const explore = step === MatchStep.Explore;
  const next = match.blind && match.matched;
  const replay = !next && match.phase !== "ready";
  const positions = listen
    ? firstPosition
    : explore
      ? bothStrings
      : match.blind
        ? []
        : singleString;
  const idleMessage =
    match.phase === "ready"
      ? t("msgMatchMicReady")
      : match.matched
        ? t("msgMatchMicWait")
        : undefined;
  return (
    <div className="desk noteTrainer">
      <div className="noteTransport">
        {match.passed ? (
          <button className="next" onClick={onComplete}>
            <Check size={18} /> {t("finish")}
          </button>
        ) : (
          <button
            className="next"
            disabled={match.playing}
            onClick={match.handlePlay}
          >
            {match.playing ? (
              <Headphones size={17} />
            ) : replay ? (
              <RotateCcw size={17} />
            ) : (
              <Play size={17} fill="currentColor" />
            )}
            {t(
              match.playing
                ? "msgMatchPlaying"
                : next
                  ? "msgMatchNext"
                  : replay
                    ? "msgMatchReplay"
                    : "msgMatchPlayNote",
            )}
          </button>
        )}
        <b role="status">{coachMessage(step, match)}</b>
        {match.challenge && (
          <div
            className="noteProgress"
            role="progressbar"
            aria-label={t("msgChallengeStep")}
            aria-valuemin={0}
            aria-valuemax={matchFrets.length}
            aria-valuenow={match.count}
          >
            <small>{t("msgMatchCount")(match.count, matchFrets.length)}</small>
            <div aria-hidden="true">
              {matchFrets.map((fret, index) => (
                <span
                  key={fret}
                  className={index < match.count ? "earned" : ""}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <Instrument
        noteMode={match.blind ? "earOnly" : "guided"}
        positions={positions}
        grip={
          explore
            ? openingPositions.filter(
                (place) => !match.positions.includes(place),
              )
            : undefined
        }
        focus={
          listen || (step === MatchStep.Match && match.matched)
            ? firstPosition[0]
            : undefined
        }
        onPick={match.handlePick}
      />
      {!listen && !explore && !match.passed && (
        <Listener
          sounds={match.sounds}
          idleMessage={idleMessage}
          playing={match.playing}
          finished={match.matched}
          onMatch={match.handleMatch}
        />
      )}
    </div>
  );
}
