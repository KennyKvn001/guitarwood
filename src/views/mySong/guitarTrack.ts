// Copyright 2026 Earwood
import samples from "@app/common/audio/samples.json";
const rate = 22_050;
export function createGuitarTrack(duration: number) {
  const mix = new Float32Array(Math.ceil(rate * duration));
  const cache = new Map<number, Int16Array>();
  function pluck(note: number, start: number, gain: number, duration: number) {
    let pcm = cache.get(note);
    if (!pcm) {
      pcm = new Int16Array(
        Uint8Array.from(atob(samples[note - 40]), (value) =>
          value.charCodeAt(0),
        ).buffer,
      );
      cache.set(note, pcm);
    }
    const length = Math.min(
      pcm.length,
      duration * rate,
      mix.length - Math.floor(start * rate),
    );
    for (let i = 0; i < length; i++) {
      mix[Math.floor(start * rate) + i] +=
        pcm[i] * gain * Math.min(1, (length - i) / (rate * 0.09));
    }
  }
  return { pluck, finish: (title: string) => encodeWave(mix, title) };
}
function encodeWave(mix: Float32Array, title: string) {
  const bytes = new ArrayBuffer(44 + mix.length * 2);
  const data = new DataView(bytes);
  const chunk = (offset: number, text: string) =>
    Array.from(text).forEach((value, i) =>
      data.setUint8(offset + i, value.charCodeAt(0)),
    );
  chunk(0, "RIFF");
  data.setUint32(4, bytes.byteLength - 8, true);
  chunk(8, "WAVEfmt ");
  data.setUint32(16, 16, true);
  data.setUint16(20, 1, true);
  data.setUint16(22, 1, true);
  data.setUint32(24, rate, true);
  data.setUint32(28, rate * 2, true);
  data.setUint16(32, 2, true);
  data.setUint16(34, 16, true);
  chunk(36, "data");
  data.setUint32(40, bytes.byteLength - 44, true);
  mix.forEach((value, i) =>
    data.setInt16(44 + i * 2, Math.max(-32767, Math.min(32767, value)), true),
  );
  return new File([bytes], title + ".wav", {
    type: "audio/wav",
    lastModified: 0,
  });
}
