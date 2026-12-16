// Copyright 2026 Earwood
import React, { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Repeat2,
  Play,
  Square,
  Timer,
  Plus,
  ChevronDown,
} from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import type { SongPlayer } from "@app/views/mySong/useSongPlayer";
import type { AudioStudy } from "@app/views/mySong/songAnalysis";
import {
  blankPhrase,
  minimumBar,
  pulses,
  type Meter,
  type Phrase,
} from "@app/views/mySong/songDraft";
import type { Playback } from "@app/views/mySong/useSongPlayer";

const markWidth = 3;
const playbackSpeeds = [0.5, 0.75, 1];
export function clock(seconds: number) {
  const hundredths = Math.round(seconds * 100);
  return (
    Math.floor(hundredths / 6000) +
    ":" +
    String(Math.floor(hundredths / 100) % 60).padStart(2, "0") +
    "." +
    String(hundredths % 100).padStart(2, "0")
  );
}
interface SongTransportProps {
  guitarGuide?: boolean;
  player: SongPlayer;
  study: AudioStudy;
  bar: Phrase;
  step: number;
  index: number;
  bars: Phrase[];
  onDelete: () => void;
  onRemap: () => void;
  onEdit: (bar: Phrase) => void;
  onSelect: (index: number) => void;
}
export function SongTransport({
  guitarGuide,
  player,
  study,
  bar,
  step,
  index,
  bars,
  onDelete,
  onRemap,
  onEdit,
  onSelect,
}: Readonly<SongTransportProps>) {
  const { duration, waveform } = study;
  const total = bars.length;
  const previousBar = bars[index - 1];
  const [problem, setProblem] = useState("");
  const [taps, setTaps] = useState(0);
  const tapTimes = useRef<number[]>([]);
  const width = waveform.length ? waveform.length * markWidth : 540;
  const rates = player.videoRates;
  const ruler = Boolean(rates || guitarGuide);
  const speeds = rates?.length ? rates : playbackSpeeds;
  const coordinate = (time: number) => (time / duration) * width;
  const change = (start: number, end: number) => {
    if (
      start < 0 ||
      end > duration + 0.005 ||
      end - start < minimumBar - 0.001 ||
      !Number.isFinite(end + start)
    ) {
      setProblem(t("invalid"));
      return;
    }
    setProblem("");
    onEdit({ ...bar, start, end: Math.min(duration, end) });
  };
  const markStart = (start: number) => {
    const size = bar.end - bar.start;
    change(start, Math.min(duration, start + size));
  };
  const handleTap = () => {
    const now = performance.now();
    const recent = tapTimes.current;
    tapTimes.current =
      now - (recent.at(-1) ?? 0) > 2200 ? [now] : [...recent.slice(-5), now];
    const points = tapTimes.current;
    setTaps(points.length);
    if (points.length > 1) {
      const seconds = (now - points[0]) / 1000 / (points.length - 1);
      change(
        bar.start,
        Math.min(
          duration,
          bar.start +
            seconds *
              (player.mode === "song" ? player.speed : 1) *
              pulses(bar.meter),
        ),
      );
    }
  };
  function handleMeter(meter: Meter) {
    if (
      (bar.changes.some(Boolean) || bar.melody.some(Boolean)) &&
      !window.confirm(t("meterWarning"))
    ) {
      return;
    }
    const end = Math.min(
      duration,
      bar.start + ((bar.end - bar.start) * pulses(meter)) / pulses(bar.meter),
    );
    onEdit(
      blankPhrase(bar.start, Math.max(bar.start + minimumBar, end), meter),
    );
  }
  function handleRepeat() {
    if (!previousBar) {
      return;
    }
    if (
      (bar.melody.some(Boolean) || bar.changes.some(Boolean)) &&
      !window.confirm(t("repeatWarning"))
    ) {
      return;
    }
    onEdit({ ...previousBar, start: bar.start, end: bar.end });
  }
  function playButton(mode: Playback, name: string) {
    const active = player.mode === mode;
    return (
      <button
        className={mode === "bar" ? "next" : ""}
        aria-pressed={active}
        onClick={() => player.start(mode)}
      >
        {active ? (
          <Square size={14} fill="currentColor" />
        ) : (
          <Play size={14} fill="currentColor" />
        )}
        {active ? t("pause") : name}
      </button>
    );
  }
  const allowNext = index + 1 < total || duration - bar.end >= minimumBar;
  const cursor = player.time;
  return (
    <div className="recordDeck">
      {!rates && <audio ref={player.audio} />}
      <div className="timeline">
        <time>{clock(cursor)}</time>
        <div className={ruler ? "songWave videoWave" : "songWave"}>
          <svg
            preserveAspectRatio="none"
            viewBox={"0 0 " + width + " 48"}
            aria-hidden="true"
          >
            <rect
              x={coordinate(bar.start)}
              width={Math.max(ruler ? 3 : 2, coordinate(bar.end - bar.start))}
              height="48"
              className="waveRange"
            />
            {ruler && (
              <g className="videoRuler">
                <rect
                  x="0"
                  y="22"
                  width={coordinate(cursor)}
                  height="4"
                  rx="2"
                />
                {Array.from({ length: 61 }, (_, tick) => {
                  const height = tick % 5 === 0 ? 25 : 10;
                  return (
                    <path
                      key={tick}
                      d={
                        "M" +
                        (tick * width) / 60 +
                        " " +
                        (24 - height / 2) +
                        "v" +
                        height
                      }
                    />
                  );
                })}
              </g>
            )}
            {waveform.map((value, i) => (
              <rect
                key={i}
                x={i * markWidth}
                width={2}
                y={23 - value * 21}
                height={2 + value * 42}
                className={i * markWidth < coordinate(cursor) ? "past" : ""}
              />
            ))}
            <path
              className="waveCursor"
              d={"M" + coordinate(cursor) + " 0v48"}
            />
          </svg>
          <input
            aria-label={t("seek")}
            type="range"
            min={0}
            max={duration}
            step="0.01"
            value={cursor}
            onChange={(event) => player.seek(Number(event.target.value))}
          />
        </div>
        <time>{clock(duration)}</time>
      </div>
      <div className="songActions">
        {playButton("song", t(guitarGuide ? "msgGuideTrack" : "playTrack"))}
        {playButton("bar", t("playBar"))}
        <button
          aria-pressed={player.loop}
          onClick={() => player.setLoop(!player.loop)}
        >
          <Repeat2 size={16} />
          {t("loop")}
        </button>
        <select
          aria-label={t("speed")}
          value={player.speed}
          onChange={(event) => player.setSpeed(Number(event.target.value))}
        >
          {speeds.map((speed) => (
            <option key={speed} value={speed}>
              {speed}×
            </option>
          ))}
        </select>
        <div className="recordBars">
          <button
            disabled={!index}
            aria-label={t("prevBar")}
            onClick={() => onSelect(index - 1)}
          >
            <ChevronLeft size={17} />
          </button>
          {total > 1 ? (
            <select
              aria-label={t("jump")}
              value={index}
              onChange={(event) => onSelect(Number(event.target.value))}
            >
              {bars.map((_, number) => (
                <option key={number} value={number}>
                  {t("bar")} {number + 1} / {total}
                </option>
              ))}
            </select>
          ) : (
            <b>
              {t("bar")} {index + 1} / {total}
            </b>
          )}
          <button
            disabled={!allowNext}
            title={t(index + 1 === total ? "add" : "nextBar")}
            aria-label={t(index + 1 === total ? "add" : "nextBar")}
            onClick={() => onSelect(index + 1)}
          >
            {index + 1 === total ? (
              <Plus size={17} />
            ) : (
              <ChevronRight size={17} />
            )}
          </button>
        </div>
      </div>
      <details key={step} className="barEditor" open={step === 0}>
        <summary>
          <Timer size={16} />
          {clock(bar.start)} – {clock(bar.end)}{" "}
          <small>
            {bar.meter}/{bar.meter === 6 ? 8 : 4} ·{" "}
            {Math.round((pulses(bar.meter) * 60) / (bar.end - bar.start))}{" "}
            {t("tempo")}
          </small>
          <ChevronDown size={16} />
        </summary>
        <div className="songActions">
          {(["start", "end"] as const).map((side) => (
            <div className="edge" key={side}>
              <button
                onClick={() =>
                  side === "start"
                    ? markStart(Math.min(player.time, duration - minimumBar))
                    : change(bar.start, player.time)
                }
              >
                {t(side === "start" ? "markStart" : "markEnd")}
              </button>
              <input
                aria-label={t(side)}
                type="number"
                min={0}
                max={duration}
                step="0.01"
                key={bar[side]}
                defaultValue={bar[side].toFixed(2)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.currentTarget.blur();
                  }
                }}
                onBlur={(event) => {
                  const input = event.currentTarget;
                  if (input.value === bar[side].toFixed(2)) {
                    return;
                  }
                  const value = input.valueAsNumber;
                  if (side === "start") {
                    if (value >= bar.end) {
                      markStart(value);
                    } else {
                      change(value, bar.end);
                    }
                  } else {
                    change(bar.start, value);
                  }
                  input.value = bar[side].toFixed(2);
                }}
              />
              <small>{t("seconds")}</small>
            </div>
          ))}
          <select
            aria-label={t("rhythm")}
            value={bar.meter}
            onChange={(event) =>
              handleMeter(Number(event.target.value) as Meter)
            }
          >
            <option value="4">4/4</option>
            <option value="3">3/4</option>
            <option value="6">6/8</option>
          </select>
          <button onClick={handleTap}>
            {t("tap")}
            {taps > 0 ? " · " + taps : ""}
          </button>
        </div>
        <p>
          {t("timing")} {t("mapTip")}
        </p>
        <div className="songActions sectionTools">
          <button onClick={onRemap}>{t("remap")}</button>
          {previousBar && (
            <button onClick={handleRepeat}>{t("repeatPrevious")}</button>
          )}
          {total > 1 && <button onClick={onDelete}>{t("removeBar")}</button>}
        </div>
      </details>
      {(problem || player.error) && (
        <p role="alert">{problem || t("audioError")}</p>
      )}
    </div>
  );
}
