// Copyright 2026 Earwood
import React, {
  createContext,
  useState,
  useCallback,
  useMemo,
  useRef,
} from "react";
import {
  AudioLines,
  Upload,
  ArrowRight,
  ArrowLeft,
  Mic,
  Play,
  Square,
  Check,
} from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import { demoFile } from "@app/views/mySong/songDemo";
import {
  useProject,
  useRecording,
  type Recording,
} from "@app/views/mySong/useRecording";
import { SongTransport } from "@app/views/mySong/components/SongTransport";
import {
  HarmonyChoices,
  HintPanel,
  MelodyChoices,
} from "@app/views/mySong/components/SongChoices";
import { Instrument } from "@app/components/Instrument";
import {
  BarreToggle,
  ChordShapePicker,
} from "@app/components/ChordShapePicker";
import { useChordShapes, type ShapeControls } from "@app/hooks/useChordShapes";
import { selectedShape } from "@app/common/music/chordShapes";
import { ScoreTab } from "@app/views/songTeacher/components/ScoreTab";
import { Listener } from "@app/components/Listener";
import { play } from "@app/common/audio/audio";
import { names } from "@app/common/music/backing";
import { pitch, placeLabel, Piece } from "@app/common/music/arrangements";
import {
  analyzeSlice,
  pitchClass,
  type Harmony,
} from "@app/views/mySong/songAnalysis";
import {
  arrangePhrase,
  extendBars,
  minimumBar,
  chordAtBeat,
  chordShape,
  counts,
  division,
  label,
  marker,
  nextPhrase,
  pickPlace,
  positionsText,
  tabText,
  timeAt,
  type Part,
  type Phrase,
} from "@app/views/mySong/songDraft";
import { SongWelcome } from "@app/views/mySong/components/SongWelcome";
import { BarWalk } from "@app/views/mySong/components/BarWalk";
import { PracticeCoach } from "@app/views/mySong/components/PracticeCoach";
import { SongDraftActions } from "@app/views/mySong/components/SongDraftActions";
import { practiceRow, type PracticePart } from "@app/views/mySong/practice";
import {
  combineBar,
  suggestBar,
  hasMusic,
  barIdentity,
} from "@app/views/mySong/barGuide";
import { useSongPlayer } from "@app/views/mySong/useSongPlayer";
import { ChordFinder } from "@app/views/mySong/chords/ChordFinder";
import { ChordStrip } from "@app/views/mySong/youtube/ChordStrip";
import { guitarReference } from "@app/views/mySong/youtube/chartRecording";
import { indexAt } from "@app/views/mySong/youtube/chordChart";
import { YouTubeLesson } from "@app/views/mySong/youtube/YouTubeLesson";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";
export const SongContext = createContext<(file?: File) => void>(() => {});
interface MySongProps {
  library: ReturnType<typeof useRecording>;
}
export function MySong({ library }: Readonly<MySongProps>) {
  const shapeControls = useChordShapes();
  const { recording, loading, failed, load, video, importVideo, acceptLocal } =
    library;
  const [choosing, setChoosing] = useState(false);
  const handleReplace = useCallback(() => {
    setChoosing(true);
    window.scrollTo(0, 0);
  }, []);
  const handleLocal = useCallback(
    (track: Recording) => {
      acceptLocal(track);
      setChoosing(false);
      window.scrollTo(0, 0);
    },
    [acceptLocal],
  );
  const handleImport = useCallback(
    (link: VideoLink) => {
      importVideo(link);
      setChoosing(false);
    },
    [importVideo],
  );
  const handleLoad = useCallback(
    (file: File, isDemo = false) => {
      setChoosing(false);
      return isDemo ? load(file, true) : load(file);
    },
    [load],
  );
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const choose = useCallback(() => input.current?.click(), []);
  return (
    <div
      className="mySong"
      aria-busy={loading}
      onDragOver={(event) => {
        event.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDrag(false);
        const file = event.dataTransfer.files[0];
        if (file) {
          void handleLoad(file);
        }
      }}
    >
      <input
        hidden
        aria-label={t("file")}
        ref={input}
        type="file"
        accept="audio/*,.m4a,.flac,.wav,.mp3,.ogg,.aac,.opus"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) {
            void handleLoad(file);
          }
          event.target.value = "";
        }}
      />
      {failed && <p role="alert">{t("failure")}</p>}
      {loading ? (
        <div className="loadSong" role="status">
          <AudioLines />
          {t("loading")}
        </div>
      ) : video && !choosing ? (
        <YouTubeLesson
          controls={shapeControls}
          key={video.id}
          link={video}
          onReplace={handleReplace}
          onResult={handleLocal}
        >
          {(track) => (
            <SongWorkshop
              shapeControls={shapeControls}
              key={
                track.storageKey +
                ("player" in track.file ? ".player" : ".guide")
              }
              recording={track}
              onReplace={handleReplace}
            />
          )}
        </YouTubeLesson>
      ) : recording && !choosing ? (
        <SongWorkshop
          shapeControls={shapeControls}
          key={recording.storageKey}
          recording={recording}
          onResult={handleLocal}
          onReplace={handleReplace}
        />
      ) : (
        <>
          {choosing && (
            <button className="resumeSong" onClick={() => setChoosing(false)}>
              <ArrowLeft size={16} />
              {t("backToSong")}
            </button>
          )}
          <SongWelcome
            controls={shapeControls}
            onResult={handleLocal}
            onImport={handleImport}
            dragging={drag}
            onChoose={choose}
            onDemo={() => void handleLoad(demoFile(), true)}
          />
        </>
      )}
    </div>
  );
}
const parts: Part[] = ["melody", "bass", "pinch", "full"];
const layerPrompts = {
  bass: "bassCue",
  melody: "melodyCue",
  pinch: "pinchCue",
  full: "fullCue",
} as const;
const emptySounds: number[][] = [];
interface WorkshopProps {
  shapeControls: ShapeControls;
  recording: Recording;
  onResult?: (track: Recording) => void;
  onReplace: () => void;
}
function SongWorkshop({
  shapeControls,
  recording,
  onReplace,
  onResult,
}: Readonly<WorkshopProps>) {
  const { file, study, chart } = recording;
  const { preferences } = shapeControls;
  const noSamples = !study.samples.length;
  const videoSource = "player" in file;
  const title = videoSource ? file.name : file.name.replace(/\.[^.]+$/, "");
  const { project, setProject, temporary } = useProject(recording);
  const { selected, bars, step, key } = project;
  const bar = bars[selected];
  const chartStep = Boolean(chart && step === 2);
  const [column, setColumn] = useState(0),
    [part, setPart] = useState<Part>("full"),
    [guess, setGuess] = useState<Harmony | null>(null),
    [hints, setHints] = useState(false),
    [message, setMessage] = useState(""),
    [heard, setHeard] = useState<number | null>(null);
  const [walkOpen, setWalkOpen] = useState(true);
  const [example, setExample] = useState<string[]>();
  const [practicePart, setPracticePart] = useState<PracticePart>("melody");
  const [notice, setNotice] = useState("");
  const estimate = useMemo(
    () => suggestBar(study, bar, recording.isDemo),
    [study, bar, recording.isDemo],
  );
  const guided = useMemo(
    () => combineBar(bar, estimate.suggestion),
    [bar, estimate],
  );
  const home = key ?? study.keys[0] ?? null;
  const preceding = bars[selected - 1];
  const previousBar = useMemo(() => {
    if (!preceding || preceding.changes.some(Boolean)) {
      return preceding;
    }
    return suggestBar(study, preceding, recording.isDemo).suggestion;
  }, [study, preceding, recording.isDemo]);
  const playingPart = step === 3 ? "melody" : part;
  const rows = useMemo(
    () =>
      bars.map((item, i) => {
        if (chartStep) {
          return practiceRow(item, "chords", preferences);
        }
        if (i === selected && step === 5) {
          return practiceRow(guided, practicePart, preferences);
        }
        const preview = i === selected && step === 4 && walkOpen;
        return arrangePhrase(preview ? guided : item, playingPart);
      }),
    [
      bars,
      playingPart,
      step,
      selected,
      guided,
      practicePart,
      walkOpen,
      chartStep,
      preferences,
    ],
  );
  // Only synthetic guides follow the fingering choice. Keep uploaded audio and videos intact.
  const renderGuide = useMemo(() => {
    if (
      !chart ||
      !noSamples ||
      videoSource ||
      (!preferences.preferBarre && !Object.keys(preferences.choices).length)
    ) {
      return;
    }
    return () => guitarReference(chart, preferences);
  }, [chart, noSamples, videoSource, preferences]);
  const player = useSongPlayer({
    file,
    renderGuide,
    duration: study.duration,
    bars,
    rows,
    selected,
  });
  const { pause, start } = player;
  const unit = division(bar.meter);
  const beat = Math.floor(column / unit);
  const current = chordAtBeat(bar, beat);
  const sliceFirst = step === 2 ? beat * unit : column;
  const sliceWidth = step === 2 ? unit : 1;
  const sliceHints = useMemo(
    () =>
      analyzeSlice(
        study,
        timeAt(bar, sliceFirst),
        timeAt(bar, sliceFirst + sliceWidth),
      ),
    [bar, study, sliceFirst, sliceWidth],
  );
  const listening = player.mode && player.mode !== "song";
  const followTrack = chartStep && player.mode === "song";
  const shown = followTrack
    ? indexAt(bars, player.time)
    : player.mode === "all"
      ? player.frame.bar
      : selected;
  const currentBar = bars[shown];
  const position = followTrack
    ? Math.max(
        0,
        Math.min(
          currentBar.melody.length - 1,
          Math.floor(
            ((player.time - currentBar.start) * currentBar.melody.length) /
              (currentBar.end - currentBar.start),
          ),
        ),
      )
    : listening
      ? player.frame.column
      : column;
  const row = rows[shown];
  const cell = row[position] ?? row[0];
  const choosing = step === 1 || step === 2;
  const candidate = guess ?? (step === 1 ? key : current);
  const soundingChord = chordAtBeat(
    bars[shown],
    Math.floor(position / division(bars[shown].meter)),
  );
  const displayed =
    chartStep && player.mode
      ? soundingChord
      : step === 2 && player.mode === "bar" && !guess
        ? soundingChord
        : candidate;
  const shape = useMemo(
    () => (choosing && displayed ? chordShape(displayed, preferences) : []),
    [choosing, displayed, preferences],
  );
  const illustration = example && !listening && !choosing;
  const active = illustration ? example : choosing ? shape : cell.places;
  const alternateBass =
    cell?.bass[0] &&
    soundingChord &&
    pitchClass(pitch(cell.bass[0])) !== soundingChord.root;
  const positions = choosing ? shape : row.flatMap((item) => item.places);
  const hasChord = Boolean(bar.changes[0]);
  const hasMelody = bar.melody.some(Boolean);
  const completed = [
    step > 0,
    Boolean(key),
    hasChord,
    hasMelody,
    hasChord && hasMelody,
  ];
  const canAdvance =
    selected + 1 < bars.length || study.duration - bar.end >= minimumBar;
  const handleColumn = useCallback(
    (number: number) => {
      pause();
      setColumn(number);
      setExample(undefined);
      setNotice("");
      setMessage("");
      setGuess(null);
      setHeard(null);
    },
    [pause],
  );
  const handleStep = useCallback(
    (number: number) => {
      handleColumn(0);
      setHints(false);
      if (number === 5) {
        setPracticePart(
          step === 4 && part !== "pinch"
            ? part
            : step === 2
              ? "chords"
              : "melody",
        );
      }
      setProject((previous) => ({ ...previous, step: number }));
    },
    [handleColumn, setProject, part, step],
  );
  const handleEdit = useCallback(
    (replacement: Phrase, keepPlaying = false) => {
      if (!keepPlaying) {
        pause();
      }
      setExample(undefined);
      setProject((previous) => ({
        ...previous,
        bars: previous.bars.map((value, i) =>
          i === previous.selected ? replacement : value,
        ),
      }));
    },
    [pause, setProject],
  );
  const handleTiming = useCallback(
    (replacement: Phrase) => {
      if (player.mode === "song") {
        setColumn(0);
        handleEdit(replacement, true);
        return;
      }
      handleColumn(0);
      handleEdit(replacement);
    },
    [handleColumn, handleEdit, player.mode],
  );
  const handleSelect = useCallback(
    (number: number) => {
      handleColumn(0);
      setHints(false);
      const fresh = number === bars.length;
      if (fresh && study.duration - bar.end < minimumBar) {
        return;
      }
      const next = fresh ? nextPhrase(bar, study.duration) : bars[number];
      player.seek(next.start);
      setProject((previous) => ({
        ...previous,
        bars: fresh ? [...previous.bars, next] : previous.bars,
        selected: number,
        step: fresh ? 0 : previous.step,
      }));
    },
    [bar, bars, handleColumn, player.seek, setProject, study.duration],
  );
  const handleChartSelect = useCallback(
    (number: number) => {
      handleSelect(number);
      const beatIndex = bars[number].changes.findIndex(Boolean);
      if (beatIndex < 0) {
        return;
      }
      const choice = bars[number].changes[beatIndex];
      setColumn(beatIndex * division(bars[number].meter));
      if (choice) {
        play([chordShape(choice, preferences).map(pitch)], 0.9);
      }
    },
    [handleSelect, bars, preferences],
  );
  const handleHearKey = useCallback(
    (choice: Harmony) => {
      pause();
      play([chordShape(choice, preferences).map(pitch)], 1.1);
    },
    [pause, preferences],
  );
  const handleChartPlay = useCallback(() => {
    start("all");
  }, [start]);
  const handleShapeChange = useCallback(() => {
    if (chartStep && player.mode) {
      handleSelect(shown);
      handleColumn(position);
      return;
    }
    pause();
  }, [
    chartStep,
    player.mode,
    handleSelect,
    shown,
    handleColumn,
    position,
    pause,
  ]);
  const handleRemap = useCallback(() => {
    if (
      bars.slice(selected + 1).some(hasMusic) &&
      !window.confirm(t("remapConfirm"))
    ) {
      return;
    }
    handleColumn(0);
    setProject((previous) => ({
      ...previous,
      bars: [...bars.slice(0, selected), ...extendBars(bar, study.duration)],
    }));
    setNotice(t("mapped"));
  }, [bar, bars, handleColumn, selected, setProject, study.duration]);
  const handleSaveDraft = useCallback(
    (result: Phrase[]) => {
      handleColumn(0);
      setProject((previous) => ({
        ...previous,
        key: previous.key ?? home,
        bars: result,
      }));
      setNotice(t("draftReady"));
    },
    [handleColumn, home, setProject],
  );
  const handleSaveGuide = useCallback(() => {
    handleColumn(0);
    handleEdit(guided);
    if (!key && home) {
      setProject((previous) => ({ ...previous, key: home }));
    }
    setNotice(t("remembered"));
  }, [guided, handleColumn, handleEdit, home, key, setProject]);
  const handleShow = useCallback(
    (count: number, places: string[], harmony?: Harmony) => {
      handleColumn(count);
      setExample(places);
      if (harmony) {
        setGuess(harmony);
      }
    },
    [handleColumn],
  );
  const handlePracticePart = useCallback(
    (value: PracticePart) => {
      handleColumn(0);
      setPracticePart(value);
    },
    [handleColumn],
  );
  const handleDelete = useCallback(() => {
    if (bars.length <= 1 || !window.confirm(t("removeWarning"))) {
      return;
    }
    handleColumn(0);
    const remaining = bars.filter((_, index) => index !== selected);
    const next = Math.min(selected, remaining.length - 1);
    player.seek(remaining[next].start);
    setHints(false);
    setProject((previous) => ({
      ...previous,
      bars: remaining,
      selected: next,
    }));
  }, [bars, selected, handleColumn, player.seek, setProject]);
  const handleTry = useCallback(
    (choice: Harmony) => {
      setGuess(choice);
      setMessage("");
      play([chordShape(choice, preferences).map(pitch)], 0.9);
    },
    [preferences],
  );
  const handleRoot = useCallback(() => {
    if (candidate) {
      play([[pitch(chordShape(candidate, preferences)[0])]], 0.9, true);
    }
  }, [candidate, preferences]);
  const handleKeep = useCallback(() => {
    if (!candidate) {
      return;
    }
    pause();
    if (step === 1) {
      setProject((previous) => ({ ...previous, key: candidate }));
    } else {
      handleEdit({
        ...bar,
        changes: bar.changes.map((value, i) =>
          i === beat ? candidate : value,
        ),
      });
    }
    setGuess(null);
    setMessage(
      t(step === 1 ? "key" : "tone") + " · " + label(candidate) + " ✓",
    );
  }, [bar, beat, candidate, handleEdit, pause, setProject, step]);
  const handleNote = useCallback(
    (place: string) => {
      handleEdit({
        ...bar,
        melody: bar.melody.map((value, i) => (i === column ? place : value)),
      });
      setMessage("");
      setHeard(null);
    },
    [bar, column, handleEdit],
  );
  const handlePick = useCallback(
    (note: number, string: number, fret: number) => {
      if (choosing) {
        setGuess({
          root: pitchClass(note),
          quality: candidate?.quality ?? "major",
        });
        setMessage("");
      }
      if (step === 3) {
        if (string > 3) {
          setMessage(t("upper"));
          return;
        }
        handleNote(String(string) + fret);
      }
    },
    [candidate, choosing, step, handleNote],
  );
  const preview = useCallback(
    (index: number) => {
      const notes = row[index].places.map(pitch);
      if (shown !== selected) {
        handleSelect(shown);
      }
      handleColumn(index);
      if (notes.length) {
        play([notes], 0.85, true, undefined, 0, 1, false, undefined, 0);
      }
    },
    [row, shown, selected, handleColumn, handleSelect],
  );
  const handleHint = useCallback(
    (place: string) => {
      handleNote(place);
      play([[pitch(place)]], 0.8);
    },
    [handleNote],
  );
  const handleHear = useCallback((note: number) => {
    setHeard(note);
    return t("micHeard") + " " + names[pitchClass(note)];
  }, []);
  const handleMic = () => {
    if (heard === null) {
      return;
    }
    if (choosing) {
      handleTry({
        root: pitchClass(heard),
        quality: candidate?.quality ?? "major",
      });
    } else {
      handleHint(pickPlace(heard));
    }
    setHeard(null);
  };
  const handleDownload = () => {
    const url = URL.createObjectURL(
      new Blob([tabText(file.name, project)], { type: "text/plain" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = title + "-fingerstyle.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const showPlayer = step === 4 || step === 3;
  const playArrangement = (all: boolean) => {
    if (
      !(all ? rows : [row]).some((cells) =>
        cells.some((item) => item.places.length),
      )
    ) {
      setMessage(t("hold"));
      return;
    }
    setMessage("");
    start(all ? "all" : "guitar");
  };
  // With a chart, the guitar and playback sit right under the chord strip so a tapped bar is played where you see it.
  const guitar = (
    <>
      {choosing &&
        (displayed ? (
          <ChordShapePicker
            symbol={label(displayed)}
            original={chordShape(displayed)}
            defaultLabel="msgCompactShape"
            controls={shapeControls}
            onChange={handleShapeChange}
          />
        ) : (
          <BarreToggle controls={shapeControls} onChange={handleShapeChange} />
        ))}
      <Instrument
        key={step}
        grip={active}
        chordShape={shape}
        barre={
          choosing && displayed
            ? selectedShape(label(displayed), preferences)?.barre
            : undefined
        }
        previewStrums
        active={active.map(pitch)}
        positions={positions.map(marker)}
        onPick={handlePick}
      />
      {active.length > 0 && (
        <div className="pickInfo">
          <b>
            {choosing && displayed
              ? label(displayed)
              : t("bar") +
                " " +
                (shown + 1) +
                " · " +
                cell.symbol +
                " · " +
                counts(bars[shown].meter)[position]}
          </b>
          {choosing || illustration ? (
            <small>{positionsText(active)}</small>
          ) : (
            active.map((place) => (
              <small key={place}>
                {t(
                  cell.bass.includes(place)
                    ? "thumb"
                    : place[0] === "1"
                      ? "ring"
                      : place[0] === "2"
                        ? "middle"
                        : "index",
                )}{" "}
                · {placeLabel(place)}
              </small>
            ))
          )}
        </div>
      )}
    </>
  );
  const transport = (
    <>
      <SongTransport
        guitarGuide={Boolean(chart && noSamples && !videoSource)}
        player={player}
        study={study}
        bar={bar}
        step={step}
        index={selected}
        bars={bars}
        onDelete={handleDelete}
        onRemap={handleRemap}
        onEdit={handleTiming}
        onSelect={handleSelect}
      />
      {notice && (
        <p className="coachNotice" role="status">
          {notice}
        </p>
      )}
    </>
  );
  return (
    <article className="songStudio">
      {!videoSource && (!chart || recording.local) && (
        <div className="fileHeading">
          <div className="disc">
            <AudioLines />
          </div>
          <div>
            <label>
              {t("bar")} {shown + 1} / {bars.length}
              {key ? " · " + t("key") + " " + label(key) : ""}
            </label>
            <h1 title={file.name}>{title}</h1>
          </div>
          <button
            onClick={() => {
              pause();
              onReplace();
            }}
          >
            {recording.isDemo ? <ArrowLeft size={16} /> : <Upload size={16} />}
            {t(recording.isDemo ? "msgBackSongs" : "swap")}
          </button>
        </div>
      )}
      {recording.isDemo && (step === 0 || (chart && step === 2)) && (
        <p className="demoNote">
          {t(chart && step === 2 ? "msgDemoChart" : "msgDemoListen")}
        </p>
      )}
      {onResult && !chart && (
        <ChordFinder
          controls={step === 0 ? shapeControls : undefined}
          onPause={pause}
          source={recording}
          onResult={onResult}
        />
      )}
      {recording.local && noSamples && (
        <p className="guideIntro">{t("msgGuideOnly")}</p>
      )}
      <div className="pathSteps">
        {t("steps").map((name, i) => (
          <button
            key={name}
            aria-label={i + 1 + " " + name}
            aria-pressed={i === step}
            onClick={() => handleStep(i)}
          >
            <i>{i < step && completed[i] ? <Check size={13} /> : i + 1}</i>
            {name}
          </button>
        ))}
      </div>
      {chart && chartStep && (
        <ChordStrip
          chart={chart}
          local={recording.local}
          shown={shown}
          bars={bars}
          playing={player.mode === "all"}
          onSelect={handleChartSelect}
          onPlay={handleChartPlay}
          onHearKey={handleHearKey}
        />
      )}
      {chartStep && (
        <div className="studioBoard chartGuitar">
          {guitar}
          {transport}
        </div>
      )}
      <div className="instruction">
        <div className="between">
          <h2>{t("titles")[step]}</h2>
          <div className="stepActions">
            {step > 0 && (
              <button
                aria-label={t("back")}
                className="backStep"
                onClick={() => handleStep(step - 1)}
              >
                <ArrowLeft size={16} />
              </button>
            )}
            {step === 4 ? (
              <button className="next" onClick={() => handleStep(5)}>
                <Mic size={15} />
                {t("goMic")}
              </button>
            ) : step === 5 ? (
              canAdvance && (
                <button
                  className="next"
                  onClick={() => {
                    handleSelect(selected + 1);
                    handleStep(0);
                  }}
                >
                  {t("nextLesson")} <ArrowRight size={15} />
                </button>
              )
            ) : (
              <button className="next" onClick={() => handleStep(step + 1)}>
                {t("next")}
                <ArrowRight size={15} />
              </button>
            )}
          </div>
        </div>
        <p>
          {step === 5
            ? t("coachPrompt")
            : chart && noSamples && step === 3
              ? t("msgGuideAdvice")
              : t("prompts")[step]}
        </p>
        {(step === 1 || step === 3) && (
          <details className="stepCompare">
            <summary>{t("keyVsMelody")}</summary>
            <dl>
              {t("keyVsMelodyPoints").map(([term, meaning]) => (
                <div key={term}>
                  <dt>{term}</dt>
                  <dd>{meaning}</dd>
                </div>
              ))}
            </dl>
          </details>
        )}
        {step < 5 && (
          <BarWalk
            preferences={preferences}
            video={noSamples}
            original={bar}
            previous={previousBar}
            guided={guided}
            home={home}
            step={step}
            index={selected}
            exact={estimate.exact}
            open={walkOpen}
            onToggle={() => {
              handleColumn(0);
              setWalkOpen((value) => !value);
            }}
            onShow={handleShow}
            onSave={handleSaveGuide}
            onListen={(count, width) => start("slice", count, width)}
          />
        )}
      </div>
      <div className="studioBoard">
        {!chartStep && transport}
        {step === 5 && (
          <PracticeCoach
            key={selected + barIdentity(guided)}
            row={rows[selected]}
            controls={shapeControls}
            bar={guided}
            original={bar}
            index={selected}
            part={practicePart}
            player={player}
            onPart={handlePracticePart}
            onEdit={() => handleStep(practicePart === "melody" ? 3 : 2)}
            onNext={canAdvance ? () => handleSelect(selected + 1) : undefined}
          />
        )}
        {step === 0 && (
          <div className="listenStart">
            <b>{t("goals")[0]}</b>
            <button className="next" onClick={() => handleStep(1)}>
              {t("home")} <ArrowRight size={15} />
            </button>
          </div>
        )}
        {choosing &&
          !(chartStep && (player.mode === "song" || player.mode === "all")) && (
            <HarmonyChoices
              places={shape}
              keyStep={step === 1}
              guess={candidate}
              currentKey={key}
              bar={bar}
              beat={beat}
              onTry={handleTry}
              onKeep={handleKeep}
              onRoot={handleRoot}
              onRemove={() => {
                handleEdit({
                  ...bar,
                  changes: bar.changes.map((item, i) =>
                    i === beat ? null : item,
                  ),
                });
                handleColumn(column);
              }}
              onBeat={(number) => handleColumn(number * unit)}
              onListen={() => start("slice", beat * unit, unit)}
            />
          )}
        {step === 3 && (
          <MelodyChoices
            bar={bar}
            column={column}
            onColumn={handleColumn}
            onListen={() => start("slice", column)}
            onClear={() => handleNote("")}
          />
        )}
        {!noSamples && step > 0 && step < 4 && (
          <HintPanel
            step={step}
            open={hints}
            hints={sliceHints}
            melody={bar.melody[column]}
            choices={step === 1 ? study.keys : sliceHints.chords}
            guess={candidate}
            onNote={handleHint}
            onTry={handleTry}
            onToggle={() => setHints(!hints)}
          />
        )}
        {step === 4 && (!hasChord || !hasMelody) && (
          <div className="songActions pending">
            <small>
              {t(walkOpen && hasMusic(guided) ? "suggestedPreview" : "missing")}
            </small>
            {!hasChord && (
              <button onClick={() => handleStep(2)}>{t("goChords")}</button>
            )}
            {!hasMelody && (
              <button onClick={() => handleStep(3)}>{t("goTune")}</button>
            )}
          </div>
        )}
        {showPlayer && (
          <div className="songActions arrangementActions">
            {step === 4 &&
              parts.map((name) => (
                <button
                  key={name}
                  aria-pressed={part === name}
                  onClick={() => {
                    pause();
                    setPart(name);
                    setMessage("");
                  }}
                >
                  {t(name === "pinch" ? "pinched" : name)}
                </button>
              ))}
            <button
              className="next"
              disabled={!row.some((item) => item.places.length)}
              onClick={() => playArrangement(false)}
            >
              {player.mode === "guitar" ? (
                <Square size={14} />
              ) : (
                <Play size={14} />
              )}
              {t(
                player.mode === "guitar"
                  ? "pause"
                  : step === 3
                    ? "playMelody"
                    : "playGuitar",
              )}
            </button>
            <button
              disabled={!row.some((item) => item.places.length)}
              aria-pressed={player.mode === "compare"}
              onClick={() => start("compare")}
            >
              {t(player.mode === "compare" ? "pause" : "compareSong")}
            </button>
            {step === 4 && bars.filter(hasMusic).length > 1 && (
              <button onClick={() => playArrangement(true)}>
                {t(player.mode === "all" ? "pause" : "playAll")}
              </button>
            )}
          </div>
        )}
        {step === 4 && <p className="linkNotes">{t(layerPrompts[part])}</p>}
        {player.mode === "compare" && (
          <p className="linkNotes">{t("listenBack")}</p>
        )}
        {message && (
          <p className="songMessage" role="status">
            {message}
          </p>
        )}
        {step > 0 && step < 5 && (
          <>
            {!chartStep && guitar}
            {step === 4 && alternateBass && (
              <p className="linkNotes">{t("inversion")}</p>
            )}
            {showPlayer && (
              <ScoreTab
                piece={Piece.Notebook}
                row={row}
                column={position}
                hidden={false}
                labels={counts(bars[shown].meter)}
                onPreview={preview}
              />
            )}
            {step < 4 && (
              <div className="captureMic">
                <Listener
                  capture={step === 3 ? "melody" : "harmony"}
                  comment={handleHear}
                  solo
                  sounds={emptySounds}
                  playing={Boolean(player.mode)}
                  finished={false}
                  onMatch={() => {}}
                />
                {heard !== null && (
                  <button className="next" onClick={handleMic}>
                    {t("micUse")} · {names[pitchClass(heard)]}
                  </button>
                )}
              </div>
            )}
            <details>
              <summary>{t("earCheck")}</summary>
              <p>
                {t(step === 4 ? "guide" : step === 3 ? "write" : "familyHelp")}{" "}
                {step < 3 ? t("flat") : ""}
              </p>
              {choosing && <p>{t("rootHelp")}</p>}
              <p>{t("goals")[step]}</p>
            </details>
          </>
        )}
      </div>
      <SongDraftActions
        bars={bars}
        recording={recording}
        temporary={temporary}
        onSave={handleSaveDraft}
        onDownload={handleDownload}
      />
    </article>
  );
}
