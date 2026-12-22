// Copyright 2026 Earwood
import React, { useCallback, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Headphones,
  Volume2,
  Music2,
  Guitar,
  Check,
} from "lucide-react";
import { StyleTransport } from "@app/views/styles/components/StyleTransport";
import { GrooveEditor } from "@app/views/styles/components/GrooveEditor";
import { Instrument } from "@app/components/Instrument";
import { ChordShapePicker } from "@app/components/ChordShapePicker";
import { useChordShapes } from "@app/hooks/useChordShapes";
import { matchingShape } from "@app/common/music/chordShapes";
import { styleStepKey } from "@app/common/music/lessonProgress";
import { getTranslation as t, type Genre } from "@app/i18n/styleText";
import { play } from "@app/common/audio/audio";
import { marker, pitch, placeLabel } from "@app/common/music/arrangements";
import { StyleCover } from "@app/views/styles/components/StyleCover";
import { RhythmGrid } from "@app/views/styles/components/RhythmGrid";
import { ChordCheck } from "@app/views/styles/components/ChordCheck";
import { useGroove } from "@app/views/styles/useGroove";
import { useStylePlayer } from "@app/views/styles/useStylePlayer";
import {
  applyChordShapes,
  chordStep,
  createStep,
  formStep,
  patterns,
  placesAt,
  layerPlaces,
  layers,
  layerRhythm,
  type Layer,
  shapePlaces,
  lessonRhythm,
  countName,
  type Stroke,
} from "@app/views/styles/stylePatterns";
interface StyleViewProps {
  genre: Genre;
  practice: boolean;
  completed?: boolean;
  onPractice: () => void;
  onComplete: () => void;
  onStudy?: () => void;
  onLead?: () => void;
}
function playPlaces(places: string[], time = 0.96) {
  if (places.length) {
    play(
      [places.map(pitch)],
      time,
      true,
      undefined,
      0,
      1,
      false,
      undefined,
      0.008,
    );
  }
}
function readStep(genre: Genre) {
  try {
    const index = Number(sessionStorage.getItem(styleStepKey(genre)));
    return t("tabs")[index] ? index : 0;
  } catch {
    return 0;
  }
}
export function StyleView({
  genre,
  practice,
  completed,
  onPractice,
  onStudy,
  onLead,
  onComplete,
}: Readonly<StyleViewProps>) {
  const source = patterns[genre];
  const controls = useChordShapes();
  const { bars: saved, form, updateBar, temporary } = useGroove(genre);
  const pattern = useMemo(
    () =>
      applyChordShapes(
        practice ? { ...source, form } : source,
        controls.preferences,
      ),
    [source, form, practice, controls.preferences],
  );
  const [layer, setLayer] = useState<Layer>("fullBand");
  const lesson = t("lessons")[genre];
  const [step, setStep] = useState(() =>
    practice ? createStep : readStep(genre),
  );
  const [tempo, setTempo] = useState(pattern.bpm);
  const [selected, setSelected] = useState(0);
  const [column, setColumn] = useState(0);
  const [whole, setWhole] = useState(step === formStep || step === createStep);
  const [loop, setLoop] = useState(false);
  const [straight, setStraight] = useState(false);
  const [preview, setPreview] = useState<string[]>();
  const last = step === createStep;
  const editing = practice;
  const bars = useMemo(
    () =>
      editing
        ? saved
        : pattern.form.map((symbol) =>
            layerRhythm(
              pattern.chords[symbol],
              lessonRhythm(pattern, step),
              layer,
            ),
          ),
    [editing, saved, pattern, step, layer],
  );
  const player = useStylePlayer({
    genre,
    pattern,
    layer,
    bars,
    tempo,
    selected,
    loop,
    whole,
    straight,
  });
  const { pause, playing } = player;
  const bar = playing ? player.frame.bar : selected;
  const tick = playing ? player.frame.column : column;
  const symbol = pattern.form[bar];
  const shape = pattern.chords[symbol];
  const chord = useMemo(() => shapePlaces(shape), [shape]);
  const original = useMemo(
    () => shapePlaces(source.chords[symbol]),
    [source, symbol],
  );
  const handleShapeChange = useCallback(() => {
    pause();
    setSelected(bar);
    setColumn(tick);
    setPreview(undefined);
  }, [pause, bar, tick]);
  const rhythm = bars[bar];
  const stroke = rhythm[tick];
  const current = playing
    ? layerPlaces(shape, stroke, layer)
    : (preview ??
      (step === chordStep ? chord : layerPlaces(shape, stroke, layer)));
  const title = practice
    ? [t("grooveTitle"), t("edit"), lesson.steps[step][2]]
    : lesson.steps[step];
  const compare =
    (pattern.unit === 3 || pattern.clipped) && step !== chordStep && !editing;
  const handleStep = useCallback(
    (index: number) => {
      pause();
      setStep(index);
      setLayer("fullBand");
      setStraight(false);
      setWhole(index === formStep || index === createStep);
      setPreview(undefined);
      setSelected(0);
      setColumn(0);
      try {
        sessionStorage.setItem(styleStepKey(genre), String(index));
      } catch {
        /* The lesson works without saved steps. */
      }
    },
    [pause, genre],
  );
  const handleBar = useCallback(
    (number: number) => {
      pause();
      setSelected(number);
      setColumn(0);
      const grip = layerPlaces(
        pattern.chords[pattern.form[number]],
        "chord",
        layer,
      );
      setPreview(grip);
      playPlaces(grip);
    },
    [pause, pattern, layer],
  );
  const handleCount = useCallback(
    (index: number) => {
      pause();
      setSelected(bar);
      setColumn(index);
      const places = layerPlaces(shape, rhythm[index], layer);
      setPreview(places);
      if (rhythm[index] === "mute") {
        playPlaces(placesAt(shape, "top"), 0.025);
      } else {
        playPlaces(places);
      }
    },
    [pause, bar, rhythm, shape, layer],
  );
  const handlePick = useCallback(
    (place: string) => {
      pause();
      setSelected(bar);
      setPreview([place]);
      playPlaces([place]);
    },
    [pause, bar],
  );
  const handleRange = useCallback(
    (all: boolean) => {
      pause();
      setWhole(all);
    },
    [pause],
  );
  const handleChord = useCallback(
    (value: string) => {
      pause();
      setSelected(bar);
      setColumn(0);
      updateBar(bar, rhythm, value);
      const places = shapePlaces(pattern.chords[value]);
      setPreview(places);
      playPlaces(places);
    },
    [bar, rhythm, updateBar, pause, pattern],
  );
  const handleStroke = useCallback(
    (value: Stroke) => {
      pause();
      setSelected(bar);
      setColumn(tick);
      updateBar(
        bar,
        rhythm.map((item, i) => (i === tick ? value : item)),
      );
      const places = placesAt(shape, value);
      setPreview(places);
      if (value === "mute") {
        playPlaces(placesAt(shape, "top"), 0.025);
      } else {
        playPlaces(places);
      }
    },
    [pause, bar, tick, updateBar, rhythm, shape],
  );
  const handleReset = useCallback(() => {
    if (!window.confirm(t("confirm"))) {
      return;
    }
    pause();
    setSelected(bar);
    setColumn(0);
    updateBar(bar, pattern.groove, source.form[bar]);
    setPreview(undefined);
  }, [pause, bar, updateBar, pattern, source]);
  const handleStart = useCallback(() => {
    if (playing) {
      setSelected(bar);
      setColumn(tick);
    }
    setPreview(undefined);
    player.handlePlay();
  }, [playing, bar, tick, player.handlePlay]);
  function handleNext() {
    if (last) {
      onComplete();
      return;
    }
    handleStep(step + 1);
  }
  const styledName =
    pattern.unit === 3
      ? t(genre === "blues" ? "swing" : "swingJazz")
      : t("short");
  return (
    <div className="styleView">
      <div className="styleHead">
        <StyleCover genre={genre} />
        <div>
          <h1>{lesson.name}</h1>
          <p>{practice ? t("arrange") : lesson.intro}</p>
        </div>
        {onStudy && onLead && (
          <div className="styleExtras">
            <button className="studyEntry" onClick={onStudy}>
              <Headphones size={15} />
              {t("song")}
            </button>
            <button className="leadEntry" onClick={onLead}>
              <Guitar size={15} />
              {t("lead")}
            </button>
          </div>
        )}
      </div>
      {!practice && (
        <details className="styleLearn" open>
          <summary>{t("whatYouLearn")}</summary>
          <p>{lesson.about}</p>
          <ol>
            {lesson.learn.map((goal, index) => (
              <li key={goal}>
                <b>{t("tabs")[index]}</b> {goal}
              </li>
            ))}
          </ol>
        </details>
      )}
      {!practice && (
        <div className="styleSteps">
          {t("tabs").map((label, index) => (
            <button
              key={label}
              aria-label={index + 1 + " " + label}
              aria-pressed={step === index}
              onClick={() => handleStep(index)}
            >
              <i>{index + 1}</i>
              {label}
            </button>
          ))}
        </div>
      )}
      <div className="styleCoach">
        <div className="between">
          <h2>{title[0]}</h2>
          <div className="stepActions">
            {!practice && step > 0 && (
              <button
                aria-label={t("previous")}
                className="backStep"
                onClick={() => handleStep(step - 1)}
              >
                <ArrowLeft size={16} />
              </button>
            )}
            {(!completed || !last) && (
              <button className="next" onClick={handleNext}>
                {t(last ? "finish" : "next")}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
        <p>{title[1]}</p>
        <div className="styleChallenge">
          <b>{t("guide")}</b>
          {title[2]}
        </div>
      </div>
      <article className="styleDesk">
        <StyleTransport
          playing={playing}
          whole={whole}
          loop={loop}
          swing={pattern.unit === 3}
          straight={straight}
          compare={Boolean(compare)}
          styledName={styledName}
          tempo={tempo}
          onStart={handleStart}
          onRange={handleRange}
          onLoop={setLoop}
          onStraight={setStraight}
          onTempo={setTempo}
        />
        {last && !editing && (
          <div className="layerMix">
            <div className="chordStrip" role="group" aria-label={t("layers")}>
              {layers.map((choice) => (
                <button
                  key={choice}
                  aria-pressed={choice === layer}
                  onClick={() => {
                    pause();
                    setLayer(choice);
                    setPreview(undefined);
                    setColumn(0);
                  }}
                >
                  {t(choice)}
                </button>
              ))}
            </div>
            <small>{t("layerTip")}</small>
          </div>
        )}
        <div className="styleForm" role="group" aria-label={t("form")}>
          {pattern.form.map((name, index) => (
            <button
              key={index}
              onClick={() => handleBar(index)}
              aria-label={t("bar") + " " + (index + 1) + " · " + name}
              aria-pressed={index === bar}
            >
              <small>{index + 1}</small>
              {name}
            </button>
          ))}
        </div>
        <RhythmGrid
          rhythm={rhythm}
          straight={straight}
          layer={layer}
          column={tick}
          onCount={handleCount}
        />
        {editing && (
          <GrooveEditor
            bar={bar}
            symbol={symbol}
            pattern={pattern}
            count={countName(pattern.unit, tick, straight)}
            stroke={stroke}
            temporary={temporary}
            onStroke={handleStroke}
            onReset={handleReset}
            onChord={handleChord}
          />
        )}
        <div className="nowStroke">
          <button
            aria-label={t("hear") + " " + symbol}
            onClick={() => handleBar(bar)}
          >
            <Volume2 size={15} />
            {symbol}
          </button>
          <div>
            <b>
              {t("bar")} {bar + 1} · {t("count")}{" "}
              {countName(pattern.unit, tick, straight)}
            </b>
            <small>
              {current.length
                ? current.map(placeLabel).join("  /  ")
                : t(stroke === "mute" ? "muteTip" : "quiet")}
            </small>
          </div>
        </div>
        <ChordShapePicker
          symbol={symbol}
          original={original}
          controls={controls}
          onChange={handleShapeChange}
        />
        <Instrument
          grip={current}
          chordShape={chord}
          barre={matchingShape(symbol, chord)?.barre}
          positions={chord.map(marker)}
        />
        <p className="underNeck">
          {t("pick")} {t("meter")}{" "}
          {pattern.unit === 4 ? t("sixteenthCount") : ""}
        </p>
        {step === chordStep && (
          <ChordCheck
            key={symbol + chord.join()}
            places={chord}
            playing={playing}
            onPick={handlePick}
          />
        )}
      </article>
      <div className="listeningTask">
        <div>
          <label>
            <Music2 size={15} />
            {t("listen")}
          </label>
          <h3>{lesson.listening}</h3>
          <p>{lesson.listen}</p>
          <p className="styleTransfer">
            <b>{t("transfer")}</b> {lesson.transfer}
          </p>
          <a href={lesson.reference} target="_blank" rel="noreferrer">
            {t("more")} <ExternalLink size={13} />
          </a>
        </div>
        {!editing ? (
          <button onClick={onPractice}>
            {t("practice")}
            <ArrowRight size={15} />
          </button>
        ) : (
          <button onClick={onComplete}>
            <Check size={15} />
            {t("finish")}
          </button>
        )}
      </div>
    </div>
  );
}
