// Copyright 2026 Earwood
// Store a low-rate mix for analysis. Playback uses the untouched file.
export const analysisRate = 12000;
const spectrumRate = analysisRate / 2;
const fftSize = 4096;
const frameSize = fftSize / 2;
const lowNote = 29;
const highNote = 88;
const pitchCount = 12;
const concertA = 440;
const minimumLevel = 0.0003;
const samplesAcrossSong = 160;
const waveformBars = 180;
const framesPerSecond = 100;
export type Quality = "major" | "minor";
export interface Harmony {
  root: number;
  quality: Quality;
  seventh?: Quality;
  suspension?: 2 | 4;
  altered?: "dim" | "aug";
}
export interface AudioStudy {
  duration: number;
  waveform: number[];
  samples: Float32Array;
  keys: Harmony[];
  tempo: number;
}
export interface Snapshot {
  chroma: number[];
  low: number[];
  pitches: number[];
}
export interface SliceHints {
  chords: Harmony[];
  notes: number[];
  bass?: number;
}
const zeros = (length: number) => Array<number>(length).fill(0);
const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);
const strongest = (values: number[]) =>
  values
    .map((_, i) => i)
    .filter((i) => values[i] > 0)
    .sort((a, b) => values[b] - values[a]);
const windowShape = Float32Array.from(
  { length: frameSize },
  (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (frameSize - 1)),
);
const frequency = (note: number) => concertA * 2 ** ((note - 69) / pitchCount);
export const pitchClass = (note: number) =>
  ((note % pitchCount) + pitchCount) % pitchCount;
export const triad = ({ root, quality, suspension, altered }: Harmony) => [
  root,
  pitchClass(
    root +
      (suspension === 2
        ? 2
        : suspension === 4
          ? 5
          : quality === "minor"
            ? 3
            : 4),
  ),
  pitchClass(root + (altered === "dim" ? 6 : altered === "aug" ? 8 : 7)),
];
const allKeys: Harmony[] = Array.from({ length: 24 }, (_, index) => ({
  root: index % 12,
  quality: index < 12 ? "major" : "minor",
}));
// Krumhansl–Kessler pitch profiles, ordered from the tonic up in semitones.
const profiles = {
  major: [
    6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88,
  ],
  minor: [
    6.33, 2.68, 3.52, 5.38, 2.6, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17,
  ],
};
function correlation(a: number[], b: number[]) {
  const avgA = sum(a) / a.length,
    avgB = sum(b) / b.length;
  let product = 0,
    varianceA = 0,
    varianceB = 0;
  for (let i = 0; i < a.length; i++) {
    const first = a[i] - avgA,
      second = b[i] - avgB;
    product += first * second;
    varianceA += first * first;
    varianceB += second * second;
  }
  return product / Math.max(1e-12, Math.sqrt(varianceA * varianceB));
}
function ranked(harmonies: { value: Harmony; score: number }[]) {
  return harmonies
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.value);
}
export function findKeys(chroma: number[]) {
  const peak = Math.max(...chroma);
  if (chroma.filter((level) => level > 0.08 * peak).length < 3) {
    return [];
  }
  return ranked(
    allKeys.map((value) => ({
      value,
      score: correlation(
        chroma.map((_, i) => chroma[(value.root + i) % 12]),
        profiles[value.quality],
      ),
    })),
  );
}
function spectrum(real: Float32Array) {
  const imaginary = new Float32Array(fftSize);
  let reverse = 0;
  for (let i = 1; i < fftSize; i++) {
    let bit = fftSize >> 1;
    while (reverse & bit) {
      reverse ^= bit;
      bit >>= 1;
    }
    reverse ^= bit;
    if (i < reverse) {
      const previous = real[i];
      real[i] = real[reverse];
      real[reverse] = previous;
    }
  }
  for (let size = 2; size <= fftSize; size *= 2) {
    const half = size / 2,
      angle = (-2 * Math.PI) / size;
    const cos = Math.cos(angle),
      sin = Math.sin(angle);
    for (let block = 0; block < fftSize; block += size) {
      let x = 1,
        y = 0;
      for (let i = block; i < block + half; i++) {
        const j = i + half;
        const re = x * real[j] - y * imaginary[j],
          im = y * real[j] + x * imaginary[j];
        real[j] = real[i] - re;
        imaginary[j] = imaginary[i] - im;
        real[i] += re;
        imaginary[i] += im;
        const next = x * cos - y * sin;
        y = x * sin + y * cos;
        x = next;
      }
    }
  }
  for (let i = 0; i < fftSize / 2; i++) {
    real[i] = Math.sqrt(real[i] ** 2 + imaginary[i] ** 2);
  }
  return real;
}
function snapshot(
  samples: Float32Array,
  center: number,
  start: number,
  end: number,
): Snapshot {
  const chroma = zeros(pitchCount),
    low = zeros(pitchCount),
    pitches = zeros(highNote + 1);
  const frame = new Float32Array(fftSize);
  const offset = Math.round(center * spectrumRate) - frameSize / 2;
  let energy = 0;
  for (let i = 0; i < frameSize; i++) {
    const position = offset + i;
    if (position < start * spectrumRate || position >= end * spectrumRate) {
      continue;
    }
    const value = samples[position] ?? 0;
    frame[i] = value * windowShape[i];
    energy += frame[i] ** 2;
  }
  if (energy < frameSize * minimumLevel ** 2) {
    return { chroma, low, pitches };
  }
  const amplitude = spectrum(frame);
  const maximum = Math.max(
    ...amplitude.subarray(
      Math.ceil((frequency(lowNote) * fftSize) / spectrumRate),
      Math.ceil((frequency(highNote) * fftSize) / spectrumRate),
    ),
  );
  for (let bin = 2; bin < fftSize / 2 - 1; bin++) {
    const value = amplitude[bin],
      left = amplitude[bin - 1],
      right = amplitude[bin + 1];
    if (
      value < maximum * 0.064 ||
      value <= left ||
      value < right ||
      value === 0
    ) {
      continue;
    }
    const peak = bin + (right - left) / (2 * (2 * value - left - right));
    const midi =
        69 + 12 * Math.log2((peak * spectrumRate) / fftSize / concertA),
      note = Math.round(midi);
    if (note < lowNote || note > highNote) {
      continue;
    }
    pitches[note] = Math.max(
      pitches[note],
      value * (1 - Math.abs(midi - note) * 0.6),
    );
  }
  // Discount upper partials so a bright bass string doesn't create a second tune.
  for (let note = highNote; note >= lowNote; note--) {
    const base = pitches[note];
    const harmonic = Math.max(
      (pitches[note - 12] ?? 0) * 0.56,
      (pitches[note - 19] ?? 0) * 0.4,
      (pitches[note - 24] ?? 0) * 0.24,
    );
    const weight = Math.max(base - harmonic, 0);
    pitches[note] = weight;
    chroma[note % 12] += weight;
    if (note < 57) {
      low[note % 12] += weight * (64 - note);
    }
  }
  return { chroma, low, pitches };
}
function merge(target: number[], source: number[]) {
  const total = sum(source);
  if (total <= 0) {
    return;
  }
  source.forEach((weight, i) => {
    target[i] += weight / total;
  });
}
function chordHints(chroma: number[], low: number[]) {
  const peak = Math.max(...chroma);
  if (chroma.filter((strength) => strength > peak * 0.12).length < 2) {
    return [];
  }
  const bass = sum(low);
  return ranked(
    allKeys.map((value) => {
      const [root, third, fifth] = triad(value);
      const coverage =
        (chroma[root] + chroma[third] + chroma[fifth]) / sum(chroma);
      const score =
        coverage +
        (0.12 * chroma[root]) / peak +
        0.14 * (bass ? low[root] / bass : 0);
      return { value, score };
    }),
  );
}
export function analyzeSlice(
  study: AudioStudy,
  start: number,
  end: number,
): SliceHints {
  if (!study.samples.length) {
    return { chords: [], notes: [] };
  }
  const chroma = zeros(12),
    low = zeros(12),
    pitches = zeros(highNote + 1);
  const count = Math.min(16, Math.max(1, Math.round((end - start) * 6)));
  for (let i = 0; i < count; i++) {
    const time = start + ((i + 0.5) * (end - start)) / count;
    const point = snapshot(study.samples, time, start, end);
    merge(chroma, point.chroma);
    merge(low, point.low);
    merge(pitches, point.pitches);
  }
  const peak = Math.max(...pitches);
  const notes = strongest(
    pitches.map((strength, note) =>
      note >= 48 && strength >= peak * 0.18
        ? strength * (note < 55 ? 0.5 : 1)
        : 0,
    ),
  );
  return {
    chords: chordHints(chroma, low),
    notes: notes.slice(0, 3),
    bass: strongest(low)[0],
  };
}
function guessTempo(samples: Float32Array) {
  const frame = spectrumRate / framesPerSecond;
  const envelope = zeros(
    Math.floor(Math.min(samples.length, spectrumRate * 60) / frame),
  );
  let previous = 0;
  for (let i = 0; i < envelope.length; i++) {
    let energy = 0;
    for (let j = 0; j < frame; j++) {
      energy += Math.abs(samples[i * frame + j]);
    }
    envelope[i] = Math.max(0, energy - previous);
    previous = energy;
  }
  let best = 0,
    tempo = 90;
  for (let lag = 33; lag <= 100; lag++) {
    let score = 0;
    for (let i = lag; i < envelope.length; i++) {
      score += envelope[i] * envelope[i - lag];
    }
    // Favor a walking pulse over the half-beat in a dense pattern.
    score *= 1 - 0.003 * Math.abs(lag - 58);
    if (score > best) {
      best = score;
      tempo = Math.round((60 * framesPerSecond) / lag);
    }
  }
  return tempo;
}
export function analyzeRecording(
  buffer: Pick<
    AudioBuffer,
    "numberOfChannels" | "getChannelData" | "length" | "duration"
  >,
): AudioStudy {
  const duration = buffer.duration;
  const samples = new Float32Array(Math.floor(buffer.length / 2));
  const waveform = zeros(waveformBars);
  // Decode at the fixed analysis rate first. A stereo pair is enough for a sketch.
  const left = buffer.getChannelData(0),
    right = buffer.getChannelData(buffer.numberOfChannels > 1 ? 1 : 0);
  for (let i = 0; i < samples.length; i++) {
    const j = 2 * i;
    const value = (left[j] + left[j + 1] + right[j] + right[j + 1]) / 4;
    samples[i] = value;
    const bar = Math.floor((i * waveformBars) / samples.length);
    waveform[bar] = Math.max(waveform[bar], Math.abs(value));
  }
  const chroma = zeros(12);
  const count = Math.max(
    1,
    Math.min(Math.ceil(duration * 5), samplesAcrossSong),
  );
  for (let i = 0; i < count; i++) {
    merge(
      chroma,
      snapshot(samples, ((i + 0.5) * duration) / count, 0, duration).chroma,
    );
  }
  const peak = Math.max(0.001, ...waveform);
  return {
    duration,
    samples,
    waveform: waveform.map((value) => Math.sqrt(value / peak)),
    keys: findKeys(chroma),
    tempo: guessTempo(samples),
  };
}

// For a pinch, compare the sustained fundamentals in one window, after the attack.
// Use the same pitch scale as the song analyser, independent of the mic sample rate.
export function detectTogether(input: Float32Array, rate: number) {
  const mono = new Float32Array(frameSize);
  const ratio = rate / spectrumRate;
  const start = input.length - ratio * frameSize;
  for (let i = 0; i < mono.length; i++) {
    const position = Math.floor(start + i * ratio);
    let sum = 0;
    const width = Math.floor(ratio);
    for (let j = 0; j < width; j++) {
      sum += input[position + j] ?? 0;
    }
    mono[i] = sum / width;
  }
  const { pitches } = snapshot(
    mono,
    frameSize / 2 / spectrumRate,
    0,
    frameSize / spectrumRate,
  );
  const peak = Math.max(...pitches);
  // Closely spaced peaks are usually one string with pitch drift. Preserve
  // the weaker fundamental of a wound low E beneath its very bright octave.
  return strongest(pitches)
    .filter((note) => {
      if (note < 40 || note > 77) {
        return false;
      }
      const threshold = note === 40 ? 0.065 : 0.115;
      const level = pitches[note];
      return (
        level >= peak * threshold &&
        level > pitches[note - 1] &&
        level >= pitches[note + 1]
      );
    })
    .slice(0, 5);
}
