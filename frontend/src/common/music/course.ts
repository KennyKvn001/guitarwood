// Copyright 2026 Earwood
import { pitch } from "@app/common/music/arrangements";
import { matchFrets, matchLesson } from "@app/common/music/matchNotes";
import { getTranslation as t } from "@app/i18n";
import {
  selectedShape,
  type ShapePreferences,
} from "@app/common/music/chordShapes";
export const notes = [
  "E",
  "F",
  "F♯",
  "G",
  "G♯",
  "A",
  "A♯",
  "B",
  "C",
  "C♯",
  "D",
  "D♯",
  "E",
];
export const chords: Record<string, number[]> = {
  C: [48, 52, 55, 60, 64],
  G: [43, 47, 50, 55, 59, 67],
  D: [50, 57, 62, 66],
  Am: [45, 52, 57, 60, 64],
  A: [45, 52, 57, 61, 64],
  E: [40, 47, 52, 56, 59, 64],
  Em: [40, 47, 52, 55, 59, 64],
};

// Revoice an existing question without drawing a new random answer.
export function voiceExercise(
  task: ReturnType<typeof round>,
  preferences: ShapePreferences,
) {
  const voiced = Object.fromEntries(
    Object.entries(chords).map(([symbol, original]) => [
      symbol,
      selectedShape(symbol, preferences)?.places.map(pitch) ?? original,
    ]),
  );
  const names = Object.keys(chords);
  const sounds = task.sounds.map((group, index) => {
    const bassOnly = group.length === 1;
    const strum = bassOnly ? task.sounds[index + 1] : group;
    const symbol = names.find((name) => chords[name] === strum);
    if (!symbol) {
      return group;
    }
    return bassOnly ? [voiced[symbol][0]] : voiced[symbol];
  });
  const samples = task.choices.map((name, index) =>
    task.samples[index] === chords[name] ? voiced[name] : task.samples[index],
  );
  return { ...task, sounds, samples, chords: voiced };
}
import { styles } from "@app/common/music/solos";
export const lessons = [
  [
    "Match a note",
    t("msgMatchIntro"),
    t("msgMatchQuestion"),
    t("msgMatchListen"),
    t("msgMatchPlay"),
    t("msgMatchTry"),
  ],
  [
    "Hear direction",
    "Follow a tune up or down before trying to name its notes.",
    "Where does the second note go?",
    "Play fret 3 on high E, then fret 5. That’s up. Reverse them for down. Repeat one fret for same. Listen for pitch, even as the sound gets quieter.",
    "Sing both notes on “la”. Trace the change with your hand. Then play the two sounds on high E.",
    "Try Spanish Romance on high E. Play 7, 5, 3, 3, 2, 0. Sing the downward steps and catch the repeated G.",
  ],
  [
    "Pick out a melody",
    "Copy a familiar tune in small pieces, one note at a time.",
    "Play back the fret numbers",
    "A melody is the part you sing. Each button is a fret on high E. Zero means open. Listen to a short piece, sing it, then tap the frets in order.",
    "Start with the first sound. For each next sound ask up, down or same. Replay as often as needed. The examples use even spacing so you can focus on pitch.",
    "Slide the whole hand to a new position before a big jump. In Spanish Romance, aim your eyes at fret 12 while you play fret 7.",
  ],
  [
    "Find the key",
    "Hear which chord makes a song feel finished.",
    "Which chord sounds like home?",
    "A song’s key is its home: the note and chord where the music feels finished. Each example here is named after its home chord. A plain letter means a major (bright) chord.",
    "The clip stops just before home. Hum an ending. Use the sound buttons to try each chord immediately after the clip. Choose the ending that feels settled.",
    "With a real song, pause near the end of a chorus (the repeated part). Hum home and find it on high E using the fret guide. Try the chord with that name and its minor version. Check several endings. Some songs change their home partway through, or never fully settle.",
  ],
  [
    "Major or minor",
    "Catch the small change inside a familiar chord.",
    "Which version did you hear?",
    "Major chords sound bright. Minor chords sound darker or sadder. The difference is a single note that drops one fret in minor. A small m means minor.",
    "Play E then Em. Lift the finger on the G string (third thinnest) from fret 1 to open. Sing that moving note. For A to Am, listen to the B string move from fret 2 to 1.",
    "Switch slowly. Keep your strum identical so you hear the note change. Try recognizing both pairs with eyes closed.",
  ],
  [
    "Follow the chords",
    "Use the lowest sound to track chord changes in a song.",
    "Copy the chord order",
    "The bass is the low sound underneath the tune. Here it plays the root, the note that names the chord. Listen for the low pluck before each strum.",
    "Find G on the thickest string fret 3, C on the next string fret 3 and D on the fourth string open (counting from thin). Match each bass sound and tap its chord.",
    "Try the bass of House of the Rising Sun. Play A on string 5 open, C at fret 3, D on string 4 open and F at fret 3. Add Am, C, D and F. Some songs use a bass note other than the chord root.",
  ],
  ...styles.map((style) => [style.title, style.intro]),
  [
    "Learn a song by ear",
    "Put the pieces together with a mystery song and your own music.",
    "Find the opening melody",
    "First listen without touching the guitar. Tap a steady beat. Sing the opening, then copy it on high E. Fret numbers are your answers.",
    "After matching the notes, sing the ending you expect. Try the home chord. Play the suggested chords below the answer and sing over them.",
    "Choose a recording you love. Repeat five seconds. Find home, match the bass at each change, then check major or minor. Write the chords down. Pick out the voice two notes at a time. Play along slowly, then answer it with your own ending.",
  ],
  [
    "Fingerstyle",
    "Play a steady bass with your thumb and a melody with your fingers. Learn each part, then bring them together.",
  ],
];
export const songs = [
  ["Spanish Romance · bars 2–3", [7, 5, 3, 3, 2, 0]],
  ["Spanish Romance · bars 4–5", [0, 3, 7, 12, 12, 12]],
  ["Bourrée · lead-in and first descent", [0, 2, 3, 2, 0]],
  ["Asturias · thumb line up one octave", [0, 7, 8, 5, 7, 3]],
] as const;
export const fret = (value: number) => [64 + value];
export function round(index: number, turn: number) {
  const build = (
    label: string,
    sounds: number[][],
    choices: string[],
    answer: string[],
    hint = "",
    samples = choices.map((name) => chords[name] ?? []),
  ) => ({ label, sounds, choices, answer, hint, samples });
  const pick = (values: number[]) =>
    values[Math.floor(Math.random() * values.length)];
  const melody = (label: string, values: readonly number[], hint: string) =>
    build(
      label,
      values.map(fret),
      [0, 2, 3, 5, 7, 8, 10, 12].map(String),
      values.map(String),
      hint,
    );
  switch (index) {
    case matchLesson: {
      const target = pick(matchFrets);
      return build(
        "Mystery note",
        [fret(target)],
        matchFrets.map((position) => notes[position]),
        [notes[target]],
        "",
        matchFrets.map(fret),
      );
    }
    case 1: {
      const end = pick([0, 3, 5]);
      return build(
        "Two notes",
        [fret(3), fret(end)],
        ["Up", "Down", "Same"],
        [end === 3 ? "Same" : end > 3 ? "Up" : "Down"],
        "3 → " + end,
      );
    }
    case 2: {
      const [name, values] = songs[turn % 4];
      return melody(
        name,
        values,
        "Repeat the line twice with your eyes closed.",
      );
    }
    case 3: {
      const home = ["G", "C", "D"][pick([0, 1, 2])];
      const sequence =
        home === "G"
          ? ["G", "Em", "C", "D"]
          : home === "C"
            ? ["C", "Am", "C", "G"]
            : ["D", "G", "D", "A"];
      return build(
        "Missing ending",
        sequence.map((key) => chords[key]),
        ["C", "D", "G"],
        [home],
        sequence.join(" → ") + " → " + home,
      );
    }
    case 4: {
      const root = turn % 2 ? "A" : "E",
        name = root + (pick([0, 1]) ? "m" : "");
      return build(root + " chord", [chords[name]], [root, root + "m"], [name]);
    }
    case 5: {
      const keys = ["G", "C", "D"],
        sequence = ["G", keys[pick([1, 2])], keys[pick([0, 1, 2])], "G"];
      return build(
        "Four changes",
        sequence.flatMap((key) => [[chords[key][0]], chords[key]]),
        keys,
        sequence,
      );
    }
    default:
      return turn % 2
        ? melody(
            "Mystery song",
            [0, 7, 8, 5, 7, 3],
            "Asturias · thumb line up one octave. Play the open second string between notes.",
          )
        : melody(
            "Mystery song",
            [12, 12, 12, 12, 10, 8],
            "Spanish Romance · bars 5–6. Let low E ring under the falling line.",
          );
  }
}
