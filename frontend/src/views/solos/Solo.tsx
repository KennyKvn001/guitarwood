// Copyright 2026 Earwood
import React, { useEffect, useState, useMemo } from "react";
import { styles, parseLine } from "@app/common/music/solos";
import { play, stop } from "@app/common/audio/audio";
import { Instrument } from "@app/components/Instrument";
import { Listener } from "@app/components/Listener";
import { notes } from "@app/common/music/course";
import { Play, Square } from "lucide-react";
interface SoloProps {
  styleIndex: number;
  onComplete: () => void;
}
import { Improv } from "@app/components/Improv";
export function Solo(props: Readonly<SoloProps>) {
  const [example, setExample] = useState(false);
  return (
    <>
      <div className="switcher">
        <button aria-pressed={!example} onClick={() => setExample(false)}>
          Create your solo
        </button>
        <button
          className="example"
          aria-pressed={example}
          onClick={() => setExample(true)}
        >
          Study an example
        </button>
      </div>
      {example ? (
        <Example {...props} />
      ) : (
        <Improv styleIndex={props.styleIndex} />
      )}
    </>
  );
}
function Example({ styleIndex, onComplete }: Readonly<SoloProps>) {
  const style = styles[styleIndex];
  const [part, setPart] = useState(0),
    [tempo, setTempo] = useState(64),
    [mode, setMode] = useState("Once"),
    [playing, setPlaying] = useState(false),
    [cursor, setCursor] = useState(-1),
    [hidden, setHidden] = useState(false),
    [matched, setMatched] = useState(false);
  const key = "solo-progress-" + styleIndex;
  const [checks, setChecks] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(key) ?? "[]");
    } catch {
      return [];
    }
  });
  const titles = [...style.parts.map(([name]) => name), "Full solo"];
  const line = useMemo(
    () =>
      parseLine(
        style.parts
          .filter((_, i) => part === 3 || i === part)
          .map((p) => p[2])
          .join(" "),
      ),
    [style, part],
  );
  const sounds = useMemo(
    () => line.filter((p) => p.sound.length).map((p) => p.sound),
    [line],
  );
  const [cycle, setCycle] = useState(0);
  const subdivision = [2, 3, 3, 4][styleIndex];
  useEffect(() => {
    if (!playing) {
      return;
    }
    const step = 60 / tempo / subdivision;
    const sequence = line.flatMap((p) => [
      p.sound,
      ...Array.from({ length: p.units - 1 }, () => [] as number[]),
    ]);
    const markers = line.flatMap((p, i) => Array(p.units).fill(i));
    const length = sequence.length * step * 1000;
    const start = performance.now();
    play(
      sequence,
      step,
      false,
      line.flatMap((p) => [p.units, ...Array(p.units - 1).fill(0)]),
    );
    const timer = setInterval(() => {
      const time = performance.now() - start;
      if (time >= length) {
        if (mode === "Reply" && time < length * 2) {
          setCursor(-2);
          return;
        }
        if (mode === "Repeat") {
          setCycle((c) => c + 1);
          return;
        }
        setPlaying(false);
        return;
      }
      setCursor(markers[Math.floor(time / (step * 1000))]);
    }, 24);
    return () => {
      clearInterval(timer);
      stop();
    };
  }, [playing, tempo, mode, line, subdivision, cycle]);
  const goals = [
    "I can copy this at 50 beats per minute",
    "I can play it twice from memory at 80",
    "I can sing and play a different ending",
  ];
  function toggle(id: string) {
    const next = checks.includes(id)
      ? checks.filter((item) => item !== id)
      : [...checks, id];
    setChecks(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }
  return (
    <>
      <article className="solo">
        <label>SOLO STUDIO · {checks.length} / 12 PRACTICE GOALS</label>
        <div className="row">
          {titles.map((title, i) => (
            <button
              key={title}
              aria-pressed={part === i}
              onClick={() => {
                setPlaying(false);
                setMatched(false);
                setCursor(-1);
                setPart(i);
              }}
            >
              {title}
            </button>
          ))}
        </div>
        <h2>{titles[part]}</h2>
        <p>{part === 3 ? style.challenge : style.parts[part][1]}</p>
        <div className="player">
          <button
            className="play"
            aria-label={playing ? "Stop" : "Play"}
            onClick={() => {
              setMatched(false);
              setPlaying(!playing);
            }}
          >
            {playing ? <Square /> : <Play />}
          </button>
          <div className="track">
            <b>
              {playing && cursor === -2
                ? "Your turn · answer freely"
                : tempo + " beats per minute"}
            </b>
            <input
              aria-label="Beats per minute"
              type="range"
              min="40"
              max="110"
              value={tempo}
              onChange={(event) => setTempo(Number(event.target.value))}
            />
          </div>
          <select
            aria-label="Playback mode"
            value={mode}
            onChange={(event) => setMode(event.target.value)}
          >
            <option>Once</option>
            <option>Repeat</option>
            <option>Reply</option>
          </select>
        </div>
        <Instrument
          positions={hidden ? [] : line.map((item) => item.place)}
          focus={hidden ? undefined : line[cursor]?.place}
        />
        <p>
          Each row lasts four beats. <b>e</b> is the thinnest string, <b>B</b>{" "}
          the next thickest. The number is the fret. Zero means open. Wider
          spaces last longer. Tap a note to hear it.
        </p>
        {[0, 1, 2].slice(0, part === 3 ? 3 : 1).map((row) => (
          <div className="score" key={row}>
            {line.map((p, i) =>
              Math.floor(
                line.slice(0, i).reduce((n, x) => n + x.units, 0) /
                  (4 * subdivision),
              ) === row ? (
                <button
                  key={i}
                  data-length={p.units}
                  className={playing && cursor === i ? "sounding" : ""}
                  onClick={() => {
                    if (p.sound.length) {
                      setPlaying(false);
                      setCursor(i);
                      play([p.sound], 0.8, true);
                    }
                  }}
                >
                  {p.sound.length ? (hidden ? "?" : p.place) : "–"}
                  <small>
                    {p.sound.length
                      ? hidden
                        ? ""
                        : p.sound[0] === 63
                          ? "E♭"
                          : notes[(p.sound[0] - 52) % 12]
                      : "Rest"}
                  </small>
                </button>
              ) : null,
            )}
          </div>
        ))}
        <button onClick={() => setHidden(!hidden)}>
          {hidden ? "Show notes" : "Hide notes for ear practice"}
        </button>
        <small>
          Reply plays the line once and leaves the same space for your own solo.
          For pitch checks, choose Once and copy the example after playback
          stops.
        </small>
        <Listener
          solo
          sounds={sounds}
          playing={playing}
          finished={matched}
          onMatch={() => setMatched(true)}
        />
        {matched && (
          <b>All pitches matched in order. Play again to practice timing.</b>
        )}
      </article>
      <article>
        <label>HOW IT WORKS</label>
        <p>{style.guide}</p>
        <p>{style.challenge}</p>
        <h3>Practice checklist</h3>
        <p>
          Check these yourself for each phrase and the full solo. The mic checks
          pitch order only. Listen for timing, clean changes and expression.
        </p>
        {goals.map((goal, i) => (
          <label className="goal" key={goal}>
            <input
              type="checkbox"
              checked={checks.includes(part + "-" + i)}
              onChange={() => toggle(part + "-" + i)}
            />
            {goal}
          </label>
        ))}
        <p>
          Tomorrow, start with the notes hidden. Once you can play the solo from
          memory, shift every fret up two places to play it in a new key.
        </p>
        <button
          className="next"
          onClick={() => {
            setPlaying(false);
            setMatched(false);
            if (part < 3) {
              setCursor(-1);
              setPart(part + 1);
              window.scrollTo(0, 0);
            } else {
              onComplete();
            }
          }}
        >
          {part === 3 ? "Finish session" : "Next phrase"}
        </button>
      </article>
    </>
  );
}
