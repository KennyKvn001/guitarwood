// Copyright 2026 Earwood
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Mic,
  MonitorSpeaker,
  Guitar,
  AudioLines,
  Upload,
  Square,
} from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import { BarreToggle } from "@app/components/ChordShapePicker";
import type { ShapeControls } from "@app/hooks/useChordShapes";
import { readLocalGuide } from "@app/views/mySong/chords/localChords";
import {
  useLocalAnalysis,
  type LocalOptions,
} from "@app/views/mySong/chords/useLocalAnalysis";

interface ChordFinderProps extends LocalOptions {
  controls?: ShapeControls;
  onPause?: () => void;
}
function ListeningTime() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const timer = window.setInterval(
      () => setElapsed(Math.floor((Date.now() - start) / 1000)),
      500,
    );
    return () => window.clearInterval(timer);
  }, []);
  return (
    <time>
      {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
    </time>
  );
}
export function ChordFinder(props: Readonly<ChordFinderProps>) {
  const { reference, source, onResult, onPause } = props;
  const { activity, progress, start, finish, cancel, problem } =
    useLocalAnalysis(props);
  const upload = useRef<HTMLInputElement>(null);
  const file = source?.file;
  const saved = useMemo(
    () => (file ? undefined : readLocalGuide(reference)),
    [file, reference],
  );
  const tabAvailable =
    typeof navigator.mediaDevices?.getDisplayMedia === "function" &&
    typeof MediaRecorder !== "undefined";
  const listening = activity === "listening";
  const busy = activity !== "idle";
  function handleInput(input: File | "mic" | "tab") {
    onPause?.();
    void start(input);
  }
  return (
    <div className="analyzePanel localAnalysis">
      <div className="analysisCopy">
        {busy ? (
          <>
            <b role="status">
              <AudioLines size={18} />
              {t(
                listening
                  ? "msgListening"
                  : activity === "permission"
                    ? "msgWaitingInput"
                    : "msgAnalyzingLocal",
              )}{" "}
              {listening ? (
                <ListeningTime />
              ) : progress > 0 ? (
                " · " + progress + "%"
              ) : (
                ""
              )}
            </b>
            {activity === "analyzing" && (
              <progress
                value={progress || undefined}
                max={100}
                aria-label={t("msgAnalyzingLocal")}
              />
            )}
            <small>
              {t(
                listening
                  ? "msgListeningHint"
                  : activity === "permission"
                    ? "msgAccessHint"
                    : "msgLocalProgress",
              )}
            </small>
          </>
        ) : (
          <>
            <b>
              <AudioLines size={18} />
              {t("msgFindLocal")}
            </b>
            <small>
              {t(
                file
                  ? "msgLocalFile"
                  : reference
                    ? tabAvailable
                      ? "msgLocalReference"
                      : "msgLocalSpeaker"
                    : "msgLocalHelp",
              )}
            </small>
          </>
        )}
      </div>
      {props.controls && (
        <BarreToggle controls={props.controls} onChange={onPause} />
      )}
      <div className="analysisActions">
        {busy ? (
          <>
            {listening && (
              <button className="next" onClick={() => finish.current()}>
                <Square size={13} />
                {t("msgFinishAnalysis")}
              </button>
            )}
            <button onClick={cancel}>{t("cancel")}</button>
          </>
        ) : file instanceof File ? (
          <button className="next" onClick={() => handleInput(file)}>
            <Guitar size={16} />
            {t("msgFindChords")}
          </button>
        ) : (
          <>
            {saved && (
              <button className="next" onClick={() => onResult(saved())}>
                {t("msgSavedGuide")}
              </button>
            )}
            <button className="next" onClick={() => upload.current?.click()}>
              <Upload size={15} />
              {t("msgAnalyzeFile")}
            </button>
            <button onClick={() => handleInput("mic")}>
              <Mic size={15} />
              {t("msgListenMic")}
            </button>
            {tabAvailable && (
              <button onClick={() => handleInput("tab")}>
                <MonitorSpeaker size={16} />
                {t("msgListenTab")}
              </button>
            )}
          </>
        )}
      </div>
      {!file && !busy && (
        <small className="sourceNote">{t("msgLocalPrivacy")}</small>
      )}
      <input
        hidden
        type="file"
        aria-label={t("msgLocalInput")}
        accept="audio/*,.m4a,.mp3,.flac,.wav,.mp4,.webm"
        ref={upload}
        onChange={(event) => {
          const selected = event.target.files?.[0];
          event.target.value = "";
          if (selected) {
            handleInput(selected);
          }
        }}
      />
      {problem && (
        <p role="alert">
          {problem}{" "}
          {problem === t("msgServer") && (
            <a href="http://127.0.0.1:4173/GuitarWood.html#my-song">
              {t("msgLocalLink")}
            </a>
          )}
        </p>
      )}
    </div>
  );
}
