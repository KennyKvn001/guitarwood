// Copyright 2026 Earwood
import React, { useEffect, useState, useRef } from "react";
import { Mic, MicOff } from "lucide-react";
import { detectNote } from "@app/common/audio/pitch";
import { playbackActive } from "@app/common/audio/audio";
import { getTranslation as songText } from "@app/i18n/songText";
import { notes } from "@app/common/music/course";
interface ListenerProps {
  solo?: boolean;
  capture?: "melody" | "harmony";
  comment?: (note: number) => string;
  sounds: number[][];
  playing: boolean;
  finished: boolean;
  idleMessage?: string;
  onMatch: () => void;
}
export function Listener(props: Readonly<ListenerProps>) {
  const [enabled, setEnabled] = useState(false),
    [message, setMessage] = useState("");
  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  }, [props]);
  useEffect(() => {
    if (!enabled) {
      return;
    }
    let cancelled = false,
      stream: MediaStream | undefined,
      context: AudioContext | undefined,
      timer = 0;
    function release() {
      stream?.getTracks().forEach((track) => track.stop());
      window.clearInterval(timer);
      if (context && context.state !== "closed") {
        void context.close();
      }
    }
    async function start() {
      try {
        setMessage("Allow microphone access to begin.");
        context = new AudioContext();
        void context.resume();
        stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false,
          },
        });
        if (cancelled) {
          release();
          return;
        }
        const analyser = context.createAnalyser();
        analyser.fftSize = 4096;
        context.createMediaStreamSource(stream).connect(analyser);
        const data = new Float32Array(analyser.fftSize);
        let last: number | null = null,
          stable = 0,
          held: number | null = null,
          position = 0,
          sounds = latest.current.sounds;
        setMessage("Listening… Play one note.");
        timer = window.setInterval(() => {
          const current = latest.current;
          if (
            sounds !== current.sounds ||
            current.idleMessage ||
            current.playing ||
            current.finished ||
            ((!current.comment || current.capture) && playbackActive())
          ) {
            position = 0;
            held = null;
            stable = 0;
            sounds = current.sounds;
            setMessage(
              current.idleMessage ??
                (current.finished
                  ? "See your result below."
                  : current.playing || playbackActive()
                    ? "Waiting for playback to finish…"
                    : "Listening… Play one note."),
            );
            return;
          }
          setMessage((old) =>
            old.startsWith("Waiting") || old.startsWith("See your")
              ? "Listening… Play one note."
              : old,
          );
          analyser.getFloatTimeDomainData(data);
          const note = detectNote(data, analyser.context.sampleRate);
          stable = note === last ? stable + 1 : 1;
          last = note;
          if (stable < 3 || held === note) {
            return;
          }
          held = note;
          if (note !== null) {
            window.dispatchEvent(
              new CustomEvent("earwood-pitch", { detail: note }),
            );
          }
          if (note !== null && current.comment) {
            setMessage(current.comment(note));
            return;
          }
          if (note === null || !sounds[position]) {
            return;
          }
          const name =
            notes[(((note - 64) % 12) + 12) % 12] + (Math.floor(note / 12) - 1);
          const target = sounds[position][0];
          if (note !== target) {
            setMessage(
              "Heard " +
                name +
                " · Try a " +
                (note < target ? "higher" : "lower") +
                " note.",
            );
            return;
          }
          position++;
          setMessage(
            "Correct · " + name + " · " + position + " of " + sounds.length,
          );
          if (position === sounds.length) {
            current.onMatch();
          }
        }, 45);
      } catch {
        release();
        if (!cancelled) {
          setEnabled(false);
          setMessage(
            "Mic unavailable. Allow microphone access in browser settings or open this local link in Chrome or Safari.",
          );
        }
      }
    }
    void start();
    return () => {
      cancelled = true;
      release();
    };
  }, [enabled]);
  return (
    <div className="microphone">
      <button
        aria-pressed={enabled}
        onClick={() => {
          setMessage("");
          setEnabled(!enabled);
        }}
      >
        {enabled ? <MicOff size={18} /> : <Mic size={18} />}
        {enabled ? "Turn mic off" : "Use microphone"}
      </button>
      <b role="status" aria-label="Guitar feedback">
        {message}
      </b>
      <small>
        {props.capture
          ? songText(props.capture === "melody" ? "mic" : "micHarmony")
          : props.comment
            ? "Use headphones so the mic hears only your guitar. Hold one note at a time. Feedback describes the chord when you picked it. Audio stays on this device."
            : enabled
              ? "Play the example, then copy it one note at a time. Silence the string briefly between repeated notes. The number after a letter tells you which octave you played."
              : props.solo
                ? "Play each pitch separately. Audio stays on this device."
                : "Play your answer on high E. Audio stays on this device and is never saved."}
      </small>
    </div>
  );
}
