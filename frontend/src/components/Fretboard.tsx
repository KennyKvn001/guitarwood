// Copyright 2026 Earwood
import React, { useState } from "react";
import { chordAt, names, shapes } from "@app/common/music/backing";
import {
  chordQualities,
  chordShapes,
  placesForFrets,
  selectedShape,
} from "@app/common/music/chordShapes";
import { useChordShapes, type ShapeControls } from "@app/hooks/useChordShapes";
import { ChordShapePicker } from "@app/components/ChordShapePicker";
import { getTranslation as t } from "@app/i18n";
import { Instrument } from "@app/components/Instrument";
interface FretboardProps {
  controls: ShapeControls;
  symbol: string;
  shift: number;
  styleIndex: number;
  active?: number[];
  tones?: number[];
  palette?: number[];
  onPick?: (note: number) => void;
}
const technique = [
  "Use your thumb for the low strings. Pick the thinner strings individually and let them ring together.",
  "Play the lowest two strings marked here. Keep the low string open and alternate fret 2 with fret 4 on its neighbor. Swing each pair long then short. Let the full seventh chord ring briefly on beat four.",
  "These three-note shapes are called shells. Your thumb plays the root, the note that names the chord. Two fingers play the third and seventh, the notes that give it its character. Skip the other strings. The fifth is left out to make room for your solo.",
  "Pluck the low note with your thumb and pinch the higher strings together with your fingers between beats. On Am9 and Dm9, move the highest note up one fret and back. Try sounding it by tapping the next fret firmly with your little finger. The audio uses a softer picked note for this movement.",
];
export function Fretboard({ controls, ...props }: Readonly<FretboardProps>) {
  const { symbol, shift, styleIndex } = props;
  const fallback = shapes[symbol] ? undefined : chordShapes(symbol)[0];
  const written = fallback ? undefined : chordAt(symbol, shift, styleIndex);
  const selected = selectedShape(symbol, controls.preferences) ?? fallback;
  return (
    <>
      <ChordShapePicker
        symbol={symbol}
        shift={shift}
        displayName={written?.name}
        original={
          written ? placesForFrets(written.frets) : (fallback?.places ?? [])
        }
        controls={controls}
      />
      <Instrument {...props} voicing={selected} />
      {styleIndex >= 0 && !selected && <p>{technique[styleIndex]}</p>}
    </>
  );
}
export function ChordLibrary() {
  const [symbol, setSymbol] = useState("G");
  const controls = useChordShapes();
  const quality = symbol.replace(/^[A-G][♯♭]?/, "");
  const root = symbol.slice(0, symbol.length - quality.length);
  return (
    <>
      <div className="library" role="group" aria-label={t("guideShapes")}>
        <select
          aria-label={t("msgChordRoot")}
          value={root}
          onChange={(event) => setSymbol(event.target.value + quality)}
        >
          {names.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label={t("msgChordQuality")}
          value={quality}
          onChange={(event) => setSymbol(root + event.target.value)}
        >
          {chordQualities.map((suffix) => (
            <option key={suffix} value={suffix}>
              {suffix === ""
                ? t("msgMajor")
                : suffix === "m"
                  ? t("msgMinor")
                  : suffix}
            </option>
          ))}
        </select>
        {Object.keys(shapes).map((name) => (
          <button
            key={name}
            aria-pressed={name === symbol}
            onClick={() => setSymbol(name)}
          >
            {name}
          </button>
        ))}
      </div>
      <Fretboard
        controls={controls}
        symbol={symbol}
        shift={0}
        styleIndex={-1}
      />
    </>
  );
}
