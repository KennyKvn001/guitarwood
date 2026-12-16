// Copyright 2026 Earwood
import React from "react";
import { Ear, Check, Volume2, ChevronLeft, ChevronRight } from "lucide-react";
import { names } from "@app/common/music/backing";
import { getTranslation as t } from "@app/i18n/songText";
import {
  family,
  guitarTones,
  chordTones,
  chordAtBeat,
  label,
  counts,
  pickPlace,
  division,
  type Phrase,
} from "@app/views/mySong/songDraft";
import {
  pitchClass,
  type Harmony,
  type SliceHints,
  type Quality,
} from "@app/views/mySong/songAnalysis";
import { pitch, noteName, placeLabel } from "@app/common/music/arrangements";
const chordColors = [
  { quality: "minor", altered: "dim" },
  { quality: "major", altered: "aug" },
  { quality: "major", suspension: 2 },
  { quality: "major", suspension: 4 },
  { quality: "major", seventh: "minor" },
  { quality: "major", seventh: "major" },
  { quality: "minor", seventh: "minor" },
] as const;
interface HarmonyChoicesProps {
  keyStep: boolean;
  guess?: Harmony | null;
  currentKey: Harmony | null;
  bar: Phrase;
  beat: number;
  onTry: (choice: Harmony) => void;
  onKeep: () => void;
  onRemove: () => void;
  onBeat: (beat: number) => void;
  onRoot: () => void;
  onListen: () => void;
}
export function HarmonyChoices({
  keyStep,
  guess,
  currentKey,
  bar,
  beat,
  onTry,
  onKeep,
  onRemove,
  onListen,
  onBeat,
  onRoot,
}: Readonly<HarmonyChoicesProps>) {
  const choices = currentKey ? family(currentKey) : [];
  return (
    <>
      {!keyStep && (
        <div className="songActions chordBeats">
          {bar.changes.map((change, i) => {
            const harmony = chordAtBeat(bar, i);
            const beatLabel =
              t("oneBeat") + " " + (bar.meter === 6 ? 1 + i * 3 : i + 1);
            const chordLabel = change
              ? label(change)
              : harmony
                ? "→ " + label(harmony)
                : "–";
            return (
              <button
                key={i}
                aria-label={beatLabel + " " + chordLabel}
                aria-pressed={beat === i}
                onClick={() => onBeat(i)}
              >
                <small>{beatLabel}</small>
                <b>{chordLabel}</b>
              </button>
            );
          })}
          <button onClick={onListen}>
            <Volume2 size={16} />
            {t("playBeat")}
          </button>
        </div>
      )}
      <div className="songActions harmonyChoice">
        <select
          aria-label={t(keyStep ? "home" : "root")}
          value={guess?.root ?? ""}
          onChange={(event) =>
            onTry({
              root: Number(event.target.value),
              quality: guess?.quality ?? "major",
            })
          }
        >
          <option disabled value="">
            {t(keyStep ? "home" : "root")}
          </option>
          {names.map((name, i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
        {(["major", "minor"] as Quality[]).map((quality) => (
          <button
            key={quality}
            disabled={!guess}
            aria-pressed={
              guess?.quality === quality &&
              !guess.seventh &&
              !guess.suspension &&
              !guess.altered
            }
            onClick={() => {
              if (guess) {
                onTry({ root: guess.root, quality });
              }
            }}
          >
            {t(quality)}
          </button>
        ))}
        <button disabled={!guess} onClick={onRoot}>
          <Volume2 size={15} />
          {t("hearRoot")}
        </button>
        <button
          aria-label={t("listenShape")}
          title={t("listenShape")}
          disabled={!guess}
          onClick={() => {
            if (guess) {
              onTry(guess);
            }
          }}
        >
          <Volume2 size={16} />
          {guess
            ? guitarTones(guess)
                .map((note) => names[note])
                .join(" · ")
            : "—"}
        </button>
        <button className="next" disabled={!guess} onClick={onKeep}>
          <Check size={15} />
          {t(keyStep ? "keepKey" : "keepChord")}
          {guess ? " " + label(guess) : ""}
        </button>
        {!keyStep && bar.changes[beat] && (
          <button onClick={onRemove}>{t("clearChange")}</button>
        )}
      </div>
      {!keyStep && guess && (
        <details className="chordColors">
          <summary>
            {t("color")}
            {guess.seventh || guess.suspension || guess.altered
              ? " · " + label(guess)
              : ""}
          </summary>
          <div className="songActions">
            {chordColors.map((type) => {
              const choice = { root: guess.root, ...type };
              return (
                <button
                  key={label(choice)}
                  aria-pressed={label(guess) === label(choice)}
                  onClick={() => onTry(choice)}
                >
                  {label(choice)}
                </button>
              );
            })}
          </div>
          <p>
            {t("colorHelp")} {t("msgColorHelp")}
          </p>
        </details>
      )}
      {currentKey && !keyStep && (
        <div className="songActions family">
          <small>{t("family")}</small>
          {choices.map((value) => (
            <button
              key={label(value)}
              aria-pressed={guess ? label(value) === label(guess) : false}
              onClick={() => onTry(value)}
            >
              {label(value)}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
function compareMelody(place: string, notes: number[]) {
  if (!place) {
    return t("melodyFirst");
  }
  const chosen = pitchClass(pitch(place));
  return t(
    notes.some((note) => pitchClass(note) === chosen)
      ? "melodyAgrees"
      : "melodyDiffers",
  );
}
interface HintPanelProps {
  open: boolean;
  step: number;
  choices: Harmony[];
  guess?: Harmony | null;
  hints: SliceHints;
  melody: string;
  onTry: (choice: Harmony) => void;
  onNote: (place: string) => void;
  onToggle: () => void;
}
export function HintPanel({
  open,
  step,
  choices,
  guess,
  hints,
  melody,
  onTry,
  onNote,
  onToggle,
}: Readonly<HintPanelProps>) {
  const single = step === 3;
  const compare = single
    ? compareMelody(melody, hints.notes)
    : guess && choices[0]
      ? guess.root !== choices[0].root
        ? t("differs")
        : guess.quality === choices[0].quality &&
            !guess.seventh &&
            !guess.suspension &&
            !guess.altered
          ? t("agrees")
          : t("match")
      : "";
  return (
    <div className="hints">
      <div className="songActions">
        <button aria-pressed={open} onClick={onToggle}>
          <Ear size={16} />
          {t(open ? "hide" : "reveal")}
        </button>
        {!open ? (
          <small>{t("ear")}</small>
        ) : (
          <>
            <small>
              {t(single ? "melodyHint" : step === 1 ? "keyHint" : "chordHint")}
            </small>
            {single
              ? Array.from(new Set(hints.notes.map(pickPlace))).map((place) => (
                  <button key={place} onClick={() => onNote(place)}>
                    {placeLabel(place)}
                  </button>
                ))
              : choices.map((value) => (
                  <button key={label(value)} onClick={() => onTry(value)}>
                    {label(value)}
                  </button>
                ))}
            {step === 2 && hints.bass !== undefined && (
              <small>
                {t("lowPitch")} · {names[hints.bass]}
              </small>
            )}
          </>
        )}
      </div>
      {open && (
        <p>
          {!(single ? hints.notes.length : choices.length)
            ? t("noSignal")
            : compare || t("uncertain")}{" "}
          {single ? t("octave") : t("keyHelp")}
        </p>
      )}
    </div>
  );
}
interface MelodyChoicesProps {
  bar: Phrase;
  column: number;
  onColumn: (column: number) => void;
  onListen: () => void;
  onClear: () => void;
}
export function MelodyChoices({
  bar,
  column,
  onColumn,
  onListen,
  onClear,
}: Readonly<MelodyChoicesProps>) {
  const place = bar.melody[column];
  const previous = bar.melody.slice(0, column).filter(Boolean).at(-1);
  const chord = chordAtBeat(bar, Math.floor(column / division(bar.meter)));
  const movement = place && previous ? pitch(place) - pitch(previous) : 0;
  const fits =
    chord && place && chordTones(chord).includes(pitchClass(pitch(place)));
  return (
    <>
      <div className="songActions tuneCells">
        <button
          aria-label={t("prevNote")}
          disabled={column === 0}
          onClick={() => onColumn(column - 1)}
        >
          <ChevronLeft size={16} />
        </button>
        {counts(bar.meter).map((number, i) => (
          <button
            key={i}
            aria-label={
              (number === "&" ? Math.ceil(i / 2) + " &" : number) +
              " " +
              (bar.melody[i] ? noteName(bar.melody[i]) : "–")
            }
            aria-pressed={column === i}
            onClick={() => onColumn(i)}
          >
            <small>{number}</small>
            <b>{bar.melody[i] ? noteName(bar.melody[i]) : "–"}</b>
          </button>
        ))}
        <button
          aria-label={t("nextNote")}
          disabled={column === bar.melody.length - 1}
          onClick={() => onColumn(column + 1)}
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="songActions">
        <button onClick={onListen}>
          <Volume2 size={16} />
          {t("playSlice")}
        </button>
        <button disabled={!place} onClick={onClear}>
          {t("clear")}
        </button>
        <small>{place ? placeLabel(place) : t("emptyNote")}</small>
      </div>
      {place && (
        <p className="linkNotes">
          {previous
            ? movement === 0
              ? t("same") + " " + noteName(place)
              : noteName(previous) +
                " → " +
                noteName(place) +
                " · " +
                t(movement > 0 ? "up" : "down") +
                " " +
                Math.abs(movement) +
                " " +
                t("semitones")
            : t("first") + " " + noteName(place)}
          .{" "}
          {chord && (
            <>
              {noteName(place)} {t(fits ? "fits" : "outside")} {label(chord)}.{" "}
              {!fits && t("resolution")}
            </>
          )}
        </p>
      )}
    </>
  );
}
