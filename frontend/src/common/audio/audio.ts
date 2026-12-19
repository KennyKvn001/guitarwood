// Copyright 2026 Earwood
let context: AudioContext;
let track: GainNode | undefined;
export function stop() {
  track?.disconnect();
  quietUntil = Math.min(quietUntil, performance.now() + 400);
}
export function play(
  sequence: number[][],
  seconds = 0.65,
  preview = false,
  lengths?: number[],
  offset = 0,
  volume = 1,
  joinTrack = false,
  accents?: number[],
  spread = 0.023,
  detuning?: number[],
) {
  context ??= new AudioContext();
  void context.resume();
  const output = joinTrack && track ? track : context.createGain();
  if (output !== track) {
    output.connect(context.destination);
  }
  if (!preview) {
    stop();
    track = output;
  }
  sequence.forEach((group, index) =>
    group.forEach((note, string) => {
      const start =
        context.currentTime + offset + index * seconds + string * spread;
      const source = context.createBufferSource(),
        gain = context.createGain();
      source.buffer = getSample(Math.min(77, note));
      if (note > 77 || detuning) {
        source.playbackRate.value =
          2 ** (Math.max(note - 77, 0) / 12 + (detuning?.[string] ?? 0) / 1200);
      }
      source.connect(gain).connect(output);
      const duration = Math.min(1.95, seconds * (lengths?.[index] ?? 1.5));
      gain.gain.setValueAtTime(
        ((accents?.[index] ?? 1) * volume * 0.65) / Math.sqrt(group.length),
        start,
      );
      gain.gain.setValueAtTime(
        ((accents?.[index] ?? 1) * volume * 0.65) / Math.sqrt(group.length),
        start + duration * 0.7,
      );
      gain.gain.linearRampToValueAtTime(0, start + duration);
      source.start(start);
      source.stop(start + duration);
      quietUntil = Math.max(
        quietUntil,
        performance.now() +
          1000 * (start - context.currentTime + duration) +
          250,
      );
    }),
  );
}
import samples from "@app/common/audio/samples.json";
const buffers = new Map<number, AudioBuffer>();
let quietUntil = 0;
export function playbackActive() {
  return performance.now() < quietUntil;
}
function getSample(note: number) {
  const existing = buffers.get(note);
  if (existing) {
    return existing;
  }
  const bytes = Uint8Array.from(atob(samples[note - 40]), (char) =>
    char.charCodeAt(0),
  );
  const data = new Int16Array(bytes.buffer);
  const buffer = context.createBuffer(1, data.length, 22050);
  buffer.getChannelData(0).set(Float32Array.from(data, (x) => x / 32768));
  buffers.set(note, buffer);
  return buffer;
}

export function audioTime() {
  context ??= new AudioContext();
  return context.currentTime;
}

// Two copies of the same recorded pluck make the beats easy to hear.
export function compareStrings(note: number, cents: number) {
  play([[note, note]], 1.3, false, undefined, 0, 0.82, false, undefined, 0.12, [
    0,
    cents,
  ]);
}
