// Copyright 2026 Earwood
import React, {
  useState,
  useEffect,
  useRef,
  useMemo,
  useCallback,
} from "react";
import {
  ArrowLeft,
  ExternalLink,
  RotateCcw,
  Video,
  Guitar,
  AudioLines,
} from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import {
  createVideoPlayer,
  loadVideoAPI,
  type VideoPlayer,
} from "@app/views/mySong/youtube/player";
import { ChordFinder } from "@app/views/mySong/chords/ChordFinder";
import { BarreToggle } from "@app/components/ChordShapePicker";
import type { ShapeControls } from "@app/hooks/useChordShapes";
import { useChordChart } from "@app/views/mySong/youtube/useChordChart";
import { chartRecording } from "@app/views/mySong/youtube/chartRecording";
import { watchAt, type VideoLink } from "@app/views/mySong/youtube/videoLink";
import type { Recording } from "@app/views/mySong/useRecording";
import { minimumBar } from "@app/views/mySong/songDraft";

const startingTempo = 80;
const playerTimeout = 18_000;
const checkMetadataEvery = 300;
function videoError(code: number) {
  switch (code) {
    case 100:
      return t("videoPrivate");
    case 101:
    case 150:
      return t("videoBlocked");
    case 153:
      return t("videoOrigin");
    default:
      return t("videoFailure");
  }
}
function useVideoLesson(link: VideoLink, attempt: number) {
  const container = useRef<HTMLDivElement>(null);
  const [recording, setRecording] = useState<Recording>();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const mount = container.current;
    if (!mount) {
      return;
    }
    setRecording(undefined);
    setError("");
    setNotice("");
    if (location.protocol === "file:") {
      setError(t("videoOrigin"));
      return;
    }
    let closed = false;
    let instance: VideoPlayer | undefined;
    let timer = 0;
    let poll = 0;
    let ready = false;
    let failed = false;
    function fail(reason: string) {
      if (closed) {
        return;
      }
      window.clearInterval(poll);
      window.clearTimeout(timer);
      failed = true;
      setError(reason);
      setRecording(undefined);
    }
    function check(player: VideoPlayer) {
      if (closed || failed || ready) {
        return;
      }
      const duration = player.getDuration();
      if (!Number.isFinite(duration) || duration < minimumBar) {
        return;
      }
      ready = true;
      window.clearInterval(poll);
      window.clearTimeout(timer);
      const name = player.getIframe().title || t("videoTitle");
      setRecording({
        file: { name, link, player },
        storageKey: "earwood.youtube." + link.id,
        study: {
          duration,
          tempo: startingTempo,
          samples: new Float32Array(),
          waveform: [],
          keys: [],
        },
      });
    }
    void loadVideoAPI()
      .then((api) => {
        if (closed) {
          return;
        }
        timer = window.setTimeout(() => fail(t("videoFailure")), playerTimeout);
        instance = createVideoPlayer(api, mount, link, {
          onReady: ({ target }) => {
            if (closed || failed) {
              return;
            }
            window.clearTimeout(timer);
            if (ready) {
              return;
            }
            setNotice(t("playForLength"));
            poll = window.setInterval(() => check(target), checkMetadataEvery);
            check(target);
          },
          onStateChange: ({ target }) => {
            check(target);
          },
          onError: ({ data }) => fail(videoError(data)),
          onAutoplayBlocked: () => setNotice(t("videoBlockedPlay")),
        });
      })
      .catch(() => fail(t("videoFailure")));
    return () => {
      closed = true;
      window.clearInterval(poll);
      window.clearTimeout(timer);
      instance?.destroy();
      mount.replaceChildren();
    };
  }, [link, attempt]);
  return { recording, error, notice, container };
}
interface YouTubeLessonProps {
  controls: ShapeControls;
  link: VideoLink;
  onReplace: () => void;
  onResult: (track: Recording) => void;
  children: (recording: Recording) => React.ReactNode;
}
export function YouTubeLesson({
  controls,
  link,
  onResult,
  onReplace,
  children,
}: Readonly<YouTubeLessonProps>) {
  const [attempt, setAttempt] = useState(0);
  return (
    <VideoStage
      controls={controls}
      attempt={attempt}
      link={link}
      onResult={onResult}
      onReplace={onReplace}
      onRetry={() => setAttempt(attempt + 1)}
    >
      {children}
    </VideoStage>
  );
}
interface VideoStageProps extends YouTubeLessonProps {
  attempt: number;
  onRetry: () => void;
}
function VideoStage({
  controls,
  link,
  onResult,
  onReplace,
  onRetry,
  attempt,
  children,
}: Readonly<VideoStageProps>) {
  const { recording, error, notice, container } = useVideoLesson(link, attempt);
  const { chart, problem, progress, analyze, cancel, temporary, cooldown } =
    useChordChart(link.id, link.autoAnalyze !== false);
  const handlePause = useCallback(() => {
    if (recording && "player" in recording.file) {
      recording.file.player.pauseVideo();
    }
  }, [recording]);
  const [byEar, setByEar] = useState(link.autoAnalyze === false);
  const ready = Boolean(recording && !error);
  const analyzing = progress !== null;
  const active = chart && (!byEar || !ready);
  const track = useMemo(() => {
    if (!active || !chart) {
      return recording;
    }
    return chartRecording(chart, link, recording);
  }, [chart, active, link, recording]);
  const showGuide = active && !ready;
  return (
    <>
      <div className="videoStage">
        <div className="videoScreen" ref={container} hidden={Boolean(error)} />
        <div className="videoInfo">
          <label>
            <Video size={16} />
            {t("videoTitle")}
          </label>
          {error ? (
            <p role="alert">
              {analyzing
                ? t("msgPlayerIndependent")
                : active && error === t("videoBlocked")
                  ? t("msgNoEmbed")
                  : error}
            </p>
          ) : recording ? (
            <h2>{recording.file.name}</h2>
          ) : (
            <p role="status">
              {analyzing
                ? t("msgPlayerOptional")
                : notice || t("videoConnecting")}
            </p>
          )}
          {active ? (
            <p>{t(showGuide ? "msgGuideIntro" : "msgChartIntro")}</p>
          ) : (
            !analyzing && ready && <p>{t("videoSetup")}</p>
          )}
          {!analyzing && ready && notice === t("videoBlockedPlay") && (
            <p role="status">{notice}</p>
          )}
          {chart && ready && (
            <div className="videoModes">
              <button aria-pressed={!byEar} onClick={() => setByEar(false)}>
                {t("msgChart")}
              </button>
              <button aria-pressed={byEar} onClick={() => setByEar(true)}>
                {t("msgByEar")}
              </button>
            </div>
          )}
          <div className="videoLinks">
            <a href={watchAt(link)} target="_blank" rel="noreferrer">
              {t("watchVideo")}
              <ExternalLink size={13} />
            </a>
            {error && !analyzing && (
              <button onClick={onRetry}>
                <RotateCcw size={14} />
                {t("retryVideo")}
              </button>
            )}
            <button onClick={onReplace}>
              <ArrowLeft size={14} />
              {t("swap")}
            </button>
          </div>
        </div>
        {!chart && (
          <div className="analyzePanel" aria-busy={analyzing}>
            <div className="analysisCopy">
              {analyzing ? (
                <>
                  <b role="status">
                    <AudioLines size={19} />
                    {t("msgChordLookup")}
                    {progress > 0 ? " · " + progress + "%" : "…"}
                  </b>
                  <progress
                    max={100}
                    value={progress || undefined}
                    aria-label={t("msgChordLookup")}
                  />
                  <small>
                    {cooldown > 0
                      ? t("msgCooldown") +
                        " " +
                        cooldown +
                        " " +
                        t("msgSeconds")
                      : t("msgWaiting")}
                  </small>
                </>
              ) : (
                <>
                  <b>{t("msgHowChords")}</b>
                  <small>{t("msgAnalyzeHelp")}</small>
                </>
              )}
            </div>
            {!track && <BarreToggle controls={controls} />}
            <div className="analysisActions">
              <button
                className="next"
                onClick={
                  analyzing
                    ? cancel
                    : () => {
                        setByEar(false);
                        void analyze();
                      }
                }
              >
                <Guitar size={16} />
                {t(
                  analyzing
                    ? "msgStopWaiting"
                    : problem
                      ? "msgRetryLookup"
                      : "msgOnline",
                )}
              </button>
            </div>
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
        )}
        {!analyzing && (
          <details className="linkOnly" open={Boolean(problem)}>
            <summary>{t("msgOtherSources")}</summary>
            <ChordFinder
              reference={link}
              onPause={handlePause}
              onResult={onResult}
            />
          </details>
        )}
        {temporary && <small role="status">{t("temporary")}</small>}
      </div>
      {!analyzing && track && children(track)}
    </>
  );
}
