// Copyright 2026 Earwood
import React, { useCallback } from "react";
import { Volume2 } from "lucide-react";
import { play } from "@app/common/audio/audio";
import { pitch } from "@app/common/music/arrangements";
import {
  chordShapes,
  firstFret,
  fretsForPlaces,
  matchingShape,
  selectedShape,
  type ChordShape,
} from "@app/common/music/chordShapes";
import type { ShapeControls } from "@app/hooks/useChordShapes";
import { getTranslation as t } from "@app/i18n";
import "@app/themes/chordShapes.css";

interface BarreToggleProps {
  controls: ShapeControls;
  onChange?: () => void;
}

export function BarreToggle({
  controls,
  onChange,
}: Readonly<BarreToggleProps>) {
  return (
    <button
      type="button"
      role="switch"
      className="barreToggle"
      aria-checked={controls.preferences.preferBarre}
      title={t("msgPreferBarreHelp")}
      onClick={() => {
        onChange?.();
        controls.preferBarre(!controls.preferences.preferBarre);
      }}
    >
      <span aria-hidden="true" />
      {t("msgPreferBarre")}
    </button>
  );
}

interface ChordShapePickerProps extends BarreToggleProps {
  symbol: string;
  original: string[];
  defaultLabel?: "msgCompactShape" | "msgLessonShape";
  shift?: number;
  displayName?: string;
  showPreference?: boolean;
}

function shapeLabel(shape: ChordShape) {
  if (shape.barre) {
    return t("msgBarreShape") + " " + shape.barre.fret;
  }
  const fret = firstFret(shape);
  return fret ? t("msgClosedShape") + " " + fret : t("msgOpenShape");
}

export function ChordShapePicker({
  symbol,
  original,
  controls,
  defaultLabel,
  shift = 0,
  displayName = symbol,
  showPreference = true,
  onChange,
}: Readonly<ChordShapePickerProps>) {
  const options = chordShapes(symbol);
  const selected = selectedShape(symbol, controls.preferences);
  const originalShape = matchingShape(symbol, original);
  const current = selected ?? originalShape;
  const places = current?.places ?? original;
  const barre = current?.barre;
  const handlePlay = useCallback(
    (positions: string[]) => {
      if (positions.length) {
        play([positions.map((place) => pitch(place) + shift)], 1, true);
      }
    },
    [shift],
  );
  const handleSelect = useCallback(
    (shape?: ChordShape) => {
      onChange?.();
      controls.selectShape(symbol, shape);
      handlePlay(shape?.places ?? original);
    },
    [controls, handlePlay, onChange, original, symbol],
  );
  if (!options.length) {
    return null;
  }
  return (
    <div
      className="shapePicker"
      role="group"
      aria-label={t("guideShapes") + " · " + displayName}
    >
      <div className="shapeToolbar">
        <b>
          {displayName} <span>{t("msgShape")}</span>
        </b>
        <div className="shapeChoices">
          {!originalShape && (
            <button
              type="button"
              aria-pressed={!selected}
              onClick={() => handleSelect()}
            >
              {t(defaultLabel ?? "msgLessonShape")}
            </button>
          )}
          {options.map((shape) => (
            <button
              type="button"
              key={shape.places.join()}
              aria-pressed={current === shape}
              onClick={() => handleSelect(shape)}
            >
              {shapeLabel(shape)}
            </button>
          ))}
          {places.length > 0 && (
            <button
              type="button"
              className="playShape"
              aria-label={t("msgPreviewShape") + " " + displayName}
              onClick={() => handlePlay(places)}
            >
              <Volume2 size={16} />
            </button>
          )}
        </div>
        {showPreference && (
          <BarreToggle controls={controls} onChange={onChange} />
        )}
      </div>
      {places.length > 0 && (
        <div className="shapeGuide" aria-live="polite">
          <strong title={t("msgFrets")}>
            {fretsForPlaces(places)
              .map((fret) => (fret < 0 ? "×" : fret))
              .join(" ")}
          </strong>
          {barre?.form && <span>{t("msgBarreForm")(barre.form)}</span>}
          <span>
            {barre
              ? t("msgBarreInstruction")(barre.fret, barre.from, barre.to)
              : t("msgShapeKey")}
          </span>
        </div>
      )}
    </div>
  );
}
