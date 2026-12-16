// Copyright 2026 Earwood
import React, { useState, useEffect, useCallback } from "react";
import { createRoot } from "react-dom/client";
import {
  Guitar,
  BookOpen,
  Play,
  Square,
  Volume2,
  Check,
  ArrowRight,
  Lightbulb,
  RotateCcw,
  ChevronDown,
  Menu,
  X,
  Ear,
  ChevronRight,
  Headphones,
  FileMusic,
} from "lucide-react";
import { round, lessons, notes } from "@app/common/music/course";
import { play, stop } from "@app/common/audio/audio";
import "@fontsource-variable/dm-sans/index.css";
import "@fontsource-variable/fraunces/index.css";
import "@app/themes/theme.css";
import { Listener } from "@app/components/Listener";
import { Solo } from "@app/views/solos/Solo";
import { ChordLibrary } from "@app/components/Fretboard";
function Guide() {
  return (
    <details open>
      <summary>
        <BookOpen size={18} /> Guitar guide <ChevronDown size={16} />
      </summary>
      <p>
        Standard tuning from thickest to thinnest. Tap to compare with each open
        string. To tune without a device, open Tune by ear.
      </p>
      <div className="row">
        {["E", "A", "D", "G", "B", "E"].map((note, i) => (
          <button key={i} onClick={() => play([[[40, 45, 50, 55, 59, 64][i]]])}>
            {note}
          </button>
        ))}
      </div>
      <p>
        High E fret guide · Each fret raises the sound by one small step. ♯
        means sharp, one step higher. The E at 12 is an octave higher, the same
        note name at twice the frequency.
      </p>
      <div className="row">
        {notes.map((note, i) => (
          <button key={i} onClick={() => play([[64 + i]])}>
            {note}
            <small>{i}</small>
          </button>
        ))}
      </div>
      <ChordLibrary />
      <p>
        Guitar lessons behind the arrangements ·{" "}
        <a href="https://www.andyguitar.co.uk/videos/day-12-blues-in-a-with-the-famous-blues-shuffle-riff">
          Andy Guitar on the blues shuffle
        </a>{" "}
        ·{" "}
        <a href="https://www.jazzguitar.be/files/courses/complete-chord-melody/Complete-Chord-Melody.pdf#page=147">
          Jazz Guitar Online on shell chords
        </a>{" "}
        ·{" "}
        <a href="https://www.guitarworld.com/lessons/sweet-gospel-triads">
          Guitar World on neo-soul embellishments
        </a>
      </p>
      <p>
        University of Iowa acoustic guitar recordings via{" "}
        <a href="https://github.com/nbrosowsky/tonejs-instruments">
          N. Brosowsky’s Tone.js Instruments
        </a>{" "}
        · trimmed and resampled under{" "}
        <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.
      </p>
    </details>
  );
}
import { ExerciseGuitar } from "@app/components/ExerciseGuitar";
interface ExerciseProps {
  index: number;
  advance: () => void;
  complete: () => void;
}
function Exercise({ index, advance, complete }: Readonly<ExerciseProps>) {
  const [preview, setPreview] = useState(""),
    [turn, setTurn] = useState(0),
    [task, setTask] = useState(() => round(index, 0)),
    [guess, setGuess] = useState<string[]>([]),
    [show, setShow] = useState(false),
    [playing, setPlaying] = useState(false),
    [slow, setSlow] = useState(false),
    [count, setCount] = useState(0);
  const correct = guess.join() === task.answer.join(),
    wrong = guess.some((item, i) => item !== task.answer[i]),
    finished = show || correct;
  const speed = (slow ? 1.5 : 1) * (index === 3 ? 1.3 : 0.68);
  useEffect(() => {
    if (!playing) {
      return;
    }
    play(task.sounds, speed);
    const timer = window.setTimeout(
      () => {
        setPlaying(false);
      },
      1000 * (task.sounds.length * speed + 0.65),
    );
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [playing, task, speed]);
  function choose(name: string, i: number, sound = true) {
    setPreview(name);
    if (sound) {
      const sample = task.samples[i];
      if (sample.length) {
        play([sample], 1, true);
      } else if (index === 1) {
        play(
          [[67], [name === "Up" ? 69 : name === "Down" ? 64 : 67]],
          0.48,
          true,
        );
      } else {
        play([[64 + Number(name)]], 1, true);
      }
    }
    if (finished) {
      return;
    }
    const next = wrong ? [name] : [...guess, name];
    setGuess(next);
    if (next.join() === task.answer.join()) {
      setCount(count + 1);
    }
  }
  function reset(next: boolean) {
    setPreview("");
    if (!next) {
      setTask({ ...task, sounds: [...task.sounds] });
    }
    setPlaying(false);
    setShow(false);
    setGuess([]);
    if (next) {
      setTask(round(index, turn + 1));
      setTurn(turn + 1);
    }
  }
  return (
    <>
      <article>
        <div className="between">
          <label>
            <Headphones size={18} /> EAR TRAINING
          </label>
          <small>{count + " correct"}</small>
        </div>
        <h2>{lessons[index][2]}</h2>
        <div className="player">
          <button
            className="play"
            aria-label={playing ? "Stop" : "Play"}
            onClick={() => {
              setPreview("");
              setPlaying(!playing);
            }}
          >
            {playing ? (
              <Square fill="currentColor" />
            ) : (
              <Play fill="currentColor" />
            )}
          </button>
          <div className="track">
            <b>{task.label}</b>
            <svg
              viewBox="0 0 500 36"
              preserveAspectRatio="none"
              className={playing ? "active" : ""}
            >
              {Array.from({ length: 100 }, (_, i) => {
                const height =
                  2 + Math.abs(Math.sin(i * 0.31) * Math.cos(i * 0.11)) * 14;
                return (
                  <path
                    strokeWidth="3"
                    strokeLinecap="round"
                    key={i}
                    d={
                      "M" + (i * 5 + 2) + " " + (18 - height) + "v" + height * 2
                    }
                  />
                );
              })}
            </svg>
          </div>
          <button onClick={() => setSlow(!slow)}>{slow ? "Slow" : "1×"}</button>
        </div>
        <p>
          {index === 0
            ? "Press play and listen. Try the thinnest string open, then frets 3 and 5. Tap a speaker to compare, then choose a letter."
            : index === 3
              ? "Play the clip. Tap each speaker to try an ending, then choose a letter."
              : "Press play, hum along, then try it on your guitar."}
        </p>
        <ExerciseGuitar
          index={index}
          task={task}
          speed={speed}
          playing={playing}
          finished={finished}
          preview={preview}
          onAnswer={(value) =>
            choose(value, task.choices.indexOf(value), false)
          }
        />
        {[0, 1, 2, 10].includes(index) && (
          <Listener
            sounds={task.sounds}
            playing={playing}
            finished={finished}
            onMatch={() => {
              setGuess(task.answer);
              setCount(count + 1);
            }}
          />
        )}
        <div className="row answers">
          {task.choices.map((name, i) => (
            <div key={name}>
              <button
                className={
                  finished && task.answer.includes(name)
                    ? "right"
                    : wrong && guess.at(-1) === name
                      ? "wrong"
                      : ""
                }
                onClick={() => choose(name, i)}
              >
                {name}
                {index === 0 && (
                  <small>
                    {index === 0
                      ? ["Open", "Fret 3", "Fret 5"][i]
                      : "Fret " + [3, 5, 7, 10, 12][i]}
                  </small>
                )}
              </button>
              {!!task.samples[i].length && (
                <button
                  aria-label={"Preview " + name}
                  onClick={() => {
                    setPlaying(false);
                    setPreview(name);
                    play([task.samples[i]], 1, true);
                  }}
                >
                  <Volume2 size={17} />
                </button>
              )}
            </div>
          ))}
        </div>
        <div role="status">
          {finished ? (
            <p>
              <b>
                {correct ? "You got it! " : "Answer · "}
                {task.answer.join(" → ")}
              </b>{" "}
              {task.hint}
            </p>
          ) : wrong ? (
            <p>
              {guess.join(" → ")} ·{" "}
              {index === 0
                ? Number(task.samples[task.choices.indexOf(guess[0])][0]) <
                  task.sounds[0][0]
                  ? "Go higher."
                  : "Go lower."
                : "Replay and try again from the start."}
            </p>
          ) : guess.length > 0 ? (
            <p>{guess.join(" → ")} …</p>
          ) : null}
        </div>
        <footer>
          <button onClick={() => reset(false)}>
            <RotateCcw size={16} /> Retry
          </button>
          <button onClick={() => (finished ? reset(true) : setShow(true))}>
            {finished ? "Next round" : "Show answer"} <ArrowRight size={16} />
          </button>
        </footer>
      </article>
      <article>
        <label>
          <Lightbulb size={19} /> ON YOUR GUITAR
        </label>
        {lessons[index].slice(3).map((line, i) => (
          <p key={line}>
            <b>{["Listen. ", "Play. ", "Try this. "][i]}</b>
            {line}
          </p>
        ))}
        <button
          className="next"
          onClick={() => {
            complete();
            advance();
          }}
        >
          Complete lesson <ArrowRight size={18} />
        </button>
      </article>
    </>
  );
}
import { Fingerstyle } from "@app/views/fingerstyle/Fingerstyle";
import { SongTeacher } from "@app/views/songTeacher/SongTeacher";
import { getTranslation as t } from "@app/i18n";
import { TuneByEar } from "@app/views/tuneByEar/TuneByEar";
import "@app/themes/studio.css";
import { MySong, SongContext } from "@app/views/mySong/MySong";
import { useRecording } from "@app/views/mySong/useRecording";
import { getTranslation as songText } from "@app/i18n/songText";
import "@app/themes/mySong.css";
import "@app/themes/workshop.css";
import "@app/themes/controls.css";
import "@app/themes/video.css";
import { StyleView } from "@app/views/styles/StyleView";
import {
  courseStyles,
  lessonOrder,
  nextLesson,
} from "@app/views/styles/stylePatterns";
import { getTranslation as styleText } from "@app/i18n/styleText";
import "@app/themes/styles.css";
function lessonName(id: number) {
  const genre = courseStyles[id];
  return genre ? styleText("lessons")[genre].name : lessons[id][0];
}
type Activity = "lesson" | "practice" | "study" | "improv";
const songRoute = "#my-song";

const routes = [
  "match",
  "direction",
  "melody",
  "key",
  "major-minor",
  "chords",
  "solos",
  "blues",
  "jazz",
  "neo-soul",
  "by-ear",
  "fingerstyle",
  "funk",
  "bossa-nova",
  "reggae",
];
const chapters = [0, 7, 10];
function chapterOf(index: number) {
  return (
    chapters.filter(
      (start) => lessonOrder.indexOf(index) >= lessonOrder.indexOf(start),
    ).length - 1
  );
}
function App() {
  const library = useRecording();
  const [menu, setMenu] = useState(false);
  const [panel, setPanel] = useState<"lesson" | "tune" | "guide" | "song">(
    location.hash === songRoute
      ? "song"
      : location.hash === "#tune"
        ? "tune"
        : "lesson",
  );
  const [activity, setActivity] = useState<Activity>("lesson");
  const [index, setIndex] = useState(
      Math.max(0, routes.indexOf(location.hash.slice(1))),
    ),
    [done, setDone] = useState<number[]>(() => {
      try {
        return localStorage.earwoodV2
          ? JSON.parse(localStorage.earwoodV2)
          : (JSON.parse(localStorage.earwood || "[]") as number[])
              .filter((value) => value !== 6)
              .map((value) => (value === 7 ? 10 : value));
      } catch {
        return [];
      }
    });
  useEffect(() => {
    function handleHash() {
      const route = location.hash.slice(1);
      if (location.hash === songRoute) {
        setPanel("song");
      } else if (route === "tune") {
        setPanel("tune");
      } else {
        setPanel("lesson");
        setActivity("lesson");
        setIndex(Math.max(0, routes.indexOf(route)));
      }
      setMenu(false);
      window.scrollTo(0, 0);
    }
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenu(false);
      }
    }
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("keydown", close);
    return () => {
      window.removeEventListener("hashchange", handleHash);
      window.removeEventListener("keydown", close);
    };
  }, []);
  function select(i: number, mode: Activity = "lesson") {
    history.replaceState(null, "", "#" + routes[i]);
    setMenu(false);
    setPanel("lesson");
    setActivity(mode);
    setIndex(i);
    window.scrollTo(0, 0);
  }
  function complete() {
    const updated = [...new Set([...done, index])];
    setDone(updated);
    try {
      localStorage.earwoodV2 = JSON.stringify(updated);
    } catch {}
  }
  const handleSong = useCallback(
    (file?: File) => {
      if (file) {
        void library.load(file);
      }
      setPanel("song");
      setMenu(false);
      history.replaceState(null, "", songRoute);
      window.scrollTo(0, 0);
    },
    [library.load],
  );
  const handleTune = () => {
    setPanel("tune");
    setMenu(false);
    history.replaceState(null, "", "#tune");
    window.scrollTo(0, 0);
  };
  const genre = courseStyles[index];
  const extra = activity === "study" || activity === "improv";
  const handleBack = () => select(index, activity);
  const handleActivity = useCallback((mode: Activity) => {
    setActivity(mode);
    window.scrollTo(0, 0);
  }, []);
  const handlePractice = useCallback(
    () => handleActivity("practice"),
    [handleActivity],
  );
  const handleStudy = useCallback(
    () => handleActivity("study"),
    [handleActivity],
  );
  const handleLead = useCallback(
    () => handleActivity("improv"),
    [handleActivity],
  );
  const handleComplete = () => {
    complete();
    select(nextLesson(index));
  };
  return (
    <SongContext.Provider value={handleSong}>
      <main className={menu ? "menuOpen" : ""}>
        {menu && (
          <button
            aria-label={t("back")}
            className="scrim"
            onClick={() => setMenu(false)}
          />
        )}
        <aside>
          <div className="brand">
            <Guitar size={26} />
            <strong>{t("brand")}</strong>
            <button
              aria-label={t("back")}
              className="closeMenu"
              onClick={() => setMenu(false)}
            >
              <X size={19} />
            </button>
          </div>
          <button
            className="songLink"
            aria-pressed={panel === "song"}
            onClick={() => handleSong()}
          >
            <FileMusic size={18} />
            {songText("title")}
            <ChevronRight size={15} />
          </button>
          <button
            className="tuneLink"
            aria-pressed={panel === "tune"}
            onClick={handleTune}
          >
            <Ear size={18} />
            {t("tune")}
            <ChevronRight size={15} />
          </button>
          <nav aria-label={t("menu")}>
            {lessonOrder.map((i, number) => (
              <React.Fragment key={i}>
                {chapters.includes(i) && (
                  <label>{t("chapters")[chapterOf(i)]}</label>
                )}
                <button
                  className={
                    index === i && panel === "lesson" ? "selected" : ""
                  }
                  aria-current={
                    index === i && panel === "lesson" ? "page" : undefined
                  }
                  onClick={() => select(i)}
                >
                  <i>
                    {done.includes(i) ? (
                      <Check size={16} />
                    ) : (
                      String(number + 1).padStart(2, "0")
                    )}
                  </i>
                  {lessonName(i)}
                </button>
              </React.Fragment>
            ))}
          </nav>
          <div className="progress">
            <div className="between">
              {t("progress")}{" "}
              <b>
                {done.length} / {lessonOrder.length}
              </b>
            </div>
            <progress value={done.length} max={lessonOrder.length} />
          </div>
        </aside>
        <section>
          <div className="topline">
            <button
              className="openMenu"
              onClick={() => setMenu(true)}
              aria-expanded={menu}
              aria-label={t("menu")}
            >
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              <strong className="midBrand">{t("brand")}</strong>
              {panel === "lesson" && (
                <span>
                  {t("chapters")[chapterOf(index)]} <ChevronRight size={14} />
                </span>
              )}
              {panel === "song"
                ? songText("title")
                : panel === "tune"
                  ? t("tune")
                  : panel === "guide"
                    ? t("tools")
                    : lessonName(index)}
            </div>
            {panel === "lesson" && (
              <div className="switcher">
                <button
                  aria-pressed={activity === "lesson"}
                  onClick={() => handleActivity("lesson")}
                >
                  {genre ? styleText(extra ? "back" : "learn") : t("lesson")}
                </button>
                <button
                  className="practiceTab"
                  aria-pressed={activity === "practice"}
                  onClick={handlePractice}
                >
                  {genre ? styleText("practice") : t("practice")}
                </button>
              </div>
            )}
            {panel === "song" ? (
              <button className="songBack" onClick={handleBack}>
                {t("back")}
              </button>
            ) : (
              <button
                className="mobileTune compactUpload"
                aria-label={songText("title")}
                onClick={() => handleSong()}
              >
                <FileMusic size={18} />
                <span>{songText("title")}</span>
              </button>
            )}
            <button
              className="mobileTune"
              aria-label={t("tune")}
              onClick={handleTune}
            >
              <Ear size={18} />
              <span>{t("tune")}</span>
            </button>
            <button
              className="guideLink"
              title={t("tools")}
              aria-label={t("tools")}
              aria-pressed={panel === "guide"}
              onClick={() => {
                if (panel === "guide") {
                  handleBack();
                } else {
                  setPanel("guide");
                  window.scrollTo(0, 0);
                }
              }}
            >
              <BookOpen size={18} />
              <span>{t("tools")}</span>
            </button>
          </div>
          <div className="workspace">
            {panel === "song" ? (
              <MySong library={library} />
            ) : panel === "tune" ? (
              <TuneByEar onBack={handleBack} />
            ) : panel === "guide" ? (
              <>
                <button onClick={handleBack}>{t("back")}</button>
                <Guide />
              </>
            ) : genre && !extra ? (
              <StyleView
                key={genre + activity}
                genre={genre}
                practice={activity === "practice"}
                onPractice={handlePractice}
                onComplete={handleComplete}
                onStudy={index < 10 ? handleStudy : undefined}
                onLead={index < 10 ? handleLead : undefined}
              />
            ) : activity === "lesson" || activity === "study" ? (
              <SongTeacher
                key={index}
                index={index}
                onLesson={(target) =>
                  select(target, courseStyles[target] ? "study" : "lesson")
                }
                onPractice={() => {
                  setActivity(genre ? "improv" : "practice");
                  window.scrollTo(0, 0);
                }}
                onComplete={handleComplete}
              />
            ) : (
              <>
                <div className="practiceTitle">
                  <label>
                    {t("practice")} ·{" "}
                    {String(lessonOrder.indexOf(index) + 1).padStart(2, "0")}
                  </label>
                  <h1>{lessonName(index)}</h1>
                </div>
                {index === 11 ? (
                  <Fingerstyle onComplete={handleComplete} />
                ) : index >= 6 && index <= 9 ? (
                  <Solo
                    key={index}
                    styleIndex={index - 6}
                    onComplete={handleComplete}
                  />
                ) : (
                  <Exercise
                    key={index}
                    index={index}
                    complete={complete}
                    advance={() => select(nextLesson(index))}
                  />
                )}
              </>
            )}
          </div>
        </section>
      </main>
    </SongContext.Provider>
  );
}
export default App;
const root = document.getElementById("root");
if (root) {
  createRoot(root).render(<App />);
}
