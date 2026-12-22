// Copyright 2026 Earwood
import { ChordFinder } from "@app/views/mySong/chords/ChordFinder";
import type { Recording } from "@app/views/mySong/useRecording";
import { VideoImport } from "@app/views/mySong/youtube/VideoImport";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";
import React, { useState } from "react";
import {
  AudioLines,
  Upload,
  Play,
  LockKeyhole,
  Headphones,
  KeyRound,
  Guitar,
  Music2,
  Hand,
  Mic,
  Volume2,
  ChevronRight,
} from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import { Instrument } from "@app/components/Instrument";
import { ChordShapePicker } from "@app/components/ChordShapePicker";
import type { ShapeControls } from "@app/hooks/useChordShapes";
import { placesForFrets, selectedShape } from "@app/common/music/chordShapes";
import { pitch } from "@app/common/music/arrangements";
import { chordAt } from "@app/common/music/backing";
import { play } from "@app/common/audio/audio";

const chords = ["C", "G", "Am", "Em", "D"];
const symbols = [Headphones, KeyRound, Guitar, Music2, Hand, Mic];
interface SongWelcomeProps {
  controls: ShapeControls;
  dragging: boolean;
  onChoose: () => void;
  onDemo: () => void;
  onImport: (link: VideoLink) => void;
  onResult: (track: Recording) => void;
}
export function SongWelcome({
  controls,
  dragging,
  onChoose,
  onDemo,
  onImport,
  onResult,
}: Readonly<SongWelcomeProps>) {
  const [finding, setFinding] = useState(false);
  const [shape, setShape] = useState(chords[0]);
  const original = placesForFrets(chordAt(shape, 0).frets);
  const selected = selectedShape(shape, controls.preferences);
  const grip = selected?.places ?? original;
  function sound(symbol: string) {
    setShape(symbol);
    play(
      [
        selectedShape(symbol, controls.preferences)?.places.map(pitch) ??
          chordAt(symbol, 0).pitches,
      ],
      1.1,
      false,
      undefined,
      0,
      1,
      false,
      undefined,
      0.042,
    );
  }
  return (
    <>
      <div className={"songCover" + (dragging ? " dragging" : "")}>
        <div className="coverCopy">
          <label>
            <AudioLines size={19} />
            {t("workshop")}
          </label>
          <h1>
            {t("coverTitle")} <em>{t("coverAccent")}</em>
          </h1>
          <p>{t("lessonIntro")}</p>
          <VideoImport onImport={onImport} />
          <div className="uploadActions">
            <button
              className="chooseTrack"
              aria-expanded={finding}
              aria-controls="welcome-chords"
              onClick={() => setFinding((open) => !open)}
            >
              <Guitar size={17} />
              {t("msgFindChords")}
            </button>
            <button className="tryTrack" onClick={onChoose}>
              <Upload size={17} />
              {t("choose")}
            </button>
            <button className="tryTrack" onClick={onDemo}>
              <Play size={14} fill="currentColor" />
              {t("demo")}
            </button>
          </div>
          <small className="demoHint">{t("msgDemoIntro")}</small>
        </div>
      </div>
      <div id="welcome-chords" hidden={!finding}>
        {finding && <ChordFinder controls={controls} onResult={onResult} />}
      </div>
      <ol className="lessonSequence" aria-label={t("songPath")}>
        {symbols.map((Icon, index) => (
          <li key={t("steps")[index]}>
            <Icon size={19} strokeWidth={1.8} />
            {index === 5 ? t("goMic") : t("steps")[index]}
            {index < symbols.length - 1 && <ChevronRight size={13} />}
          </li>
        ))}
      </ol>
      <div className="warmup">
        <div className="warmHeading">
          <div>
            <h2>{t("freePlay")}</h2>
            <p>{t("warmupTip")}</p>
          </div>
          <div className="chordStrip" aria-label={t("warmupChoices")}>
            {chords.map((chord) => (
              <button
                aria-pressed={shape === chord}
                key={chord}
                onClick={() => sound(chord)}
              >
                {chord}
              </button>
            ))}
            <button
              onClick={() => sound(shape)}
              title={t("previewChord")}
              aria-label={t("previewChord")}
            >
              <Volume2 size={16} />
            </button>
          </div>
        </div>
        <ChordShapePicker
          symbol={shape}
          original={original}
          controls={controls}
          showPreference={!finding}
        />
        <Instrument grip={grip} chordShape={grip} barre={selected?.barre} />
      </div>
      <div className="privacyLine">
        <LockKeyhole size={13} />
        {t("privacy")}
      </div>
    </>
  );
}
