// Copyright 2026 Earwood
import React, { useState, useEffect } from "react";
import {
  ArrowRight,
  ArrowLeft,
  Minus,
  Plus,
  Volume2,
  RotateCcw,
  Check,
  Ear,
} from "lucide-react";
import { Instrument } from "@app/components/Instrument";
import { compareStrings, stop } from "@app/common/audio/audio";
import { pitch, noteName } from "@app/common/music/arrangements";
import { getTranslation as t } from "@app/i18n";

export const tuningPairs = [
  ["65", "50"],
  ["55", "40"],
  ["45", "30"],
  ["34", "20"],
  ["25", "10"],
];
const detunings = [-35, -25, -20, 15, 25, 35];
const stepSize = 5;
const limit = 60;
function challenge() {
  return detunings[Math.floor(Math.random() * detunings.length)];
}
interface EarExerciseProps {
  note: number;
}
function EarExercise({ note }: Readonly<EarExerciseProps>) {
  const [offset, setOffset] = useState(challenge),
    [answer, setAnswer] = useState("");
  useEffect(() => stop, []);
  function handleAdjust(next: number) {
    setOffset(next);
    setAnswer("");
    compareStrings(note, next);
  }
  function handleCheck() {
    compareStrings(note, offset);
    setAnswer(t(offset < 0 ? "flat" : offset > 0 ? "sharp" : "correct"));
  }
  return (
    <div className="earDrill">
      <label>
        <Ear size={16} />
        {t("optional")}
      </label>
      <h2>{t("tuningExercise")}</h2>
      <p>{t("drill")}</p>
      <div className="library">
        <button className="next" onClick={() => compareStrings(note, offset)}>
          <Volume2 size={17} />
          {t("compare")}
        </button>
        <button
          disabled={offset <= -limit}
          onClick={() => handleAdjust(offset - stepSize)}
        >
          <Minus size={16} />
          {t("lower")}
        </button>
        <button
          disabled={offset >= limit}
          onClick={() => handleAdjust(offset + stepSize)}
        >
          <Plus size={16} />
          {t("higher")}
        </button>
        <button onClick={handleCheck}>
          <Check size={16} />
          {t("check")}
        </button>
        <button onClick={() => handleAdjust(challenge())}>
          <RotateCcw size={15} />
          {t("newPair")}
        </button>
      </div>
      <b role="status">{answer || t("drillHint")}</b>
    </div>
  );
}
function describe(place: string) {
  return (
    t("string") +
    " " +
    place[0] +
    " · " +
    (place[1] === "0"
      ? t("open") + " " + noteName(place)
      : t("fret") + " " + place[1])
  );
}
interface TuneByEarProps {
  onBack: () => void;
}
export function TuneByEar({ onBack }: Readonly<TuneByEarProps>) {
  const [pair, setPair] = useState(0);
  const check = pair === tuningPairs.length;
  const [held, open] = tuningPairs[pair] ?? ["60", "10"];
  function handlePair(next: number) {
    setPair(next);
    window.scrollTo(0, 0);
  }
  return (
    <article className="tuningPage">
      <div className="between">
        <label>{t("intro")}</label>
        <button onClick={onBack}>
          <ArrowLeft size={16} />
          {t("back")}
        </button>
      </div>
      <h1>{t("tune")}</h1>
      <p>{t("tuneIntro")}</p>
      <div className="pairs">
        {tuningPairs.map(([first, second], i) => (
          <button
            key={first}
            aria-pressed={i === pair}
            onClick={() => handlePair(i)}
          >
            <small>
              {t("pair")} {i + 1}
            </small>
            {first[0]} → {second[0]} · {noteName(second)}
          </button>
        ))}
        <button
          aria-pressed={check}
          onClick={() => handlePair(tuningPairs.length)}
        >
          <Check size={18} />
          {t("review")}
        </button>
      </div>
      <div className="pairGuide">
        <div className="between">
          <h2>{check ? t("checkTuning") : t("tuneTitle")}</h2>
          <button
            className="next"
            onClick={() => handlePair(check ? 0 : pair + 1)}
          >
            {check
              ? t("again")
              : pair === tuningPairs.length - 1
                ? t("lastPair")
                : t("nextPair")}
            <ArrowRight size={15} />
          </button>
        </div>
        {check ? (
          <>
            <p>{t("checkBody")}</p>
            <b>
              {t("remember")} · {t("sequence")} &nbsp; {t("strings")}
            </b>
          </>
        ) : (
          <>
            <div className="targets">
              <div>
                <small>{t("reference")}</small>
                {describe(held)}
              </div>
              <ArrowRight size={20} />
              <div>
                <small>{t("adjustOnly")}</small>
                {describe(open)}
              </div>
            </div>
            <p>
              {t("tuneBody")} {held === "34" && <b>{t("exception")}</b>}
            </p>
          </>
        )}
        <Instrument grip={[held, open]} active={[pitch(held), pitch(open)]} />
      </div>
      <div className="advice">
        <div>
          <h3>{t("match")}</h3>
          <p>{t("matchBody")}</p>
        </div>
        <div>
          <h3>{t("adjust")}</h3>
          <p>{t("adjustBody")}</p>
        </div>
      </div>
      {!check && <EarExercise key={pair} note={pitch(open)} />}
      <div className="sources">
        <a href="https://www.classicalguitarcorner.com/wp-content/uploads/Tuning-a-Guitar-By-Ear.pdf">
          {t("tuningSource")}
        </a>
        <a href="https://www.fender.com/articles/setup/7-tuning-tips">
          {t("pegsSource")}
        </a>
        <a href="https://www.tonal.fm/guides/tune-guitar-by-ear">
          {t("beatsSource")}
        </a>
      </div>
    </article>
  );
}
