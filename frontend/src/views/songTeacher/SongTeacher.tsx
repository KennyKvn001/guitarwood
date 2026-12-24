// Copyright 2026 Earwood
import React, { useState, useCallback, useMemo } from "react";
import {
  Play,
  Square,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Repeat2,
  EyeOff,
  Eye,
  PencilLine,
  MousePointerClick,
  Headphones,
  Music2,
  BookOpen as BookIcon,
  ExternalLink,
  Check,
  ListMusic,
  AudioLines,
  Guitar,
} from "lucide-react";
import { Instrument } from "@app/components/Instrument";
import { ChordShapePicker } from "@app/components/ChordShapePicker";
import { useChordShapes } from "@app/hooks/useChordShapes";
import { chordShapes, selectedShape } from "@app/common/music/chordShapes";
import { lessonStepKey } from "@app/common/music/lessonProgress";
import { matchLesson, MatchStep } from "@app/common/music/matchNotes";
import { Listener } from "@app/components/Listener";
import { Song } from "@app/components/Improv";
import { teaching, guideForPiece } from "@app/views/songTeacher/teaching";
import { play } from "@app/common/audio/audio";
import {
  explainNote,
  arrangeBar,
  songs,
  grips,
  Piece,
  allowedLayers,
  countAt,
  pickingFinger,
  partName,
  marker,
  pitch,
  placeLabel,
  type Bar,
  type Layer,
} from "@app/common/music/arrangements";

import { AlbumCover } from "@app/views/songTeacher/components/AlbumCover";
import {
  useScorePlayback,
  parts,
} from "@app/views/songTeacher/useScorePlayback";
import { ScoreTab } from "@app/views/songTeacher/components/ScoreTab";
import { NoteTrainer } from "@app/views/songTeacher/components/NoteTrainer";
import { getTranslation as t } from "@app/i18n";

interface SongTeacherProps {
  index: number;
  initialStep?: number;
  completed?: boolean;
  onPractice: () => void;
  onLesson: (lesson: number) => void;
  onComplete: () => void;
}
type Edits = Record<string, Bar[]>;
function loadEdits(): Edits {
  try {
    const current = JSON.parse(localStorage.earwoodRepertoire ?? "{}") as Edits;
    const legacy = JSON.parse(localStorage.earwoodSongs ?? "{}") as Edits;
    if (!current[Piece.Notebook] && legacy[Piece.Notebook]) {
      current[Piece.Notebook] = legacy[Piece.Notebook];
    }
    return current;
  } catch {
    return {};
  }
}
export function SongTeacher({
  index,
  initialStep,
  completed,
  onPractice,
  onLesson,
  onComplete,
}: Readonly<SongTeacherProps>) {
  const lesson = teaching[index];
  const progressKey = lessonStepKey(index);
  const [step, setStep] = useState(() => {
    if (initialStep !== undefined) {
      return initialStep;
    }
    try {
      const number = Number(sessionStorage.getItem(progressKey));
      return lesson.steps[number] ? number : 0;
    } catch {
      return 0;
    }
  });
  const [
    ,
    firstLayer,
    ,
    ,
    firstBar = 0,
    firstSong = lesson.song,
    firstLength = 1,
  ] = lesson.steps[step];
  const [song, setSong] = useState(firstSong),
    [layer, setLayer] = useState<Layer>(firstLayer),
    [bar, setBar] = useState(firstBar),
    [startBar, setStartBar] = useState(firstBar),
    [column, setColumn] = useState(0),
    [tempo, setTempo] = useState(songs[firstSong].speed),
    [playing, setPlaying] = useState(false),
    [range, setRange] = useState(firstLength),
    [loop, setLoop] = useState(false),
    [hidden, setHidden] = useState(false),
    [editing, setEditing] = useState(firstSong === Piece.Notebook),
    [drafts, setDrafts] = useState<Edits>(loadEdits),
    [original, setOriginal] = useState(firstSong !== Piece.Notebook),
    [feedback, setFeedback] = useState(""),
    [training, setTraining] = useState(false),
    [picked, setPicked] = useState<string[]>([]),
    [matched, setMatched] = useState(false);
  const [title, , instruction, goal, , assigned = lesson.song] =
    lesson.steps[step];
  const custom = song !== assigned;
  const [exploringSong, setExploringSong] = useState(false);
  const noteLesson = index === matchLesson && !custom;
  const noteTrainer = noteLesson && !exploringSong;
  const challenge = noteLesson && step === MatchStep.Challenge;
  const notebook = song === Piece.Notebook;
  const source = songs[song];
  const saved = drafts[song];
  const bars = original || !saved ? source.bars : saved;
  const controls = useChordShapes();
  const score = useMemo(
    () => bars.map((item) => arrangeBar(item, layer, controls.preferences)),
    [bars, layer, controls.preferences],
  );
  const row = score[bar];
  const current = row[column];
  const originalShape =
    layer === "Shapes" && !hidden ? chordShapes(current.symbol)[0] : undefined;
  const shape =
    originalShape &&
    (selectedShape(current.symbol, controls.preferences) ?? originalShape);
  const sounds = useMemo(
    () =>
      row
        .filter((item) => item.places.length)
        .map((item) => item.places.map(pitch)),
    [row],
  );
  const ready =
    sounds.length > 0 && sounds.every((notes) => notes.length === 1);
  useScorePlayback({
    source,
    score,
    tempo,
    playing,
    length: range || score.length,
    loop,
    startBar,
    setBar,
    setColumn,
    setPlaying,
  });
  function startPractice() {
    pause();
    const first = row.findIndex((item) => item.places.length);
    if (first < 0) {
      setFeedback(t("empty"));
      return;
    }
    setColumn(first);
    setTraining(true);
    setHidden(false);
    setFeedback(t("coach"));
  }
  const pause = useCallback(() => {
    setPicked([]);
    setTraining(false);
    setPlaying(false);
    setMatched(false);
    setFeedback("");
  }, []);
  function selectStep(number: number) {
    const [, voice, , , targetBar = 0, piece = lesson.song] =
      lesson.steps[number];
    pause();
    setExploringSong(false);
    setStep(number);
    try {
      sessionStorage.setItem(progressKey, String(number));
    } catch {
      /* Navigation still works with browser storage disabled. */
    }
    setSong(piece);
    setBar(targetBar);
    setColumn(0);
    setRange(lesson.steps[number][6] ?? 1);
    setLoop(false);
    setLayer(voice);
    setOriginal(piece !== Piece.Notebook);
    setEditing(piece === Piece.Notebook);
    setHidden(false);
    if (piece !== song) {
      setTempo(songs[piece].speed);
    }
  }
  function selectSong(number: number) {
    pause();
    setSong(number);
    setLayer("All parts");
    setBar(0);
    setColumn(0);
    setOriginal(number !== Piece.Notebook);
    setEditing(number === Piece.Notebook);
    setHidden(false);
    setTempo(songs[number].speed);
    setRange(1);
    setLoop(false);
  }
  function exploreSong(voice: Layer) {
    pause();
    setLayer(voice);
    setExploringSong(true);
  }
  function handleBar(number: number) {
    pause();
    setBar(number);
    setColumn(0);
    setRange(1);
  }
  const preview = useCallback(
    (i: number) => {
      pause();
      setColumn(i);
      const notes = row[i].places.map(pitch);
      if (notes.length) {
        play([notes], 0.85, true, undefined, 0, 1, false, undefined, 0);
      }
    },
    [row, pause],
  );
  function change(item: Bar) {
    pause();
    const updated = {
      ...drafts,
      [song]: bars.map((value, i) => (i === bar ? item : value)),
    };
    setDrafts(updated);
    setOriginal(false);
    try {
      localStorage.earwoodRepertoire = JSON.stringify(updated);
    } catch {
      setFeedback(t("saveError"));
    }
  }
  function pick(note: number, string: number, fret: number) {
    if (editing) {
      if (string > 2) {
        setFeedback(t("thin"));
        return;
      }
      if (
        [...current.bass, ...current.middle].some(
          (place) => Number(place[0]) === string,
        )
      ) {
        setFeedback(t("occupied"));
        return;
      }
      change({
        ...bars[bar],
        lead: bars[bar].lead.map((value, i) =>
          i === column ? String(string) + fret : value,
        ),
      });
      return;
    }
    if (training) {
      const place = String(string) + fret;
      if (!current.places.includes(place)) {
        setFeedback(
          t("miss") +
            " " +
            placeLabel(
              current.places.find((value) => !picked.includes(value)) ??
                current.places[0],
            ) +
            ".",
        );
        return;
      }
      const collected = [...new Set([...picked, place])];
      if (collected.length < current.places.length) {
        setPicked(collected);
        setFeedback(
          t("add") +
            " " +
            placeLabel(
              current.places.find((value) => !collected.includes(value)) ??
                current.places[0],
            ) +
            ".",
        );
        return;
      }
      setPicked([]);
      const next = row.findIndex(
        (value, i) => i > column && value.places.length,
      );
      if (next === -1) {
        setTraining(false);
        setFeedback(t("ended"));
        return;
      }
      setColumn(next);
      setFeedback(t("matched"));
      return;
    }
    if (!playing) {
      setFeedback(
        current.places.some((value) => pitch(value) === note)
          ? t("right")
          : current.places.length
            ? hidden
              ? t("tryAgain")
              : t("wrong")
            : t("ring"),
      );
    }
  }
  const last = step === lesson.steps.length - 1;
  const frets = current.places
    .map((place) => Number(place.slice(1)))
    .filter(Boolean);
  const positions = useMemo(
    () =>
      shape
        ? shape.places.map(marker)
        : row.flatMap((item) => item.places.map(marker)),
    [row, shape],
  );
  const handlePlay = () => {
    pause();
    if (!playing) {
      if (
        !score.some(
          (cells, i) =>
            (!range || (i - bar + score.length) % score.length < range) &&
            cells.some((cell) => cell.places.length),
        )
      ) {
        setFeedback(t("empty"));
        return;
      }
      setStartBar(range ? bar : 0);
      setBar(range ? bar : 0);
      setColumn(0);
      setPlaying(true);
    }
  };
  const handleStudy = () => {
    const target = guideForPiece(song, index);
    if (target.lesson === index) {
      selectStep(target.step);
      return;
    }
    try {
      sessionStorage.setItem(lessonStepKey(target.lesson), String(target.step));
    } catch {
      /* Fall back to the start of the lesson when storage is unavailable. */
    }
    onLesson(target.lesson);
  };
  const handleNext = () => {
    if (custom) {
      selectStep(step);
      return;
    }
    if (last) {
      // Only the five-note challenge can award credit for Match a note.
      if (index !== matchLesson) {
        onComplete();
      }
      return;
    }
    selectStep(step + 1);
  };
  const handleHide = () => {
    pause();
    setHidden(!hidden);
    setEditing(false);
  };
  const handleEdit = () => {
    pause();
    setLayer("All parts");
    setHidden(false);
    setOriginal(false);
    setEditing(!editing);
  };
  const handleMatch = useCallback(() => setMatched(true), []);
  const handlePick = useCallback(pick, [
    editing,
    current,
    bars,
    bar,
    column,
    training,
    playing,
    picked,
    song,
    drafts,
  ]);
  const time = countAt(song, column);
  const twoLines =
    song === Piece.Bourree ||
    song === Piece.Recuerdos ||
    song === Piece.Asturias;
  const connection = explainNote(bars, bar, column);
  return (
    <>
      <article className="teacher">
        <div className="songHead">
          <AlbumCover piece={song} />
          <div className="songTitle">
            <div className="selectTitle">
              <h1>{source.title}</h1>
              {!challenge && (
                <>
                  <ChevronDown size={20} />
                  <select
                    className="songSelect"
                    aria-label={t("song")}
                    title={t("browse")}
                    value={song}
                    onChange={(event) => selectSong(Number(event.target.value))}
                  >
                    {songs.map(({ title: pieceTitle }, i) => (
                      <option key={pieceTitle} value={i}>
                        {pieceTitle}
                      </option>
                    ))}
                  </select>
                </>
              )}
            </div>
            <small>
              {source.artist} <em>·</em> {source.meter} <em>·</em>{" "}
              {source.skill}
            </small>
          </div>
          <div className="stepSelect">
            <label>
              {t("step")} {step + 1} / {lesson.steps.length}
            </label>
            <div className="stepMarks" aria-label={t("allSteps")}>
              {lesson.steps.map(([name], i) => (
                <button
                  key={name}
                  title={name}
                  aria-label={name}
                  aria-pressed={i === step && !custom}
                  className={i < step ? "past" : ""}
                  onClick={() => selectStep(i)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="instruction">
          <div className="between">
            <h2>
              {hidden
                ? t("earTitle")
                : custom || exploringSong
                  ? source.skill
                  : title}
            </h2>
            <div className="stepActions">
              {!custom && step > 0 && (
                <button
                  className="backStep"
                  aria-label={t("previous")}
                  onClick={() => selectStep(step - 1)}
                >
                  <ArrowLeft size={17} />
                </button>
              )}
              {exploringSong && !custom ? (
                <button className="next" onClick={() => selectStep(step)}>
                  {t("msgMatchReturn")} <ArrowLeft size={16} />
                </button>
              ) : (
                !challenge &&
                (custom || !completed || !last) && (
                  <button className="next" onClick={handleNext}>
                    {t(custom ? "return" : last ? "finish" : "next")}{" "}
                    {last && !custom ? (
                      <Check size={16} />
                    ) : (
                      <ArrowRight size={16} />
                    )}
                  </button>
                )
              )}
            </div>
          </div>
          <p>
            {hidden
              ? t("earPrompt")
              : custom || exploringSong
                ? source.description
                : challenge && completed
                  ? t("msgMatchReview")
                  : instruction}
          </p>
          {custom && !notebook && !hidden && (
            <button className="studyPiece" onClick={handleStudy}>
              <BookIcon size={16} />
              {t("goToLesson")} <ArrowRight size={14} />
            </button>
          )}
        </div>
        {noteTrainer ? (
          <>
            {!(challenge && completed) && (
              <NoteTrainer key={step} step={step} onComplete={onComplete} />
            )}
            {!challenge && step !== MatchStep.Recognize && (
              <div className="noteTools">
                <button onClick={() => exploreSong("Tune")}>
                  <Music2 size={16} /> {t("msgMatchSong")}
                </button>
                <button onClick={() => exploreSong("Shapes")}>
                  <Guitar size={16} /> {t("guideShapes")}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="desk">
            <div className="transport">
              <button
                className="play"
                aria-label={t(playing ? "stop" : "play")}
                onClick={handlePlay}
              >
                {playing ? (
                  <Square size={17} fill="currentColor" />
                ) : (
                  <Play size={18} fill="currentColor" />
                )}
              </button>
              <div className="barControl">
                <button
                  aria-label={t("prevBar")}
                  disabled={!bar}
                  onClick={() => handleBar(bar - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <b>
                  {t("bar")} {bar + 1} / {score.length}
                </b>
                <button
                  aria-label={t("nextBar")}
                  disabled={bar === score.length - 1}
                  onClick={() => handleBar(bar + 1)}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
              <select
                aria-label={t("length")}
                title={t("barTip")}
                value={range || "all"}
                onChange={(event) => {
                  pause();
                  setRange(
                    event.target.value === "all"
                      ? 0
                      : Number(event.target.value),
                  );
                }}
              >
                <option value={1}>{t("one")}</option>
                {[2, 3, 4]
                  .filter((count) => count <= score.length)
                  .map((count) => (
                    <option key={count} value={count}>
                      {count} {t("bars")}
                    </option>
                  ))}
                <option value="all">{t(notebook ? "mySong" : "whole")}</option>
              </select>
              <button
                className="loop"
                aria-label={t("loop")}
                aria-pressed={loop}
                onClick={() => setLoop(!loop)}
              >
                <Repeat2 size={17} />
                <span>{t("loop")}</span>
              </button>
              <div className="tempo">
                <input
                  aria-label={t("tempo")}
                  type="range"
                  min={32}
                  max={144}
                  step={1}
                  value={tempo}
                  onChange={(event) => setTempo(Number(event.target.value))}
                />
                <b title={t("bpmHelp")}>
                  {tempo} {t("bpm")}
                </b>
              </div>
            </div>
            <div className="library layers">
              {allowedLayers(bars[bar]).map((name) => (
                <button
                  key={name}
                  aria-pressed={name === layer}
                  onClick={() => {
                    pause();
                    setLayer(name);
                    setColumn(0);
                    setEditing(false);
                  }}
                >
                  {name === "All parts" && <AudioLines size={16} />}
                  {partName(song, name)}
                </button>
              ))}
              <button
                className="hide"
                aria-pressed={hidden}
                onClick={handleHide}
              >
                {hidden ? <Eye size={16} /> : <EyeOff size={16} />}
                {t(hidden ? "show" : "hide")}
              </button>
            </div>
            {editing && (
              <div className="editPanel">
                <p>{t(bars[bar].bass ? "writeScore" : "write")}</p>
                <div className="library">
                  {!bars[bar].bass && (
                    <select
                      aria-label={t("changeChord")}
                      value={current.symbol}
                      onChange={(event) =>
                        change({
                          ...bars[bar],
                          harmony: bars[bar].harmony.map((name, i) =>
                            i === Math.floor(column / 4)
                              ? event.target.value
                              : name,
                          ),
                        })
                      }
                    >
                      {Object.keys(grips)
                        .filter((symbol) =>
                          grips[symbol].every((place) => Number(place[0]) >= 3),
                        )
                        .map((name) => (
                          <option key={name}>{name}</option>
                        ))}
                    </select>
                  )}
                  <button
                    onClick={() =>
                      change({
                        ...bars[bar],
                        lead: bars[bar].lead.map((value, i) =>
                          i === column ? "" : value,
                        ),
                      })
                    }
                  >
                    {t("clear")}
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(t("confirm"))) {
                        change(source.bars[bar]);
                      }
                    }}
                  >
                    {t("restore")}
                  </button>
                </div>
              </div>
            )}
            {originalShape && (
              <ChordShapePicker
                symbol={current.symbol}
                original={originalShape.places}
                controls={controls}
                onChange={pause}
              />
            )}
            <Instrument
              key={String(hidden) + song}
              chordShape={shape?.places}
              barre={shape?.barre}
              positions={hidden ? [] : positions}
              active={hidden ? [] : current.places.map(pitch)}
              onPick={handlePick}
              previewStrums={editing}
              grip={
                hidden
                  ? undefined
                  : current.places.filter((place) => !picked.includes(place))
              }
            />
            <div className="pickInfo">
              {hidden ? (
                <small>{t("listenBlind")}</small>
              ) : (
                <>
                  <b>
                    {(!twoLines || shape) && current.symbol + " · "}
                    {t("count")} {time}
                  </b>
                  {shape ? (
                    <small>
                      {t(current.places.length ? "msgStrumShape" : "ring")}
                    </small>
                  ) : current.places.length ? (
                    parts.flatMap((part) =>
                      current[part].map((place) => (
                        <small key={place}>
                          {pickingFinger(
                            song,
                            place,
                            part,
                            column,
                            current.middle,
                          )}{" "}
                          · {placeLabel(place)}
                        </small>
                      )),
                    )
                  ) : (
                    <small>{t(column ? "ring" : "rest")}</small>
                  )}
                </>
              )}
            </div>
            <ScoreTab
              piece={song}
              row={row}
              column={column}
              hidden={hidden}
              onPreview={preview}
            />
            <p className="counting">{source.count}</p>
            <div className="library toolbox">
              {!editing && (
                <button
                  className="coach"
                  aria-pressed={training}
                  onClick={training ? pause : startPractice}
                >
                  <MousePointerClick size={17} />
                  {t(training ? "stopGuide" : "guide")}
                </button>
              )}
              <button aria-pressed={editing} onClick={handleEdit}>
                <PencilLine size={16} />
                {t(editing ? "finishEdit" : "edit")}
              </button>
              {saved && (
                <button
                  onClick={() => {
                    pause();
                    setEditing(false);
                    setOriginal(!original);
                  }}
                >
                  {t(original ? "version" : "original")}
                </button>
              )}
              {ready && !editing && (
                <Listener
                  solo
                  sounds={sounds}
                  playing={playing}
                  finished={matched}
                  onMatch={handleMatch}
                />
              )}
            </div>
            <b className="teacherMessage" role="status">
              {matched ? t("done") : feedback}
            </b>
            {!hidden && current.top.length > 0 && (
              <p className="connection">{connection}</p>
            )}
            {Math.max(...frets) - Math.min(...frets) > 3 && <p>{t("wide")}</p>}
            <details>
              <summary>
                <ListMusic size={18} />
                {t("more")}
                <ChevronDown size={16} />
              </summary>
              <p>
                {t("direction")} {t("pick")}
              </p>
              <p>
                {t("terms")} {t("order")}
              </p>
              <p>{t("chords")}</p>
              {source.source && (
                <a href={source.source} target="_blank" rel="noreferrer">
                  {t("source")} · {source.title} ↗
                </a>
              )}
            </details>
          </div>
        )}
        {!challenge && (
          <div className="assignment">
            <div>
              <label>{t("self")}</label>
              <p>
                {hidden
                  ? t("blindGoal")
                  : custom || exploringSong
                    ? t("custom")
                    : goal}
              </p>
            </div>
            <button onClick={onPractice}>
              {t("practice")} <ArrowRight size={16} />
            </button>
          </div>
        )}
        {lesson.listen && !custom && !hidden && (
          <div className="listening">
            <label>
              <Headphones size={15} />
              {t("listening")}
            </label>
            <h3>{lesson.listen[0]}</h3>
            <p>{lesson.listen[1]}</p>
            <a href={lesson.listen[2]} target="_blank" rel="noreferrer">
              {t("method")} <ExternalLink size={14} />
            </a>
          </div>
        )}
      </article>
      {!noteTrainer && (
        <details className="recording" open={notebook}>
          <summary>
            <Music2 size={17} />
            {t("recording")}
            <ChevronDown size={16} />
          </summary>
          <Song />
        </details>
      )}
    </>
  );
}
