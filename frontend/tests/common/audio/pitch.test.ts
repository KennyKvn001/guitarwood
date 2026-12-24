// Copyright 2026 Earwood
// @vitest-environment node
import { expect, it } from "vitest";
import { detectNote } from "@app/common/audio/pitch";
import samples from "@app/common/audio/samples.json";

it.each([44_100, 48_000])(
  "detects each recorded guitar pitch and rejects silence at %i Hz",
  (rate) => {
    expect(detectNote(new Float32Array(4096), rate)).toBeNull();
    for (let note = 40; note <= 77; note++) {
      const pcm = new Int16Array(
        Uint8Array.from(atob(samples[note - 40]), (character) =>
          character.charCodeAt(0),
        ).buffer,
      );
      const data = Float32Array.from(
        { length: 4096 },
        (_, i) => pcm[2000 + Math.floor((i * 22_050) / rate)] / 32_768,
      );
      expect(detectNote(data, rate)).toBe(note);
    }
  },
);
