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
import { chordAt } from "@app/common/music/backing";
import { play } from "@app/common/audio/audio";

const chords = ["C", "G", "Am", "Em", "D"];
const symbols = [Headphones, KeyRound, Guitar, Music2, Hand, Mic];
interface SongWelcomeProps {
  dragging: boolean;
  onChoose: () => void;
  onDemo: () => void;
  onImport: (link: VideoLink) => void;
  onResult: (track: Recording) => void;
}
export function SongWelcome({
  dragging,
  onChoose,
  onDemo,
  onImport,
  onResult,
}: Readonly<SongWelcomeProps>) {
  const [finding, setFinding] = useState(false);
  const [shape, setShape] = useState(chords[0]);
  const grip = chordAt(shape, 0).strings.map(
    (position) => String(6 - position.string) + position.fret,
  );
  function sound(symbol: string) {
    setShape(symbol);
    play(
      [chordAt(symbol, 0).pitches],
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
        {finding && <ChordFinder onResult={onResult} />}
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
        <Instrument grip={grip} chordShape={grip} />
      </div>
      <div className="privacyLine">
        <LockKeyhole size={13} />
        {t("privacy")}
      </div>
    </>
  );
}
