// Copyright 2026 Earwood
import { detectNote } from "./pitch.ts";
import assert from "node:assert/strict";
import samples from "./samples.json" with { type: "json" };
for (const rate of [44100, 48000]) {
  assert.equal(detectNote(new Float32Array(4096), rate), null);
  for (let note = 40; note <= 77; note++) {
    const pcm = new Int16Array(
      Uint8Array.from(Buffer.from(samples[note - 40], "base64")).buffer,
    );
    const data = Float32Array.from(
      { length: 4096 },
      (_, i) => pcm[2000 + Math.floor((i * 22050) / rate)] / 32768,
    );
    assert.equal(detectNote(data, rate), note);
  }
}
