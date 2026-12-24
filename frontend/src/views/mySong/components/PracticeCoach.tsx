// Copyright 2026 Earwood
import React, { useCallback, useMemo, useState } from "react";
import {
  Mic,
  MicOff,
  RotateCcw,
  Volume2,
  Check,
  ArrowRight,
  Headphones,
} from "lucide-react";
import { Instrument } from "@app/components/Instrument";
import { ChordShapePicker } from "@app/components/ChordShapePicker";
import type { ShapeControls } from "@app/hooks/useChordShapes";
import { selectedShape } from "@app/common/music/chordShapes";
import { ScoreTab } from "@app/views/songTeacher/components/ScoreTab";
import { play } from "@app/common/audio/audio";
import { getTranslation as t } from "@app/i18n/songText";
import {
  marker,
  counts,
  positionsText,
  chordAtBeat,
  chordShape,
  label,
  division,
  type Row,
  type Phrase,
} from "@app/views/mySong/songDraft";
import { pitch, placeLabel, Piece } from "@app/common/music/arrangements";
import {
  buildTargets,
  needsSeparateCheck,
  comparePluck,
  noteLabel,
  type Correction,
  type PracticePart,
} from "@app/views/mySong/practice";
import { usePracticeMic } from "@app/views/mySong/usePracticeMic";
import type { SongPlayer } from "@app/views/mySong/useSongPlayer";

const parts: PracticePart[] = ["melody", "bass", "chords", "full"];
const partText = {
  melody: "melody",
  bass: "bass",
  chords: "coachChords",
  full: "coachFull",
} as const;
interface PracticeCoachProps {
  controls: ShapeControls;
  row: Row;
  bar: Phrase;
  original: Phrase;
  index: number;
  part: PracticePart;
  player: SongPlayer;
  onPart: (part: PracticePart) => void;
  onEdit: () => void;
  onNext?: () => void;
}
interface Miss {
  index: number;
  fix: Correction;
}
function fixText(fix: Correction) {
  if (fix.heard === undefined || fix.distance === undefined) {
    return t("missedString") + " " + placeLabel(fix.place);
  }
  const distance = Math.abs(fix.distance);
  const shift =
    fix.possible?.[0] === fix.place[0]
      ? [
          t(fix.distance > 0 ? "higher" : "lower"),
          distance,
          t(distance === 1 ? "fret" : "frets"),
          t("moveEnd"),
          fix.place[0],
        ].join(" ")
      : t("possible");
  return (
    t("wrong") +
    " " +
    noteLabel(fix.heard) +
    ". " +
    shift +
    " · " +
    placeLabel(fix.place) +
    "."
  );
}
function countLabel(bar: Phrase, column: number) {
  const count = counts(bar.meter)[column];
  return count === "&" ? Math.ceil(column / 2) + " " + t("countAnd") : count;
}
export function PracticeCoach(props: Readonly<PracticeCoachProps>) {
  const { player, part, onPart, bar, original } = props;
  const [separate, setSeparate] = useState(true);
  const chords = part === "chords" || part === "full";
  const draft =
    (part !== "melody" && original.changes !== bar.changes) ||
    (part !== "bass" && part !== "chords" && original.melody !== bar.melody);
  return (
    <div className="practiceCoach">
      <div className="songActions choosePractice" aria-label={t("coachLayers")}>
        {parts.map((choice) => (
          <button
            key={choice}
            aria-pressed={part === choice}
            onClick={() => onPart(choice)}
          >
            {t(partText[choice])}
          </button>
        ))}
        {chords && (
          <select
            value={separate ? "single" : "group"}
            aria-label={t("pluckMode")}
            onChange={(event) => {
              player.pause();
              setSeparate(event.target.value === "single");
            }}
          >
            <option value="single">{t("split")}</option>
            <option value="group">{t("simultaneous")}</option>
          </select>
        )}
        <button className="editPractice" onClick={props.onEdit}>
          {t("editBar")}
        </button>
      </div>
      <p className="practiceOrigin">
        {t(draft ? "practiceGuess" : "practiceSaved")}
      </p>
      <PlayThrough
        key={
          part +
          separate +
          props.row.map((cell) => cell.places.join()).join("|")
        }
        {...props}
        split={!chords || separate}
      />
    </div>
  );
}
interface PlayThroughProps extends PracticeCoachProps {
  split: boolean;
}
function PlayThrough({
  controls,
  row,
  bar,
  index,
  player,
  part,
  split,
  onNext,
}: Readonly<PlayThroughProps>) {
  const all = useMemo(() => buildTargets(row, split), [row, split]);
  const [review, setReview] = useState<number[]>();
  const targets = useMemo(
    () => (review ? review.map((i) => all[i]) : all),
    [review, all],
  );
  const [position, setPosition] = useState(0);
  const [fix, setFix] = useState<Correction | null>(null);
  const [misses, setMisses] = useState<Miss[]>([]);
  const [tapped, setTapped] = useState<number[]>([]);
  const target = targets[position];
  const complete = !target;
  const checkNotes = useCallback(
    (notes: number[]) => {
      if (!target) {
        return;
      }
      const mistake = comparePluck(target.places, notes);
      setTapped([]);
      setFix(mistake);
      if (mistake) {
        setMisses((old) =>
          old.some((item) => item.index === position)
            ? old
            : [...old, { index: position, fix: mistake }],
        );
        return;
      }
      setPosition(position + 1);
    },
    [position, target],
  );
  const mic = usePracticeMic({
    group: (target?.places.length ?? 0) > 1,
    paused: Boolean(player.mode),
    complete,
    onPluck: checkNotes,
  });
  const handleTap = useCallback(
    (note: number) => {
      if (!target || mic.enabled) {
        return;
      }
      player.pause();
      const batch = [...new Set([...tapped, note])];
      if (
        batch.length < target.places.length &&
        target.places.some((place) => pitch(place) === note)
      ) {
        setTapped(batch);
        setFix(null);
        return;
      }
      checkNotes(batch);
    },
    [checkNotes, tapped, player.pause, mic.enabled, target],
  );
  const handlePreview = useCallback(
    (column: number) => {
      player.pause();
      const notes = row[column].places.map(pitch);
      if (notes.length) {
        play([notes], 0.95, true, undefined, 0, 1, false, undefined, 0);
      }
    },
    [player.pause, row],
  );
  function repeat(missedOnly: boolean) {
    player.pause();
    setReview(
      missedOnly
        ? misses.map((miss) => review?.[miss.index] ?? miss.index)
        : undefined,
    );
    setFix(null);
    setPosition(0);
    setMisses([]);
    setTapped([]);
  }
  const key = mic.state;
  const micStatus =
    key === "waiting"
      ? t("permission")
      : key === "blocked"
        ? t("micBlocked")
        : key === "missing"
          ? t("micMissing")
          : key === "paused"
            ? t("waiting")
            : key === "listening"
              ? t("listening")
              : t("micHint");
  const preview =
    player.mode === "guitar" ||
    player.mode === "bar" ||
    player.mode === "compare";
  const column = preview ? player.frame.column : (target?.column ?? 0);
  const chord =
    part === "chords"
      ? chordAtBeat(bar, Math.floor(column / division(bar.meter)))
      : null;
  const active = preview
    ? (row[column]?.places ?? [])
    : (target?.places.filter((place) => !tapped.includes(pitch(place))) ?? []);
  const correction = preview ? undefined : fix?.possible;
  const overlap = Boolean(
    target && !split && needsSeparateCheck(row[target.column].places),
  );
  if (!targets.length) {
    return <p>{t("practiceEmpty")}</p>;
  }
  return (
    <>
      <div className="coachActions songActions">
        {!complete && (
          <button
            className="next micStart"
            aria-pressed={mic.enabled}
            onClick={() => {
              player.pause();
              setTapped([]);
              mic.handleToggle();
            }}
          >
            {mic.enabled ? <MicOff size={16} /> : <Mic size={16} />}
            {t(mic.enabled ? "endMic" : "startMic")}
          </button>
        )}
        <button onClick={() => player.start("guitar")}>
          <Headphones size={15} />
          {t(player.mode === "guitar" ? "pause" : "coachPreview")}
        </button>
        {target && (
          <button
            onClick={() => {
              player.pause();
              play(
                [target.places.map(pitch)],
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
            <Volume2 size={15} />
            {t("playTarget")}
          </button>
        )}
        {fix?.heard !== undefined && fix.heard >= 40 && (
          <button
            onClick={() => {
              if (fix.heard !== undefined) {
                player.pause();
                play([[fix.heard], [pitch(fix.place)]], 0.8);
              }
            }}
          >
            {t("playFix")}
          </button>
        )}
        <button onClick={() => repeat(false)}>
          <RotateCcw size={14} />
          {t(complete ? "repeatDrill" : "resetDrill")}
        </button>
      </div>
      {target && (
        <div className="microphoneLine" role="status">
          {mic.enabled && (
            <meter aria-label={t("liveInput")} value={mic.level} max={1} />
          )}
          {micStatus}
        </div>
      )}
      <div
        className={
          "practiceCard " + (complete ? "complete" : fix ? "hasMiss" : "")
        }
      >
        <div className="between">
          <label>
            {t("bar")} {index + 1}
            {target &&
              " · " + t("count") + " " + countLabel(bar, target.column)}
          </label>
          <b>
            {position} / {targets.length}
          </b>
        </div>
        <div className="noteTrail">
          {targets.map((item, i) => (
            <i
              key={i}
              className={
                i < position ? "matched" : i === position ? "current" : ""
              }
              title={positionsText(item.places)}
            />
          ))}
        </div>
        <div aria-live="polite">
          {target ? (
            <>
              <b>
                {position > 0 && !fix && <Check size={15} />} {t("target")}{" "}
                {positionsText(target.places)}
              </b>
              {fix ? (
                <p className="fix">
                  {fixText(fix)} {fix.possible && t("red")}
                </p>
              ) : (
                <p>
                  {overlap
                    ? t("overlap")
                    : part === "chords" || part === "full"
                      ? t(
                          !split
                            ? mic.enabled
                              ? "togetherHelp"
                              : "tapOnly"
                            : part === "chords"
                              ? "chordDrill"
                              : "fullDrill",
                        )
                      : t("muteFirst")}
                </p>
              )}
            </>
          ) : (
            <>
              <b>
                {t(review ? "completeReview" : "completeBar")} ·{" "}
                {targets.length - misses.length}/{targets.length} {t("firstGo")}
              </b>
              {!misses.length && <p>{t("clean")}</p>}
              {misses.map((miss) => (
                <p key={miss.index}>
                  {t("count")} {countLabel(bar, targets[miss.index].column)} ·{" "}
                  {fixText(miss.fix)}
                </p>
              ))}
            </>
          )}
        </div>
        {complete && (
          <div className="songActions">
            {misses.length > 0 && (
              <button onClick={() => repeat(true)}>{t("retryMissed")}</button>
            )}
            {onNext && (
              <button className="next" onClick={onNext}>
                {t("practiceNext")}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        )}
      </div>
      {chord && (
        <ChordShapePicker
          symbol={label(chord)}
          original={chordShape(chord)}
          defaultLabel="msgCompactShape"
          controls={controls}
          onChange={player.pause}
        />
      )}
      <Instrument
        assessment
        grip={active}
        chordShape={chord ? chordShape(chord, controls.preferences) : undefined}
        barre={
          chord
            ? selectedShape(label(chord), controls.preferences)?.barre
            : undefined
        }
        active={active.map(pitch)}
        correction={correction ? marker(correction) : undefined}
        positions={row.flatMap((cell) => cell.places).map(marker)}
        onPick={handleTap}
      />
      <ScoreTab
        row={row}
        piece={Piece.Notebook}
        column={column}
        hidden={false}
        labels={counts(bar.meter)}
        onPreview={handlePreview}
      />
      <p className="linkNotes">
        {t("micScope")} {t("readout")}
      </p>
    </>
  );
}
