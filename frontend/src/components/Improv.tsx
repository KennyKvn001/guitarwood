// Copyright 2026 Earwood
import React, { useEffect, useState, useRef } from "react";
import {
  transposeText,
  tracks,
  names,
  chordAt,
  arrange,
} from "@app/common/music/backing";
import { audioTime, play, stop } from "@app/common/audio/audio";
import { Listener } from "@app/components/Listener";
import { SongContext } from "@app/common/context/songContext";
import { Play, Square } from "lucide-react";
const empty: number[][] = [];
const steps = [
  [
    "Find home",
    "Listen through the loop. Hum the sound you expect at the end, then pause and keep singing. On the thin E string, move one fret at a time until the guitar matches your voice. If you sing lower, match the same tune higher. Tap your guess below.",
  ],
  [
    "Hear the chord",
    "A chord tone is a note inside the chord. Hold one chord with the selector. Play any note and let it ring. Does it sound finished or like it needs to move? Slide one fret either way and compare. Turn on hints to check.",
  ],
  [
    "Follow the change",
    "Return to All chords. Pick one clear landing note per chord. As the chord changes, keep your note if it still fits, or move to the nearest chord tone. Sing the move just before playing it.",
  ],
  [
    "Make a solo",
    "Hum a short idea first. Find its first sound, then follow the ups and downs. Keep the rhythm and change one pitch. Leave space so you can hear the backing answer.",
  ],
];
export function Song() {
  const openSong = React.useContext(SongContext);
  const [recording, setRecording] = useState<File>();
  const player = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState(""),
    [start, setStart] = useState(0),
    [end, setEnd] = useState(0),
    [slow, setSlow] = useState(false);
  useEffect(
    () => () => {
      if (url) {
        URL.revokeObjectURL(url);
      }
    },
    [url],
  );
  useEffect(() => {
    const element = player.current;
    if (!element || !end) {
      return;
    }
    const timer = setInterval(() => {
      if (!element.paused && element.currentTime >= end) {
        element.currentTime = start;
      }
    }, 30);
    return () => clearInterval(timer);
  }, [start, end, url]);
  return (
    <article>
      <label>YOUR MUSIC</label>
      <h2>Work out a song by ear</h2>
      <p>
        Choose an audio file from your device. It stays here. Play a short
        section, mark its start and end, then listen on repeat.
      </p>
      <input
        type="file"
        accept="audio/*"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            setRecording(file);
            setUrl(URL.createObjectURL(file));
            setStart(0);
            setEnd(0);
            setSlow(false);
          }
        }}
      />
      <button className="openSong" onClick={() => openSong(recording)}>
        {songText(recording ? "open" : "title")} →
      </button>
      {url && (
        <>
          <audio ref={player} src={url} controls loop />
          <div className="row">
            <button
              onClick={() => {
                setStart(player.current?.currentTime ?? 0);
                setEnd(0);
              }}
            >
              Start · {start.toFixed(1)}s
            </button>
            <button
              onClick={() => {
                const element = player.current;
                if (element && element.currentTime > start + 0.4) {
                  setEnd(element.currentTime);
                  element.currentTime = start;
                  void element.play();
                }
              }}
            >
              End {end ? end.toFixed(1) + "s" : "& loop"}
            </button>
            <button
              onClick={() => {
                if (player.current) {
                  player.current.playbackRate = slow ? 1 : 0.75;
                  setSlow(!slow);
                }
              }}
            >
              {slow ? "Normal speed" : "Slow down"}
            </button>
            <button
              onClick={() => {
                setStart(0);
                setEnd(0);
              }}
            >
              Clear loop
            </button>
          </div>
        </>
      )}
      <p>
        <b>1 · Find the center.</b> Loop the end of a repeated section. Pause
        and sing the note that would finish it. Test that note against several
        endings. The first chord can be misleading. Try the major and minor
        chord with that name and listen for which fits.
      </p>
      <p>
        <b>2 · Map the changes.</b> Follow the lowest sound. Hum it, match it on
        one string and write down when it changes. Try a chord named after that
        bass note. If it clashes, the bass may be playing a different note
        inside the chord. Try matching a higher sound from the recording
        instead.
      </p>
      <p>
        <b>3 · Borrow the singer’s timing.</b> Sing a new answer in a gap
        between vocal lines. Find the last note first, then approach it from
        above or below. If a note rubs, try moving one fret. If the clash keeps
        returning at the same point, learn that chord separately. Songs can
        borrow chords or change key.
      </p>
      <p>
        <b>4 · Check yourself.</b> Remove the loop. Can you anticipate the next
        change, leave space for the singer and finish twice with different
        endings? Try a second song tomorrow without the note guide. Open My song
        for chord hints and a guided arrangement.
      </p>
    </article>
  );
}
import { getTranslation as songText } from "@app/i18n/songText";
import { Instrument } from "@app/components/Instrument";
import { Fretboard } from "@app/components/Fretboard";
import { useChordShapes } from "@app/hooks/useChordShapes";
import { fretsForPlaces, selectedShape } from "@app/common/music/chordShapes";
interface ImprovProps {
  styleIndex: number;
}
export function Improv({ styleIndex }: Readonly<ImprovProps>) {
  const track = tracks[styleIndex];
  const controls = useChordShapes();
  const voicing = React.useCallback(
    (symbol: string) => {
      const selected = selectedShape(symbol, controls.preferences);
      return selected && fretsForPlaces(selected.places);
    },
    [controls.preferences],
  );
  const [playing, setPlaying] = useState(false),
    [slot, setSlot] = useState(0),
    [board, setBoard] = useState(true),
    [tempo, setTempo] = useState(76),
    [shift, setShift] = useState(0),
    [hold, setHold] = useState(""),
    [hints, setHints] = useState(false),
    [step, setStep] = useState(0),
    [response, setResponse] = useState(""),
    [personal, setPersonal] = useState(false);
  const beat = Math.floor(slot / track.unit);
  const bar = Math.floor(beat / 4) % track.bars.length;
  const currentSymbol = hold || track.bars[bar];
  const nextSymbol = hold || track.bars[(bar + 1) % track.bars.length];
  const chord = chordAt(
    currentSymbol,
    shift,
    styleIndex,
    voicing(currentSymbol),
  );
  const next = chordAt(nextSymbol, shift, styleIndex, voicing(nextSymbol));
  const currentSlot = slot % (track.unit * 4);
  const arrangement = arrange(
    styleIndex,
    currentSymbol,
    shift,
    voicing(currentSymbol),
  );
  const attack =
    track.rhythm.filter((value) => value <= currentSlot).at(-1) ?? 0;
  const home = (track.home + shift) % 12;
  const palette = track.palette.map((value) => (home + value) % 12);
  useEffect(() => {
    if (!playing) {
      return;
    }
    const pulse = 60 / tempo;
    const start = audioTime();
    let scheduled = 0;
    function tick() {
      const elapsed = audioTime() - start;
      const current = Math.floor(elapsed / (4 * pulse));
      setSlot(Math.floor((elapsed * track.unit) / pulse));
      if (scheduled < current) {
        scheduled = current;
      }
      if (scheduled * 4 * pulse <= elapsed + 0.12) {
        const symbol = hold || track.bars[scheduled % track.bars.length];
        const { sequence, lengths, accents } = arrange(
          styleIndex,
          symbol,
          shift,
          voicing(symbol),
        );
        play(
          sequence,
          pulse / track.unit,
          scheduled > 0,
          lengths,
          Math.max(0, scheduled * 4 * pulse - elapsed),
          0.58,
          scheduled > 0,
          accents,
          [0.02, 0.013, 0.008, 0.006][styleIndex],
        );
        scheduled++;
      }
    }
    tick();
    const timer = setInterval(tick, 25);
    return () => {
      clearInterval(timer);
      stop();
    };
  }, [playing, tempo, shift, hold, styleIndex, track, voicing]);
  function feedback(note: number) {
    const pitch = note % 12;
    const prefix = names[pitch] + " · ";
    if (personal) {
      return prefix + "Compare this sound with the recording.";
    }
    if (step === 0) {
      return (
        prefix +
        (pitch === home
          ? "You found home. Try ending a phrase here."
          : "Try singing the ending again. Listen for a stronger resting place.")
      );
    }
    if (!hints) {
      return prefix + "Does it feel settled? Sing where you want it to go.";
    }
    if (chord.tones.includes(pitch)) {
      return (
        prefix +
        "Inside " +
        chord.name +
        (next.name !== chord.name && next.tones.includes(pitch)
          ? " and " + next.name + ". Try holding it."
          : ". Try landing here.")
      );
    }
    const move =
      [1, -1, 2, -2, 3, -3].find((value) =>
        chord.tones.includes((pitch + value + 12) % 12),
      ) ?? 1;
    return (
      prefix +
      "Outside " +
      chord.name +
      ". Try moving " +
      (move > 0 ? "up " : "down ") +
      Math.abs(move) +
      " fret(s) to " +
      names[(pitch + move + 12) % 12] +
      "."
    );
  }
  function changeStep(i: number) {
    setStep(i);
    setHints(i === 1 || i === 2);
    setResponse("");
    setHold(i === 1 ? track.bars[0] : "");
  }
  return (
    <>
      <article className="solo practice">
        <label>
          IMPROVISE · {personal ? "SONG PRACTICE" : track.focus.toUpperCase()}
        </label>
        <div className="row">
          {["Backing track", "My song"].map((title, i) => (
            <button
              key={title}
              aria-pressed={personal === Boolean(i)}
              onClick={() => {
                setPlaying(false);
                setPersonal(Boolean(i));
                setResponse("");
              }}
            >
              {title}
            </button>
          ))}
        </div>
        {!personal && (
          <>
            <div className="player">
              <button
                className="play"
                aria-label={playing ? "Stop" : "Play"}
                onClick={() => {
                  setPlaying(!playing);
                  if (!playing) {
                    setSlot(0);
                  }
                  setResponse("");
                }}
              >
                {playing ? <Square /> : <Play />}
              </button>
              <div className="track">
                <b>{tempo} beats per minute</b>
                <input
                  type="range"
                  min="45"
                  max="125"
                  value={tempo}
                  aria-label="Tempo"
                  onChange={(event) => setTempo(Number(event.target.value))}
                />
              </div>
              <select
                aria-label="Loop a chord"
                value={hold}
                onChange={(event) => {
                  setHold(event.target.value);
                  if (step === 0 && event.target.value) {
                    setStep(1);
                  }
                  setResponse("");
                }}
              >
                <option value="">All chords</option>
                {Array.from(new Set(track.bars)).map((symbol) => (
                  <option key={symbol} value={symbol}>
                    {chordAt(symbol, shift).name}
                  </option>
                ))}
              </select>
            </div>
            <div className="between">
              <b>
                {hints
                  ? chord.name + " → " + next.name
                  : hold
                    ? "Single chord"
                    : "Bar " + (bar + 1) + " of " + track.bars.length}
              </b>
              <div className="pulse">
                {[1, 2, 3, 4].map((n) => (
                  <i
                    className={playing && beat % 4 === n - 1 ? "lit" : ""}
                    key={n}
                  >
                    {n}
                  </i>
                ))}
              </div>
            </div>
            <button onClick={() => setBoard(!board)}>
              {board ? "Hide chord shape" : "Show chord fretboard"}
            </button>
            {board && (
              <Fretboard
                controls={controls}
                styleIndex={styleIndex}
                shift={shift}
                symbol={currentSymbol}
                active={playing ? arrangement.sequence[attack] : []}
                tones={hints ? chord.tones : []}
                palette={hints ? palette : []}
                onPick={(note) => setResponse(feedback(note))}
              />
            )}
            <small>
              Each bar lasts four steady beats. Choose one chord to repeat it.
              Changing tempo or chord restarts the loop.
            </small>
            <div className="row">
              {steps.map(([title], i) => (
                <button
                  key={title}
                  aria-pressed={step === i}
                  onClick={() => changeStep(i)}
                >
                  {i + 1}. {title}
                </button>
              ))}
            </div>
            <p>{steps[step][1]}</p>
            {step === 3 && (
              <p>
                <b>Your challenge · </b>
                {transposeText(track.create, shift)}
              </p>
            )}
            <div className="library">
              {step === 0 && (
                <button
                  onClick={() => {
                    setShift((shift + 1 + Math.floor(Math.random() * 5)) % 6);
                    setResponse("");
                    setHints(false);
                    setBoard(false);
                    setHold("");
                  }}
                >
                  Try another key by ear
                </button>
              )}
              <button onClick={() => setHints(!hints)}>
                {hints ? "Hide hints" : "Reveal key & chord notes"}
              </button>
            </div>
            {hints && (
              <p>
                <b>
                  {names[home]} {track.quality}
                </b>{" "}
                ·{" "}
                {track.bars
                  .map((symbol) => chordAt(symbol, shift).name)
                  .join(" → ")}
                <br />
                Green and dark blue notes belong to the current chord. Light
                blue notes are other sounds to try in this style. Any note can
                work if you like where it leads.
              </p>
            )}
          </>
        )}
        {(personal || !board) && (
          <Instrument
            onPick={(note) => setResponse(feedback(note))}
            tones={!personal && hints ? chord.tones : []}
            palette={!personal && hints ? palette : []}
          />
        )}
        <b role="status">{response}</b>
        <Listener
          key={personal ? "song" : "band"}
          solo
          sounds={empty}
          playing={false}
          finished={false}
          comment={feedback}
          onMatch={() => {}}
        />
      </article>
      {personal ? (
        <Song />
      ) : (
        <article>
          <label>CREATE YOUR OWN LINE</label>
          <h2>{track.focus}</h2>
          {shift !== 0 && (
            <button
              onClick={() => {
                setShift(0);
                setResponse("");
              }}
            >
              Return to the example key
            </button>
          )}
          <p>{transposeText(track.experiment, shift)}</p>
          {step !== 3 && <p>{transposeText(track.create, shift)}</p>}
          <p>
            {styleIndex === 0
              ? "A plain letter means major. A small m means minor."
              : "A seventh chord adds a fourth note to a basic chord. A plain 7 means dominant seven, m7 means minor seven and maj7 means major seven. A minor ninth (m9) adds another note to minor seven. Use the green frets to hear each sound."}
          </p>
          <p>
            <b>Test your ear.</b> Hide the hints. Play three passes. First, land
            on one note per chord. Then connect them. Finally, make a different
            answer without losing the pulse. Try another key in Find home and
            repeat without looking.
          </p>
        </article>
      )}
    </>
  );
}
