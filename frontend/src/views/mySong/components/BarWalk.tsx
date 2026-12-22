// Copyright 2026 Earwood
import React, { useMemo } from "react";
import { ChevronDown, BookOpen, Check, Volume2, Music2 } from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import { clock } from "@app/views/mySong/components/SongTransport";
import { noteMotion, hasMusic, barAdvice } from "@app/views/mySong/barGuide";
import {
  arrangePhrase,
  chordShape,
  counts,
  division,
  label,
  positionsText,
  type Phrase,
} from "@app/views/mySong/songDraft";
import { pitch, noteName, placeLabel } from "@app/common/music/arrangements";
import type { Harmony } from "@app/views/mySong/songAnalysis";
import { play } from "@app/common/audio/audio";
import type { ShapePreferences } from "@app/common/music/chordShapes";

interface BarWalkProps {
  preferences: ShapePreferences;
  video: boolean;
  original: Phrase;
  previous?: Phrase;
  guided: Phrase;
  home: Harmony | null;
  step: number;
  index: number;
  exact: boolean;
  open: boolean;
  onToggle: () => void;
  onSave: () => void;
  onShow: (column: number, places: string[], harmony?: Harmony) => void;
  onListen: (column: number, width: number) => void;
}
interface Example {
  column: number;
  places: string[];
  harmony?: Harmony;
  tip: string;
}
function motionText(bar: Phrase, column: number) {
  const movement = noteMotion(bar, column);
  if (movement === undefined) {
    return t("starts");
  }
  if (!movement) {
    return t("sameNote");
  }
  return [
    t(movement > 0 ? "higherBy" : "lowerBy"),
    Math.abs(movement),
    t(Math.abs(movement) === 1 ? "fret" : "frets"),
  ].join(" ");
}
function examples(
  bar: Phrase,
  step: number,
  home: Harmony | null,
  preferences: ShapePreferences,
): Example[] {
  if (step === 0) {
    return [];
  }
  if (step === 1) {
    return home
      ? [
          {
            column: 0,
            places: chordShape(home, preferences),
            harmony: home,
            tip: t("hearRoot"),
          },
        ]
      : [];
  }
  if (step === 2) {
    return bar.changes.flatMap((harmony, beat) => {
      if (!harmony) {
        return [];
      }
      const places = chordShape(harmony, preferences);
      return [
        {
          column: beat * division(bar.meter),
          places,
          harmony,
          tip: t("thumb") + " · " + placeLabel(places[0]),
        },
      ];
    });
  }
  if (step === 3) {
    return bar.melody.flatMap((place, column) =>
      place ? [{ column, places: [place], tip: motionText(bar, column) }] : [],
    );
  }
  return arrangePhrase(bar, "full").flatMap((cell, column) =>
    cell.places.length
      ? [
          {
            column,
            places: cell.places,
            tip:
              cell.places.length > 1
                ? t("shared")
                : cell.bass.length
                  ? t("thumb")
                  : cell.places[0][0] === "1"
                    ? t("ring")
                    : cell.places[0][0] === "2"
                      ? t("middle")
                      : t("index"),
          },
        ]
      : [],
  );
}
export function BarWalk({
  preferences,
  video,
  original,
  previous,
  guided,
  home,
  step,
  index,
  exact,
  open,
  onToggle,
  onSave,
  onShow,
  onListen,
}: Readonly<BarWalkProps>) {
  const unit = division(guided.meter);
  const count = counts(guided.meter);
  const canSave =
    (guided.changes !== original.changes && guided.changes.some(Boolean)) ||
    (guided.melody !== original.melody && guided.melody.some(Boolean));
  const list = useMemo(
    () => examples(guided, step, home, preferences),
    [guided, home, step, preferences],
  );
  const advice = useMemo(
    () => barAdvice(guided, home, previous),
    [guided, home, previous],
  );
  const keyLesson = home
    ? [
        t("localHome"),
        label(home) +
          " · " +
          placeLabel(chordShape(home, preferences)[0]) +
          ".",
        t("keyCompare"),
      ].join(" ")
    : t(video ? "videoHome" : "noHome");
  const description = [
    [
      t("listenFor"),
      clock(guided.start),
      t("until"),
      clock(guided.end) + ".",
      t("tapCount"),
      count.join(" ") + ".",
      t("steady"),
    ].join(" "),
    keyLesson,
    t("chordLesson"),
    t("leadLesson"),
    t("fingerLesson"),
  ];
  return (
    <div className="barWalk">
      <button className="walkToggle" aria-expanded={open} onClick={onToggle}>
        <BookOpen size={16} />
        {t("barLesson")} {index + 1}
        <ChevronDown size={15} />
      </button>
      {open && (
        <div className="walkContent">
          <p>
            {advice[step] && <b>{advice[step]} </b>}
            {description[step]} {video && step === 0 && t("videoStart")}
          </p>
          {step === 0 ? (
            <div className="walkBeats">
              {guided.changes.map((_, beat) => (
                <button key={beat} onClick={() => onListen(beat * unit, unit)}>
                  <Volume2 size={14} />
                  {t("oneBeat")} {count[beat * unit]}
                  <small>{clock(timeAtBeat(beat))}</small>
                </button>
              ))}
            </div>
          ) : (
            <div className="walkNotes">
              {list.map((example) => {
                const { column, places, harmony, tip } = example;
                const countName =
                  count[column] === "&"
                    ? Math.ceil(column / 2) + " &"
                    : count[column];
                const name = harmony
                  ? label(harmony)
                  : places.map(noteName).join(" + ");
                return (
                  <button
                    key={column}
                    onClick={() => {
                      onShow(column, places, harmony);
                      play(
                        [places.map(pitch)],
                        0.9,
                        true,
                        undefined,
                        0,
                        1,
                        false,
                        undefined,
                        0,
                      );
                    }}
                  >
                    <span>
                      <Volume2 size={13} />
                      {step === 1 ? t("home") : t("count") + " " + countName}
                    </span>
                    <b>{name}</b>
                    <small>{positionsText(places)}</small>
                    <small>{tip}</small>
                  </button>
                );
              })}
            </div>
          )}
          {step > 1 && !list.length && (
            <p>
              {video
                ? t(
                    step === 2
                      ? "videoChord"
                      : step === 3
                        ? "videoNote"
                        : "videoArrange",
                  )
                : t("noGuide")}
            </p>
          )}
          {exact && index === 0 && !hasMusic(original) && (
            <p>{t("demoSteps")[step]}</p>
          )}
          {step !== 0 && (
            <div className="walkFoot">
              <small>
                {t(
                  video
                    ? "videoSource"
                    : !canSave
                      ? "fromSaved"
                      : exact
                        ? "fromDemo"
                        : "estimate",
                )}{" "}
                · {t(step === 1 ? "checkFirst" : "guideNotice")}
              </small>
              {canSave ? (
                <button className="next" onClick={onSave}>
                  <Music2 size={14} />
                  {t("useBar")}
                </button>
              ) : (
                hasMusic(original) && (
                  <b>
                    <Check size={14} />
                    {t("guideAdded")}
                  </b>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
  function timeAtBeat(beat: number) {
    return (
      guided.start +
      (beat * (guided.end - guided.start)) / guided.changes.length
    );
  }
}
