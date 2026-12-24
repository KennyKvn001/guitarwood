// Copyright 2026 Earwood
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Play, Square } from "lucide-react";
import { Instrument } from "@app/components/Instrument";
import { ChordShapePicker } from "@app/components/ChordShapePicker";
import { useChordShapes } from "@app/hooks/useChordShapes";
import {
  fretsForPlaces,
  placesForFrets,
  selectedShape,
  type ShapePreferences,
} from "@app/common/music/chordShapes";
import { Listener } from "@app/components/Listener";
import { chordAt, names, tuning } from "@app/common/music/backing";
import { audioTime, play, stop } from "@app/common/audio/audio";

const progression = ["C", "Am", "Em", "G"];
const layers = ["Thumb", "Melody", "Together"];
const fingers = ["", "Ring", "Middle", "Index", "Thumb", "Thumb", "Thumb"];
const counts = ["1", "&", "2", "&", "3", "&", "4", "&"];
const patterns = [
  {
    title: "Alternating bass",
    notes: [0, 3, 0, 2, 0, 1, 0, 2],
    tip: "Hold the chord. Count “one and two and three and four and”. On each number alternate your thumb between the lowest marked string and string 4. On each “and” let a finger answer.",
  },
  {
    title: "Pinch & roll",
    notes: [1, 2, 0, 3, 2, 3, 0, 2],
    tip: "On beats 1 and 3, pinch two strings together. Pluck the bass and a high note at the same instant. Follow with a lighter single note. Let the high strings ring while your thumb keeps time.",
  },
  {
    title: "Moving melody",
    notes: [2, 0, 3, 1, 0, 2, 1, 0],
    tip: "Sing the top part by itself. Notice how one high note lands between beats 2 and 3. Hold it across the next thumb stroke. Keep the low notes softer than the tune.",
  },
];
function makeBar(
  symbol: string,
  pattern: number,
  layer: number,
  preferences: ShapePreferences,
) {
  const shape = selectedShape(symbol, preferences);
  const chord = chordAt(symbol, 0, -1, shape && fretsForPlaces(shape.places));
  return counts.map((count, i) => {
    const lowest = 6 - chord.strings[0].string;
    const bass = i % 4 === 0 ? lowest : Math.min(4, lowest - 1);
    const treble = patterns[pattern].notes[i];
    const strings = [
      i % 2 === 0 && layer !== 1 ? bass : 0,
      layer !== 0 ? treble : 0,
    ].filter(Boolean);
    const notes = strings.map(
      (string) => tuning[6 - string] + chord.frets[6 - string],
    );
    return { symbol, count, strings, notes };
  });
}
interface FingerstyleProps {
  onComplete: () => void;
}
export function Fingerstyle({ onComplete }: Readonly<FingerstyleProps>) {
  const controls = useChordShapes();
  const [pattern, setPattern] = useState(0),
    [layer, setLayer] = useState(2),
    [tempo, setTempo] = useState(60),
    [chord, setChord] = useState("C"),
    [playing, setPlaying] = useState(false),
    [loop, setLoop] = useState(true),
    [cursor, setCursor] = useState(0),
    [matched, setMatched] = useState(false),
    [message, setMessage] = useState("");
  const line = useMemo(
    () =>
      (chord ? [chord] : progression).flatMap((symbol) =>
        makeBar(symbol, pattern, layer, controls.preferences),
      ),
    [chord, pattern, layer, controls.preferences],
  );
  const sounds = useMemo(
    () => line.map((step) => step.notes).filter((notes) => notes.length),
    [line],
  );
  const current = line[cursor] ?? line[0];
  const handleShapeChange = useCallback(() => {
    setPlaying(false);
    setMatched(false);
    setMessage("");
  }, []);
  const barStart = cursor < line.length ? Math.floor(cursor / 8) * 8 : 0;
  function reset() {
    setCursor(0);
    setMatched(false);
    setMessage("");
  }
  useEffect(() => {
    if (!playing) {
      return;
    }
    const step = 30 / tempo;
    const start = audioTime();
    const duration = step * line.length;
    let scheduled = 0;
    function tick() {
      const elapsed = audioTime() - start;
      if (!loop && elapsed >= duration) {
        setPlaying(false);
        setCursor(0);
        return;
      }
      setCursor(Math.floor(elapsed / step) % line.length);
      if (scheduled * duration <= elapsed + 0.1 && (loop || scheduled === 0)) {
        const when = Math.max(0, scheduled * duration - elapsed);
        for (const bass of [true, false]) {
          const sequence = line.map((item) =>
            item.notes.filter((_, i) => item.strings[i] >= 4 === bass),
          );
          const join = scheduled > 0 || !bass;
          play(
            sequence,
            step,
            join,
            line.map(() => (bass ? 1.75 : 2.45)),
            when,
            bass ? 0.64 : 0.94,
            join,
            undefined,
            0,
          );
        }
        scheduled++;
      }
    }
    tick();
    const timer = setInterval(tick, 25);
    return () => {
      clearInterval(timer);
      stop();
    };
  }, [playing, line, tempo, loop]);
  function preview(i: number) {
    setPlaying(false);
    setCursor(i);
    setMessage("");
    if (line[i].notes.length) {
      play([line[i].notes], 0.8, true, undefined, 0, 1, false, undefined, 0);
    }
  }
  return (
    <>
      <article className="solo fingerstyle">
        <label>RIGHT HAND · PICK WITHOUT A FLAT PICK</label>
        <div className="row">
          {patterns.map(({ title }, i) => (
            <button
              key={title}
              aria-pressed={i === pattern}
              onClick={() => {
                reset();
                setPattern(i);
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <h2>{patterns[pattern].title}</h2>
        <p>{patterns[pattern].tip}</p>
        <p>
          String 1 is the thinnest. Use your thumb on strings 6, 5 and 4, index
          on 3, middle on 2 and ring finger on 1. Keep your wrist relaxed. Pick
          toward your palm with a small movement.
        </p>
        <div className="library">
          {layers.map((name, i) => (
            <button
              key={name}
              aria-pressed={layer === i}
              onClick={() => {
                reset();
                setLayer(i);
              }}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="player">
          <button
            className="play"
            aria-label={playing ? "Stop" : "Play"}
            onClick={() => {
              reset();
              setPlaying(!playing);
            }}
          >
            {playing ? <Square /> : <Play />}
          </button>
          <div className="track">
            <b>{tempo} beats per minute</b>
            <input
              type="range"
              aria-label="Fingerstyle tempo"
              min={40}
              max={110}
              value={tempo}
              onChange={(event) => setTempo(Number(event.target.value))}
            />
          </div>
          <select
            aria-label="Practice chord"
            value={chord}
            onChange={(event) => {
              reset();
              setChord(event.target.value);
            }}
          >
            {progression.map((name) => (
              <option key={name}>{name}</option>
            ))}
            <option value="">C → Am → Em → G</option>
          </select>
          <button
            aria-pressed={loop}
            onClick={() => {
              reset();
              setLoop(!loop);
            }}
          >
            {loop ? "Loop" : "Once"}
          </button>
        </div>
        <div className="cue">
          <b>
            {current.symbol} ·{" "}
            {current.count === "&" ? "and" : "Beat " + current.count}
          </b>{" "}
          {current.strings
            .map(
              (string, i) =>
                fingers[string] +
                " on " +
                string +
                " (" +
                names[current.notes[i] % 12] +
                ")",
            )
            .join(" + ") || "Let the notes ring"}
        </div>
        <ChordShapePicker
          symbol={current.symbol}
          original={placesForFrets(chordAt(current.symbol, 0).frets)}
          controls={controls}
          onChange={handleShapeChange}
        />
        <Instrument
          symbol={current.symbol}
          voicing={selectedShape(current.symbol, controls.preferences)}
          active={current.notes}
          onPick={(note) =>
            setMessage(
              current.notes.includes(note)
                ? "That pitch matches the highlighted step."
                : current.notes.length
                  ? "Try a gold dot for this step."
                  : "Leave space here.",
            )
          }
        />
        <b role="status">{message}</b>
        <div className="pickingGrid">
          {line.slice(barStart, barStart + 8).map((item, i) => (
            <button
              key={i}
              aria-pressed={cursor === barStart + i}
              onClick={() => preview(barStart + i)}
            >
              <b>{item.count}</b>
              <span>{item.strings.join("+") || "–"}</span>
            </button>
          ))}
        </div>
        <small>
          Top row shows the count. Bottom row shows string numbers. + means
          pluck together. A dash means no new note. Tap any column to pause and
          hear that step.
        </small>
        {layer === 2 ? (
          <p>
            Choose Thumb or Melody to check one part with the microphone. Use
            Together to hear how they fit.
          </p>
        ) : (
          <>
            <Listener
              solo
              sounds={sounds}
              playing={playing}
              finished={matched}
              onMatch={() => setMatched(true)}
            />
            <small>
              Stop the loop before playing your answer. The mic checks pitch
              order, not rhythm. Silence a string briefly before playing the
              same note twice.
            </small>
            {matched && (
              <p>Pitch sequence matched. Try it again without looking.</p>
            )}
          </>
        )}
      </article>
      <article>
        <label>MAKE YOUR OWN ARRANGEMENT</label>
        <h2>One guitar, two parts</h2>
        <p>
          <b>Start with the thumb.</b> Choose C and 50 beats per minute. Play
          the low C on string 5, fret 3, then string 4 at fret 2. Repeat for
          four steady counts. Keep going until you can talk while you play.
        </p>
        <p>
          <b>Add your own tune.</b> Keep Thumb looping and hum a short answer.
          Find that sound on strings 1, 2 or 3. Start with the blue dots. Put
          just one high note between thumb strokes. Repeat it, then change the
          ending.
        </p>
        <p>
          <b>Change chords.</b> Select C → Am → Em → G. Each chord lasts four
          beats. Keep the open first string ringing across C, Am and Em. For G,
          press fret 3 on that same string. Listen for how one small movement
          changes the tune.
        </p>
        <p>
          <b>Try a song you know.</b> Sing the opening slowly. Find the vocal
          melody on the thin strings. Play only the lowest note of each chord
          under it first. Add the alternating thumb when you can sing and play
          without stopping.
        </p>
        <button className="next" onClick={onComplete}>
          Finish & review
        </button>
      </article>
    </>
  );
}
