// Copyright 2026 Earwood
export const names = [
  "C",
  "C♯",
  "D",
  "E♭",
  "E",
  "F",
  "F♯",
  "G",
  "G♯",
  "A",
  "B♭",
  "B",
];
export const tracks = [
  {
    home: 7,
    quality: "major",
    palette: [0, 2, 4, 7, 9],
    bars: ["G", "Em", "C", "D"],
    rhythm: [0, 2, 4, 6, 8, 10, 12, 14],
    unit: 4,
    focus: "Keep one sound, change its meaning",
    experiment:
      "Hold G across G, Em and C. All three contain G. When D arrives, hear the rub. Move down one fret to F♯. Compare that with staying on G until the loop returns.",
    create:
      "Sing a two-note question over the first two chords. Answer with the same rhythm over the last two. Change just the final note so it belongs to D. On the next pass, start on a different beat.",
  },
  {
    home: 9,
    quality: "blues",
    palette: [0, 3, 5, 6, 7, 10],
    bars: [
      "A7",
      "A7",
      "A7",
      "A7",
      "D7",
      "D7",
      "A7",
      "A7",
      "E7",
      "D7",
      "A7",
      "E7",
    ],
    rhythm: [0, 2, 3, 5, 6, 8, 9, 11],
    unit: 3,
    focus: "Make tension sound intentional",
    experiment:
      "Play C over A7. The chord contains C♯. Slide C up one fret to meet it, then compare with leaving C low. That friction is a blues sound. Try E♭ briefly between D and E. It adds bite because it sits a fret away from both.",
    create:
      "Count ONE-trip-let per beat and pick on ONE and let. This long-short pulse is a shuffle. Invent a question in bars 1–4, repeat it in bars 5–8 with a new ending, then answer in bars 9–12. Leave a whole beat of silence after each idea.",
  },
  {
    home: 0,
    quality: "major",
    palette: [0, 2, 4, 5, 7, 9, 11],
    bars: ["Dm7", "G7", "Cmaj7", "Cmaj7"],
    rhythm: [0, 2, 3, 6, 8, 9, 11],
    unit: 3,
    focus: "Hear where a chord wants to go",
    experiment:
      "Sing C over Dm7. Drop one fret to B over G7. Now try F over G7 falling to E over Cmaj7. These tiny moves connect chords clearly. Play only those two pairs until you can anticipate them.",
    create:
      "Dm7, G7 and Cmaj7 start on notes 2, 5 and 1 of the C major scale. This is the most common chord move in jazz, often called a two-five-one. Choose a landing note for each chord. Just before it arrives, play the fret above or below, then land on beat one. Try a long-short pulse by picking on ONE and let of ONE-trip-let.",
  },
  {
    home: 9,
    quality: "minor",
    palette: [0, 2, 3, 5, 7, 10],
    bars: ["Am9", "Dm9", "G7", "Cmaj7", "Fmaj7", "Dm9", "Em7", "Am9"],
    rhythm: [0, 3, 6, 7, 9, 11, 14],
    unit: 4,
    focus: "Turn a small detail into a hook",
    experiment:
      "Play A over Am9, then B, then A. B is an extra colour note that makes the chord shimmer. Compare ending on B with ending on A. Try the same idea with D and E over Dm9.",
    create:
      "Count each beat as “one ee and uh”. Enter on “and” instead of “one”. Landing between the beats like this gives the groove its lift. Repeat your favorite two notes as a hook, a short idea people remember. Add one quick extra note between them and leave the next beat empty.",
  },
];
export const tuning = [40, 45, 50, 55, 59, 64];
export const lastFret = 12;
export const shapes: Record<string, string> = {
  G: "320003",
  Em: "022000",
  C: "x32010",
  D: "xx0232",
  E: "022100",
  A: "x02220",
  Am: "x02210",
  A7: "x02020",
  D7: "xx0212",
  E7: "020100",
  Dm7: "x535xx",
  G7: "3x34xx",
  Cmaj7: "x324xx",
  Am9: "5x5557",
  Dm9: "x5355x",
  Fmaj7: "1x221x",
  Em7: "0x0000",
};
const soulShapes: Record<string, string> = { G7: "3x343x", Cmaj7: "x3545x" };

export function shuffleReach(string: number, fret: number) {
  // At the top of the neck the shuffle's sixth fits on the next string.
  return fret + 4 <= lastFret
    ? { string: string + 1, fret: fret + 4 }
    : { string: string + 2, fret: fret - 1 };
}

export function chordAt(
  symbol: string,
  shift: number,
  style = 2,
  voicing?: number[],
) {
  const original =
    (style === 3 ? soulShapes[symbol] : undefined) ?? shapes[symbol];
  const frets =
    voicing ??
    Array.from(original, (value) => (value === "x" ? -1 : Number(value)));
  const shape = voicing
    ? frets.map((fret) => (fret < 0 ? "x" : fret)).join(" ")
    : original;
  const strings = frets.flatMap((fret, string) =>
    fret < 0 ? [] : [{ string, fret, note: tuning[string] + fret + shift }],
  );
  const pitches = strings.map((item) => item.note);
  const ninth =
    style === 3 && symbol.endsWith("m9")
      ? strings.find((item) => (item.note - pitches[0]) % 12 === 2)
      : undefined;
  // Keep the moving note on the neck when a high Dm9 puts E on fret twelve.
  const ornament =
    ninth?.fret === lastFret
      ? { ...ninth, fret: 0, note: ninth.note - lastFret }
      : ninth;
  const movement =
    style === 1
      ? shuffleReach(strings[0].string, strings[0].fret)
      : ornament && { string: ornament.string, fret: ornament.fret + 1 };
  const tones = [...new Set(pitches.map((note) => note % 12))];
  if (style === 2 && ["Dm7", "G7", "Cmaj7"].includes(symbol)) {
    const fifth = (pitches[0] + 7) % 12;
    if (!tones.includes(fifth)) {
      tones.push(fifth);
    }
  }
  return {
    shape,
    strings,
    movement,
    ornament,
    frets,
    name: names[pitches[0] % 12] + symbol.replace(/^[A-G][♯♭]?/, ""),
    pitches,
    tones,
  };
}
export function arrange(
  style: number,
  symbol: string,
  shift: number,
  voicing?: number[],
) {
  const { rhythm, unit } = tracks[style];
  const chord = chordAt(symbol, shift, style, voicing);
  const [bass, ...top] = chord.pitches;
  const highest = top[top.length - 1];
  const pair = [bass, bass + 7],
    reach = [bass, bass + 9];
  let strokes: number[][];
  let sustain: number[];
  let strength: number[];
  if (style === 0) {
    strokes = [
      [bass],
      [top[0]],
      [top.at(-2) ?? highest],
      [highest],
      [top[0]],
      [top.at(-2) ?? highest],
      [highest],
      [top.at(-2) ?? highest],
    ];
    sustain = [14, 7, 5, 6, 7, 3, 4, 2];
    strength = [1, 0.65, 0.77, 0.86, 0.8, 0.6, 0.77, 0.52];
  } else if (style === 1) {
    strokes = [pair, pair, reach, reach, pair, pair, chord.pitches, [bass]];
    sustain = [1.68, 0.72, 1.7, 0.66, 1.64, 0.76, 1.65, 0.64];
    strength = [1, 0.55, 0.88, 0.54, 1, 0.58, 0.95, 0.48];
  } else if (style === 2) {
    strokes = [[bass], top, [], chord.pitches, [], top, top];
    sustain = [2.7, 1.65, 1, 1.7, 1, 1.15, 0.72];
    strength = [0.85, 0.82, 0, 1, 0, 0.78, 0.54];
  } else {
    const { ornament } = chord;
    strokes = [
      [bass],
      top,
      ornament ? [ornament.note + 1] : [],
      ornament ? [ornament.note] : [highest, top[top.length - 2]],
      [bass],
      top,
      top,
    ];
    sustain = [7, 2.8, 1, 1.85, 6, 1.5, 0.8];
    strength = [0.9, 0.88, 0.5, 0.55, 0.8, 0.83, 0.52];
  }
  const sequence = Array.from({ length: unit * 4 }, (): number[] => []);
  const lengths = sequence.map(() => 1),
    accents = sequence.map(() => 1);
  rhythm.forEach((slot, index) => {
    sequence[slot] = strokes[index];
    lengths[slot] = sustain[index];
    accents[slot] = strength[index];
  });
  return { sequence, lengths, accents };
}
export function transposeText(text: string, shift: number) {
  return text.replace(
    /\b([A-G][♯♭]?)(maj7|m9|m7|m|7)?(?![a-zA-Z])/g,
    (_, note: string, suffix: string | undefined) =>
      names[(names.indexOf(note) + shift) % 12] + (suffix ?? ""),
  );
}
