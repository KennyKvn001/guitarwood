// Copyright 2026 Earwood
export const styles = [
  {
    title: "Build a solo",
    intro:
      "Build a solo like a conversation. Sing a short idea, play it, then give it a different ending.",
    guide:
      "Use G, A, B, D and E. These five notes always sound good together here. Players call them the G major pentatonic scale. G is home. Repeating a short idea with a small change makes a solo sound like it is going somewhere.",
    challenge:
      "Sing a new answer before touching the strings. Keep the first three notes and change the rest. End on G. Then play your answer over a friend holding a G chord.",
    parts: [
      [
        "Ask",
        "Rise from G to B. Let the A hang in the air like a question.",
        "B8:2 e5:1 e7:1 e5:2 -:2",
      ],
      [
        "Answer",
        "Start the same way. Come back to G on the second string. Let the last sound ring.",
        "B8:2 e5:1 e7:1 e5:1 B8:3",
      ],
      [
        "Climb and return",
        "Reach up to D, then walk down. Shift your whole hand toward fret 10 instead of stretching.",
        "e7:1 e10:2 e7:1 e5:1 e3:3",
      ],
    ],
  },
  {
    title: "Blues solo",
    intro:
      "Play a swinging A blues line. Hear the tension in a single note and learn where to take it.",
    guide:
      "Tap four beats. Divide each into three equal parts by saying ONE-trip-let. Pick on ONE and let for a long-short pair called a shuffle. A, C, D, E and G are five notes that always fit the blues in A. Add E♭, the “blue note” between D and E, for a moment of grit. ♭ means one fret lower.",
    challenge:
      "Try this over A7, an A chord with a bluesy G added. Play the question twice. On the second pass, hold the blue note a little longer before moving to E. Finish with your own answer on A.",
    parts: [
      [
        "Shuffle question",
        "Give the first note twice the time of the second. Stop the sound with your picking hand during the gap.",
        "e5:2 e8:1 e5:2 B8:1 B5:3 -:3",
      ],
      [
        "Blue note",
        "On the B string, pick frets 3, 4 and 5. Listen for how fret 4 pulls you toward fret 5. Pass through it quickly.",
        "B3:2 B4:1 B5:3 B8:2 B5:1 -:3",
      ],
      [
        "Come home",
        "Let C fall back to A. On the final A, gently rock your fingertip across the string and back. That small pitch wobble is vibrato. The demo plays it straight.",
        "e8:2 e5:1 B8:2 B5:1 e5:6",
      ],
    ],
  },
  {
    title: "Jazz solo",
    intro:
      "Outline three changing chords with a single line. Hear how one note leads your ear into the next chord.",
    guide:
      "Imagine Dm7, G7 and Cmaj7, one chord per phrase. This is the most common chord move in jazz. Each chord has four notes. Pick them one at a time and your line spells out the chord. Players call that an arpeggio. Swing by counting ONE-trip-let and playing long then short.",
    challenge:
      "Have a friend play Dm7, G7 and Cmaj7 for four beats each. First play just F, B and E, one per chord. These are the notes that give each chord its flavour. Then fill the gaps with your own line.",
    parts: [
      [
        "Dm7 · Trace the chord",
        "Dm7 means D minor seven. Pick D, F, A and C separately. Listen for C dropping one fret to B at the start of the next phrase.",
        "B3:2 e1:1 e5:3 e8:6",
      ],
      [
        "G7 · Build tension",
        "G7 is a G chord with an extra F that makes it want to move on. Its notes are G, B, D and F. Start on B and finish on F. Shift your hand down the neck during the long D.",
        "e7:2 e3:1 B3:3 e1:6",
      ],
      [
        "Cmaj7 · Resolve",
        "C major seven uses C, E, G and B. Move F down just one fret to open E. That feeling of tension letting go is what makes the ending sound finished. Finish B to C on the second string.",
        "e0:3 e3:2 e0:1 B0:2 B1:4",
      ],
    ],
  },
  {
    title: "Neo-soul solo",
    intro:
      "Make a melody float around the beat using space, tiny decorations and smooth changes between notes.",
    guide:
      "Count 1 e & a, 2 e & a, 3 e & a, 4 e & a. Say “one ee and uh” evenly. Each word is a quarter of a beat. Starting between the main counts gives the line its laid-back feel. Practice over Am9, a soft A minor chord with two extra notes. The B gives this line its floating sound.",
    challenge:
      "Play the full line over Am9. For a richer ending, play B-string fret 5 and thin E fret 5 together with thumb and index. Two notes played together are a double stop. Try this with the mic off, then make a new ending using the same rhythm.",
    parts: [
      [
        "Late entrance",
        "Wait through “one ee” and enter on “and”. Keep tapping even when your hands are silent.",
        "-:2 B5:2 B8:3 e5:1 e7:4 e5:4",
      ],
      [
        "Decorate a note",
        "Hear A, B, A as a quick decoration. Pick each first. Then pick fret 5 once, drop a finger firmly onto 7 to sound it (hammer-on), and lightly pluck sideways as you lift it (pull-off). The demo picks each pitch.",
        "-:2 e5:2 e7:1 e5:3 B8:2 B5:2 -:4",
      ],
      [
        "Leave space",
        "Play B rising to C, then leave a gap. Try sliding from 7 to 8 by keeping the string pressed as you move. Finish softly on A.",
        "e7:2 e8:4 -:2 e7:2 B8:2 e5:4",
      ],
    ],
  },
];

const firstSoloLesson = 6;

export function soloStyleIndex(lesson: number) {
  const index = lesson - firstSoloLesson;
  return styles[index] ? index : undefined;
}

export function parseLine(pattern: string) {
  return pattern.split(" ").map((token) => {
    const [place, length] = token.split(":");
    const fret = Number(place.slice(1));
    return {
      place,
      fret,
      units: Number(length),
      sound: place === "-" ? [] : [(place[0] === "B" ? 59 : 64) + fret],
    };
  });
}
