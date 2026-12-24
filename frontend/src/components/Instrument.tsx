// Copyright 2026 Earwood
import React, { useEffect, useMemo, useRef, useState } from "react";
import { names, tuning, chordAt, lastFret } from "@app/common/music/backing";
import {
  fretsForPlaces,
  type Barre,
  type ChordShape,
} from "@app/common/music/chordShapes";
import { getTranslation as t } from "@app/i18n";
import { play } from "@app/common/audio/audio";
const labels = ["E", "A", "D", "G", "B", "e"];
const strings = [5, 4, 3, 2, 1, 0];
const frets = Array.from({ length: lastFret + 1 }, (_, i) => i);
const mutedFret = -1;

function fretOnString(places: readonly string[] | undefined, string: number) {
  const place = places?.find(
    (value) => Number(value[0]) === tuning.length - string,
  );
  return place ? Number(place.slice(1)) : undefined;
}

interface InstrumentProps {
  symbol?: string;
  styleIndex?: number;
  shift?: number;
  active?: number[];
  positions?: string[];
  focus?: string;
  tones?: number[];
  palette?: number[];
  onPick?: (note: number, string: number, fret: number) => void;
  grip?: string[];
  chordShape?: readonly string[];
  voicing?: ChordShape;
  barre?: Barre;
  previewStrums?: boolean;
  correction?: string;
  assessment?: boolean;
  noteMode?: "guided" | "earOnly";
}
export function Instrument({
  symbol,
  shift = 0,
  styleIndex = -1,
  active = [],
  positions = [],
  focus,
  tones = [],
  palette = [],
  onPick,
  grip,
  chordShape,
  voicing,
  barre = voicing?.barre,
  previewStrums = false,
  correction,
  assessment,
  noteMode,
}: Readonly<InstrumentProps>) {
  const earOnly = noteMode === "earOnly";
  const layout = t(noteMode ? "msgMatchLayout" : "layout");
  const [tapped, setTapped] = useState(""),
    [showNames, setShowNames] = useState(false),
    [readout, setReadout] = useState("");
  const lastString = useRef<number | null>(null);
  const neck = useRef<HTMLDivElement>(null);
  const chord = useMemo(
    () =>
      symbol
        ? chordAt(
            symbol,
            shift,
            styleIndex,
            voicing && fretsForPlaces(voicing.places),
          )
        : undefined,
    [symbol, shift, styleIndex, voicing],
  );
  const strumFrets = useMemo(
    () =>
      tuning.map((_, string) => {
        // A lesson may highlight just one note. Only a full chord defines which strings to mute.
        const held = fretOnString(grip, string);
        if (held !== undefined) {
          return held;
        }
        if (chordShape?.length) {
          return fretOnString(chordShape, string) ?? mutedFret;
        }
        if (chord) {
          return chord.frets[string];
        }
        return frets.find((fret) => labels[string] + fret === focus) ?? 0;
      }),
    [grip, chordShape, chord, focus],
  );
  function highlight(string: number, fret: number, source: string) {
    const note = tuning[string] + shift + fret;
    setTapped(labels[string] + fret);
    setReadout(
      source +
        names[note % 12] +
        " · String " +
        (6 - string) +
        " · " +
        (fret ? "Fret " + fret : "Open"),
    );
  }
  useEffect(() => {
    function heard(event: Event) {
      const note = (event as CustomEvent<number>).detail;
      const string = strings.find(
        (i) => note >= tuning[i] + shift && note <= tuning[i] + shift + 12,
      );
      if (string !== undefined) {
        highlight(
          string,
          note - tuning[string] - shift,
          "Mic · Possible position · ",
        );
      }
    }
    window.addEventListener("earwood-pitch", heard);
    return () => window.removeEventListener("earwood-pitch", heard);
  }, [shift]);
  useEffect(() => {
    if (!tapped) {
      return;
    }
    const timer = setTimeout(() => setTapped(""), 650);
    return () => clearTimeout(timer);
  }, [tapped, readout]);
  useEffect(() => {
    const element = neck.current;
    if (!element || element.scrollWidth <= element.clientWidth) {
      return;
    }
    // Labels and open strings stay pinned. Center the fretted notes as a group.
    const dots = Array.from(
      element.querySelectorAll<HTMLElement>(".soundingNote:not(:nth-child(2))"),
    );
    if (!dots.length && (grip?.length || chord || chordShape?.length)) {
      dots.push(
        ...element.querySelectorAll<HTMLElement>(
          ".shapeDot:not(:nth-child(2))",
        ),
      );
    }
    if (!dots.length) {
      return;
    }
    const box = element.getBoundingClientRect();
    const pinned =
      element.querySelector(".wire > :nth-child(2)")?.getBoundingClientRect()
        .right ?? box.left;
    const positions = dots.map((dot) => dot.getBoundingClientRect());
    const left = Math.min(...positions.map((dot) => dot.left));
    const right = Math.max(...positions.map((dot) => dot.right));
    if (left < pinned || right > box.right) {
      element.scrollLeft += (left + right - pinned - box.right) / 2;
    }
  }, [
    focus,
    chord,
    active.join(),
    grip?.join(),
    positions.join(),
    chordShape?.join(),
  ]);
  function pick(string: number, fret: number, previewOnly = false) {
    const note = tuning[string] + fret + shift;
    play([[note]], 0.94, true);
    highlight(string, fret, "");
    if (!previewOnly) {
      onPick?.(note, tuning.length - string, fret);
    }
  }
  function strum(string: number) {
    const fret = strumFrets[string];
    if (fret >= 0) {
      pick(string, fret, previewStrums);
    }
  }
  function sweep(event: React.PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    const string =
      5 -
      Math.max(
        0,
        Math.min(
          5,
          Math.floor(((event.clientY - bounds.top) * 6) / bounds.height),
        ),
      );
    const last = lastString.current;
    if (last === null) {
      strum(string);
    } else if (last !== string) {
      const direction = Math.sign(string - last);
      for (
        let cursor = last + direction;
        cursor !== string + direction;
        cursor += direction
      ) {
        strum(cursor);
      }
    }
    lastString.current = string;
  }
  return (
    <div className="instrument">
      {!earOnly && (
        <div className="between">
          <b>{chord ? chord.name + " · " + chord.shape : t("fretboard")}</b>
          <div className="keyLabels">
            <small>{t("marked")}</small>
            {positions.length > 0 && (
              <small>{t(noteMode ? "msgMatchPositions" : "positions")}</small>
            )}
          </div>
          <button
            aria-pressed={showNames}
            onClick={() => setShowNames(!showNames)}
          >
            {t("names")}
          </button>
          {chord && (
            <button
              onClick={() =>
                play(
                  [chord.pitches],
                  1,
                  true,
                  undefined,
                  0,
                  1,
                  false,
                  undefined,
                  0.036,
                )
              }
            >
              {t("msgHearChord")}
            </button>
          )}
        </div>
      )}
      {shift > 0 && (
        <small>
          Capo at fret {shift}. Clamp all six strings there and count from the
          clamp.
        </small>
      )}
      <div className="guitarBody">
        <div className="scrollNeck" ref={neck}>
          <div className="wood">
            <div className="wire numbers">
              <span />
              {frets.map((n) => (
                <span key={n}>{n}</span>
              ))}
            </div>
            {strings.map((string) => {
              const finger =
                chord?.frets[string] ?? fretOnString(chordShape, string);
              const moving =
                chord?.movement?.string === string
                  ? chord.movement.fret
                  : undefined;
              const returning =
                chord?.ornament?.string === string
                  ? chord.ornament.fret
                  : undefined;
              return (
                <div className="wire" key={string}>
                  <button
                    className="openString"
                    aria-label={"Play open string " + (6 - string)}
                    onClick={() => pick(string, 0)}
                  >
                    {labels[string]}
                  </button>
                  {frets.map((fret) => {
                    const note = tuning[string] + shift + fret,
                      place = labels[string] + fret;
                    const chosen = finger === fret || positions.includes(place);
                    const lit =
                      (!earOnly && !assessment && tapped === place) ||
                      focus === place ||
                      (grip
                        ? grip.includes(String(6 - string) + fret)
                        : (chosen || moving === fret || returning === fret) &&
                          active.includes(note));
                    const color =
                      correction === place
                        ? "missedPitch"
                        : lit
                          ? "soundingNote"
                          : chosen
                            ? "shapeDot"
                            : moving === fret
                              ? "extra"
                              : tones.includes(note % 12)
                                ? "landing"
                                : palette.includes(note % 12)
                                  ? "passing"
                                  : "";
                    const muted =
                      fret === 0 && strumFrets[string] === mutedFret;
                    const number = tuning.length - string;
                    const barred =
                      barre &&
                      barre.fret === fret &&
                      number <= barre.from &&
                      number >= barre.to;
                    const title =
                      "String " +
                      (6 - string) +
                      ", fret " +
                      fret +
                      ", " +
                      names[note % 12];
                    return (
                      <button
                        key={fret}
                        title={title}
                        aria-label={title}
                        data-chord={finger === fret}
                        className={"pluck " + color}
                        onClick={() => pick(string, fret)}
                      >
                        {barred && (
                          <i
                            aria-hidden="true"
                            className={
                              "barreFinger" +
                              (number === barre.to
                                ? " start"
                                : number === barre.from
                                  ? " end"
                                  : "")
                            }
                          />
                        )}
                        <span>
                          {muted && !lit
                            ? "×"
                            : color || (!earOnly && showNames)
                              ? names[note % 12]
                              : ""}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
        {!noteMode && (
          <div
            className="soundhole"
            onPointerDown={(event) => {
              lastString.current = null;
              event.currentTarget.setPointerCapture(event.pointerId);
              sweep(event);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                sweep(event);
              }
            }}
            onLostPointerCapture={() => {
              lastString.current = null;
            }}
          >
            {strings.map((string) => (
              <button
                key={string}
                aria-label={
                  t("msgStrumString") + " " + (tuning.length - string)
                }
                title={
                  strumFrets[string] === mutedFret
                    ? t("msgMutedString")
                    : undefined
                }
                className={strumFrets[string] === mutedFret ? "skipString" : ""}
                onClick={(event) => {
                  if (!event.detail) {
                    strum(string);
                  }
                }}
              />
            ))}
          </div>
        )}
      </div>
      <small aria-live="polite">
        {assessment || earOnly ? layout : readout || layout}
      </small>
      {chord && <small>{t("msgBlueShape")}</small>}
    </div>
  );
}
