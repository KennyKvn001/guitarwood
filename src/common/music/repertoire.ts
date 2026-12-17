// Copyright 2026 Earwood
export enum Piece {
  Romance,
  Bourree,
  Asturias,
  RisingSun,
  Blues,
  Jazz,
  Soul,
  Notebook,
  Recuerdos,
  StormyMonday,
  AutumnLeaves,
  BrownSugar,
}
export interface Bar {
  harmony: string[];
  lead: string[];
  bass?: string[];
  inside?: string[];
  isolateInner?: boolean;
}
export interface Study {
  title: string;
  artist: string;
  skill: string;
  description: string;
  meter: string;
  beats: number;
  subdivisions: number;
  speed: number;
  count: string;
  bars: Bar[];
  source?: string;
  swing?: boolean;
}
const common = {
  beats: 4,
  subdivisions: 2,
  meter: "4/4",
  speed: 72,
  count: "Tap four beats. Say “and” for each & halfway between taps.",
};
const swing = {
  ...common,
  swing: true,
  count:
    "Tap four beats. Say “one-trip-let” evenly. Pick on “one” and “let”. The & falls late.",
};
function pattern(
  symbol: string,
  melody: string,
  bass: string,
  inside?: string,
): Bar {
  const positions = (part: string) =>
    part.split(" ").map((value) => (value === "-" ? "" : value));
  return {
    harmony: [symbol],
    lead: positions(melody),
    bass: positions(bass),
    inside: inside ? positions(inside) : undefined,
  };
}
const romance = (frets: number[]) => ({
  isolateInner: true,
  ...pattern(
    "Em",
    frets.map((fret) => "1" + fret + " - -").join(" "),
    "60 - - - - - - - -",
    "- 20 30 - 20 30 - 20 30",
  ),
});
function asturias(places: string) {
  return pattern(
    "Em",
    "- 20 - 20 - 20 - 20 - 20 - 20",
    places
      .split(" ")
      .map((place) => place + " -")
      .join(" "),
  );
}
const opening = asturias("57 49 410 47 49 510");
function roll(
  symbol: string,
  root: string,
  low: string,
  high: string,
  peak: string,
) {
  return pattern(
    symbol,
    "- - - " + peak + " - -",
    root + " - - - - -",
    ["-", low, high, "-", high, low].join(" "),
  );
}
function tremolo(thumb: string, frets: number[]) {
  return pattern(
    "Am",
    frets
      .map(
        (fret) =>
          "- " +
          Array(3)
            .fill("2" + fret)
            .join(" "),
      )
      .join(" "),
    thumb
      .split(" ")
      .map((place) => place + " - - -")
      .join(" "),
  );
}
function line(chords: string, melody: string): Bar {
  const [first, second] = chords.split("/");
  return {
    harmony: [first, second ?? first],
    lead: melody.split(" ").map((place) => (place === "-" ? "" : place)),
  };
}
export const songs: Study[] = [
  {
    title: "Spanish Romance",
    artist: "Anonymous",
    skill: "Bringing out the melody",
    meter: "3/4",
    beats: 3,
    subdivisions: 3,
    speed: 64,
    description:
      "Keep the open B and G quiet. Sing the high notes through the jump from fret 7 to 12 at the start of bar 5.",
    count:
      "Tap three beats per bar. Split each tap into three equal plucks. Say “one-trip-let, two-trip-let, three-trip-let”.",
    source: "https://aguitar.co.uk/images/Scores/Romance.pdf",
    bars: [
      [7, 7, 7],
      [7, 5, 3],
      [3, 2, 0],
      [0, 3, 7],
      [12, 12, 12],
      [12, 10, 8],
    ].map(romance),
  },
  {
    ...common,
    title: "Bourrée in E minor",
    artist: "J. S. Bach · BWV 996",
    skill: "Two parts at once",
    description:
      "Start on the first full bar, after the two lead-in notes. Listen to the thumb climb as the melody falls. See how the two lines meet on each beat.",
    source:
      "https://www.thisisclassicalguitar.com/bourree-bwv-996-bach-lesson-pdf/",
    bars: [
      pattern("Em", "13 - 12 10 24 - 10 12", "60 - 50 - 52 - 50 -"),
      pattern("Em", "20 - 22 24 25 - 23 21", "63 - 62 - 60 - 62 -"),
      pattern("Em", "20 - 32 30 44 - 30 32", "63 - 50 - 52 - 50 -"),
      pattern("Em", "20 - 32 30 44 42 10 12", "63 - 52 - 60 62 63 62"),
    ],
  },
  {
    title: "Asturias (Leyenda)",
    artist: "Isaac Albéniz · guitar version",
    skill: "Moving between strings",
    meter: "3/4",
    beats: 3,
    subdivisions: 4,
    speed: 52,
    description:
      "Keep returning to open B between thumb strokes. On your own guitar, compare the same B on string 4, fret 9.",
    count:
      "Tap three beats. Count “one e and a” for each group of four. Alternate thumb and finger.",
    source:
      "https://www.thisisclassicalguitar.com/asturias-leyenda-albeniz-guitar/",
    bars: [
      opening,
      opening,
      opening,
      asturias("47 59 510 47 59 510"),
      opening,
      opening,
      opening,
      asturias("47 59 510 57 610 68"),
    ],
  },
  {
    title: "House of the Rising Sun",
    artist: "Traditional · study arrangement",
    skill: "Changing shapes in time",
    meter: "6/8",
    beats: 2,
    subdivisions: 3,
    speed: 56,
    count:
      "Count “ONE two three FOUR five six”. Tap on ONE and FOUR. The speed control counts those two big beats.",
    description:
      "Our six-pluck arrangement of the traditional tune’s chord cycle. Keep the top note ringing while you return down the strings.",
    source:
      "https://guitarsocialclub.com/en/blog/songs/house-of-the-rising-sun-the-animals-guitar/",
    bars: [
      "Am",
      "C",
      "D",
      "F",
      "Am",
      "C",
      "E",
      "E",
      "Am",
      "C",
      "D",
      "F",
      "Am",
      "E",
      "Am",
      "E",
    ].map((symbol) => {
      const shapes: Record<string, string[]> = {
        Am: ["50", "32", "21", "10"],
        C: ["53", "30", "21", "10"],
        D: ["40", "32", "23", "12"],
        F: ["43", "32", "21", "11"],
        E: ["60", "31", "20", "10"],
      };
      const [root, low, high, peak] = shapes[symbol];
      return roll(symbol, root, low, high, peak);
    }),
  },
  {
    ...swing,
    title: "Blues in A",
    artist: "GuitarWood · original blues study",
    skill: "Shuffle & blue notes",
    description:
      "Answer a short phrase over A7 with a variation over D7. Let the third bar’s E♭ lean into E.",
    bars: [
      line("A7", "21 - - 23 10 - 15 -"),
      line("D7", "23 - - 11 12 - 23 -"),
      line("A7", "21 - 23 24 10 - 15 -"),
      line("E7/A7", "10 - 23 - 21 22 15 -"),
    ],
  },
  {
    ...swing,
    title: "Jazz in C",
    artist: "GuitarWood · original jazz study",
    skill: "Moving smoothly between chords",
    description:
      "The most common chord move in jazz, here in C. Hear F settle onto E when G7 becomes Cmaj7.",
    bars: [
      line("Dm7", "11 - 15 - 23 - - 21"),
      line("G7", "20 - 23 13 - 23 - 11"),
      line("Cmaj7", "10 - 23 - 20 - - 23"),
      line("Cmaj7", "21 - - - - - - -"),
    ],
  },
  {
    ...common,
    speed: 64,
    title: "Velvet Pocket",
    artist: "GuitarWood · original neo-soul study",
    skill: "Decorations between the beats",
    description:
      "Let the chord arrive first. Slip the high notes into the gaps. Listen for the extra B shimmering above A minor.",
    bars: [
      line("Am9", "- - - 20 21 20 - 10"),
      line("Dm9", "- 10 - 11 10 - - 23"),
      line("G7", "- - - 20 23 - - 20"),
      line("Cmaj7", "- 10 - 21 - 20 21 -"),
    ],
  },
  {
    ...common,
    title: "My own song",
    artist: "Your notebook",
    skill: "Eight editable bars",
    description:
      "Hum a short phrase from your recording. Choose a count, then tap string 1 or 2 to set its pitch. Change the C chords to match the bass. Your edits stay on this device.",
    bars: Array.from({ length: 8 }, () => line("C", "- - - - - - - -")),
  },
  {
    title: "Recuerdos de la Alhambra",
    artist: "Francisco Tárrega",
    skill: "Fast, even repeated notes",
    meter: "3/4",
    beats: 6,
    subdivisions: 4,
    speed: 66,
    description:
      "Each thumb stroke starts a group of four. Follow with ring, middle and index on string 2. Keep the three upper notes even enough to sound like one long voice.",
    count:
      "Six groups fill a bar. The speed control counts thumb strokes, two per main beat. Say “thumb, ring, middle, index” evenly.",
    source:
      "https://www.thisisclassicalguitar.com/wp-content/uploads/2014/07/Tarrega-Recuerdos-Guitar-Free-2018.pdf",
    bars: [
      tremolo("50 42 35 42 34 42", [5, 5, 5, 5, 3, 3]),
      tremolo("50 42 32 42 30 42", [1, 1, 1, 1, 3, 3]),
      tremolo("50 42 35 42 35 42", [5, 5, 5, 5, 5, 5]),
      tremolo("50 42 35 42 37 45", [5, 5, 5, 5, 6, 6]),
    ],
  },

  {
    ...swing,
    title: "Stormy Monday",
    artist: "T-Bone Walker · chord study",
    skill: "Rich blues chords in G",
    speed: 56,
    description:
      "Try our line over the opening G9–C9–G9–G9 changes. Each 9 chord has one extra high note for colour. Listen for A above G and D above C.",
    source:
      "https://guitarcontrol.com/play-stormy-monday-guitar-t-bone-walker-stormy-monday-blues/",
    bars: [
      line("G9", "- - 15 13 11 - 13 -"),
      line("C9", "- - 13 15 16 - 13 -"),
      line("G9", "- - 15 13 11 - 13 15"),
      line("G9", "13 - - - - - - -"),
    ],
  },
  {
    ...swing,
    title: "Autumn Leaves",
    artist: "Joseph Kosma · chord study",
    skill: "Major to minor",
    description:
      "Our practice line follows eight bars of the standard in E minor. Hear the first three chords point to G, then catch B7 pulling home to Em.",
    source: "https://acousticguitar.com/weekly-workout-chord-scales/",
    bars: [
      line("Am7", "18 - 17 15 13 - - -"),
      line("D7", "12 - - 15 18 - - -"),
      line("Gmaj7", "17 - 15 - 12 - - -"),
      line("Cmaj7", "10 - 13 12 10 - - -"),
      line("F♯m7♭5", "15 - 13 15 10 - - -"),
      line("B7", "12 - 15 - 12 - - 24"),
      line("Em7", "10 - 13 - 17 - - -"),
      line("Em7", "13 - 12 - 10 - - -"),
    ],
  },
  {
    ...common,
    title: "Brown Sugar",
    artist: "D’Angelo · chord study",
    skill: "Two chords per bar",
    speed: 68,
    description:
      "Play a new upper line over the verse changes. The D in F13 is the color note. Hear it lead into the first chord of the loop, Em7.",
    source:
      "https://static1.squarespace.com/static/592834d2414fb5d96eddcb02/t/6054bcab8e31ba053a5fae3a/1616166060110/023.Brown%2BSugar.DAngelo.Bass%2BTab.pdf",
    bars: [
      line("Em7/A7", "- - 13 10 - - 10 13"),
      line("Bm7/F13", "- - 17 15 - - 15 13"),
    ],
  },
];
