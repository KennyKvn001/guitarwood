// Copyright 2026 Earwood
import React from "react";
import { getTranslation as t } from "@app/i18n/styleText";
import { Play, Square, Repeat2 } from "lucide-react";
interface StyleTransportProps {
  playing: boolean;
  whole: boolean;
  loop: boolean;
  compare: boolean;
  swing: boolean;
  straight: boolean;
  styledName: string;
  tempo: number;
  onStart: () => void;
  onRange: (whole: boolean) => void;
  onLoop: (loop: boolean) => void;
  onStraight: (straight: boolean) => void;
  onTempo: (tempo: number) => void;
}
export function StyleTransport({
  playing,
  whole,
  loop,
  compare,
  swing,
  straight,
  styledName,
  tempo,
  onStart,
  onRange,
  onLoop,
  onStraight,
  onTempo,
}: Readonly<StyleTransportProps>) {
  return (
    <div className="rhythmTransport">
      <button
        className="play"
        aria-label={t(playing ? "stop" : "play")}
        onClick={onStart}
      >
        {playing ? (
          <Square size={17} fill="currentColor" />
        ) : (
          <Play size={18} fill="currentColor" />
        )}
      </button>
      <select
        aria-label={t("playMode")}
        value={whole ? "all" : "one"}
        onChange={(event) => {
          onRange(event.target.value === "all");
        }}
      >
        <option value="one">{t("one")}</option>
        <option value="all">{t("full")}</option>
      </select>
      <button
        className="repeatStyle"
        title={t("loop")}
        aria-label={t("loop")}
        aria-pressed={loop}
        onClick={() => onLoop(!loop)}
      >
        <Repeat2 size={17} />
      </button>
      {compare && (
        <div className="compareRhythm" role="group" aria-label={t("hearPlain")}>
          <button aria-pressed={straight} onClick={() => onStraight(true)}>
            {swing ? t("plain") : t("long")}
          </button>
          <button aria-pressed={!straight} onClick={() => onStraight(false)}>
            {styledName}
          </button>
        </div>
      )}
      <div className="styleTempo">
        <input
          type="range"
          min="40"
          max="125"
          value={tempo}
          aria-label={t("tempo")}
          onChange={(event) => onTempo(Number(event.target.value))}
        />
        <b>
          {tempo} {t("bpm")}
        </b>
      </div>
    </div>
  );
}
