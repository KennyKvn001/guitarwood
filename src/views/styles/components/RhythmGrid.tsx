// Copyright 2026 Earwood
import React from "react";
import { getTranslation as t } from "@app/i18n/styleText";
import {
  beatsPerBar,
  countName,
  type Stroke,
  type Layer,
} from "@app/views/styles/stylePatterns";
const marks: Record<Stroke, string> = {
  return: "♪",
  color: "＋",
  pair: "Ⅱ",
  reach: "↗",
  bass: "●",
  fifth: "○",
  chord: "◆",
  together: "◆",
  top: "▲",
  mute: "×",
  rest: "–",
};
interface RhythmGridProps {
  rhythm: Stroke[];
  column: number;
  onCount: (column: number) => void;
  straight: boolean;
  layer: Layer;
}
export function RhythmGrid({
  rhythm,
  column,
  onCount,
  straight,
  layer,
}: Readonly<RhythmGridProps>) {
  const unit = rhythm.length / beatsPerBar;
  function role(stroke: Stroke): Stroke {
    if (stroke === "rest" || stroke === "mute" || layer === "fullBand") {
      return stroke;
    }
    return layer === "lowPart" ? "bass" : "top";
  }
  const legend = [
    ...new Set(rhythm.map(role).filter((stroke) => stroke !== "rest")),
  ];
  return (
    <div className="countDesk">
      <div className="rhythmGrid" role="group" aria-label={t("rhythm")}>
        {Array.from({ length: beatsPerBar }, (_, beat) => (
          <div key={beat}>
            {rhythm
              .slice(beat * unit, (beat + 1) * unit)
              .map((stroke, part) => {
                const index = beat * unit + part;
                const name = countName(unit, index, straight);
                const even = straight && unit === 3;
                return (
                  <button
                    key={index}
                    className={"hit-" + stroke}
                    aria-label={
                      t("count") + " " + name + " · " + t(role(stroke))
                    }
                    aria-pressed={index === column}
                    onClick={() => onCount(index)}
                  >
                    <small>
                      {part === 0
                        ? name
                        : even
                          ? part === 2
                            ? "&"
                            : "·"
                          : name.slice(2)}
                    </small>
                    <b aria-hidden="true">{marks[role(stroke)]}</b>
                  </button>
                );
              })}
          </div>
        ))}
      </div>
      <div className="rhythmKey">
        {legend.map((stroke) => (
          <span key={stroke}>
            <b>{marks[stroke]}</b>
            {t(stroke)}
          </span>
        ))}
        <span>
          <b>–</b>
          {t("rest")}
        </span>
      </div>
    </div>
  );
}
