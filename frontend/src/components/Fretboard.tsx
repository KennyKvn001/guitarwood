// Copyright 2026 Earwood
import React, { useState } from "react";
import { shapes } from "@app/common/music/backing";
import { Instrument } from "@app/components/Instrument";
interface FretboardProps {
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
export function Fretboard(props: Readonly<FretboardProps>) {
  return (
    <>
      <Instrument {...props} />
      {props.styleIndex >= 0 && <p>{technique[props.styleIndex]}</p>}
    </>
  );
}
export function ChordLibrary() {
  const [symbol, setSymbol] = useState("G");
  return (
    <>
      <label>CHORD SHAPES</label>
      <div className="library">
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
      <Fretboard symbol={symbol} shift={0} styleIndex={-1} />
    </>
  );
}
