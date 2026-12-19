// Copyright 2026 Earwood
import React from "react";
import { getTranslation as t } from "@app/i18n/styleText";
import { RotateCcw } from "lucide-react";
import type { Pattern, Stroke } from "@app/views/styles/stylePatterns";
interface GrooveEditorProps {
  bar: number;
  symbol: string;
  pattern: Pattern;
  count: string;
  stroke: Stroke;
  temporary: boolean;
  onStroke: (stroke: Stroke) => void;
  onReset: () => void;
  onChord: (symbol: string) => void;
}
export function GrooveEditor({
  bar,
  symbol,
  pattern,
  count,
  stroke,
  temporary,
  onStroke,
  onReset,
  onChord,
}: Readonly<GrooveEditorProps>) {
  return (
    <div className="editGroove">
      <div className="grooveChange">
        <label htmlFor="chordSlot">
          {t("bar")} {bar + 1}
        </label>
        <select
          id="chordSlot"
          aria-label={t("barChord")}
          value={symbol}
          onChange={(event) => onChord(event.target.value)}
        >
          {Object.keys(pattern.chords).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <b>
          {t("count")} {count}
        </b>
        <small>{t("editLabel")}</small>
      </div>
      <div className="editStrokes" role="group" aria-label={t("editLabel")}>
        {pattern.options.map((value) => (
          <button
            key={value}
            aria-pressed={stroke === value}
            onClick={() => onStroke(value)}
          >
            {t(value)}
          </button>
        ))}
        <button className="restoreBar" onClick={onReset}>
          <RotateCcw size={14} />
          {t("restore")}
        </button>
      </div>
      {temporary && <small>{t("temporary")}</small>}
    </div>
  );
}
