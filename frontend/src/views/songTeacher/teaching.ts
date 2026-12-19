// Copyright 2026 Earwood
import { Piece, type Layer } from "@app/common/music/arrangements";

type Step = [
  title: string,
  layer: Layer,
  action: string,
  test: string,
  bar?: number,
  example?: Piece,
  barsToPlay?: number,
];
interface Lesson {
  song: Piece;
  steps: Step[];
  listen?: [string, string, string];
}
export const teaching: Lesson[] = [
  {
    song: Piece.Romance,
    steps: [
      [
        "Catch the top note",
        "Tune",
        "A bar is a group of beats. Play this one once. Stop and hum its highest sound. Tap string 1, the thinnest string, at fret 7. It’s B. Keep humming as you hear it again.",
        "Can you hold B through three silent taps?",
      ],
      [
        "Find it by ear",
        "Tune",
        "Compare frets 5 and 7. If your note sounds lower than your hum, slide toward the guitar body. Press just behind the metal strip. Higher or lower is called pitch.",
        "Hide the notes. Find B three times from different starting frets.",
      ],
      [
        "Separate the voices",
        "All parts",
        "Keep singing B while the thumb adds low E. Ignore the two softer notes after each B. This bar lasts three steady taps.",
        "Pick B only when your sung note returns. Repeat on bar 2.",
        0,
      ],
      [
        "Find a second B",
        "All parts",
        "Tap the third column. String 4 at fret 9 gives the same pitch as open string 2 in column four. Open means no finger pressing. Play both positions on your guitar.",
        "The app uses one sample per pitch. On your guitar, listen for how the thicker string sounds different.",
        0,
        Piece.Asturias,
      ],
    ],
  },
  {
    song: Piece.Bourree,
    steps: [
      [
        "Follow the high voice",
        "Tune",
        "Beat 1 holds G. Beat 2 breaks into F♯ then E. Sing the drop before you play frets 3, 2 and 0 on the thin string. ♯ raises a note one fret.",
        "Sing the next move from E down to D♯. It shares a fret with E♭, string 2 fret 4.",
        0,
      ],
      [
        "Turn the line around",
        "Bass",
        "Listen below the melody. The thumb climbs E, A, B while the top falls. Point up or down with your free hand at each change.",
        "Name the direction of the last bass move before it sounds.",
      ],
      [
        "Hear both at once",
        "All parts",
        "Pick low E and high G together. On beat 2 move the bass up to A and the melody down to F♯. Moving in opposite directions keeps the two parts easy to tell apart.",
        "Play only the bass while singing the melody. Then swap roles.",
      ],
    ],
  },
  {
    song: Piece.Asturias,
    steps: [
      [
        "Extract the hidden tune",
        "Bass",
        "Play the thumb alone. Sing the six notes as two groups, E–B–C and A–B–G. Shift from string 5 to 4 for the jump. Keep your thumb free of the B string.",
        "Play the second group back without the first.",
      ],
      [
        "Hold a steady B",
        "Tune",
        "Use index and middle in turn on open string 2. Leave a gap before each B for your thumb. A repeating pitch under or over a changing line is called a pedal note.",
        "Tap a foot on each number. Hear two Bs between taps.",
      ],
      [
        "Cross without rushing",
        "All parts",
        "Play four columns slowly. Thumb, index, thumb, middle. The last two notes are both B on different strings. Aim for equal volume.",
        "Loop bar 1 three times with even spacing. Then raise the speed by four.",
      ],
      [
        "Predict the change",
        "All parts",
        "Listen through four bars. The first three bars repeat. Bar 4 changes only the thumb line. Sing that new shape before your thumb plays it.",
        "Keep the B going as you change from bar 3 to 4.",
        0,
        undefined,
        4,
      ],
    ],
  },
  {
    song: Piece.RisingSun,
    steps: [
      [
        "Hum the resting note",
        "All parts",
        "Listen through bars 13–15. When E gives way to Am, hum the low note that feels settled. That center is called home. The notes and chords around home give a song its key.",
        "Find A on open string 5 before checking the bass.",
        12,
        undefined,
        3,
      ],
      [
        "Test the pull",
        "Chords",
        "Play bar 14. E major has G♯ on string 3, fret 1. Move up one fret to A in bar 15. That small step helps pull E toward A minor.",
        "Stop after E. Sing the missing ending, then play the next bar.",
        13,
        undefined,
        2,
      ],
      [
        "Challenge your guess",
        "All parts",
        "The last bar here is E. Loop it into the opening Am. A final chord can point forward. Check an ending against several phrases before naming the key.",
        "Find two places where E leads to Am. Which feels like arrival?",
        15,
        undefined,
        2,
      ],
      [
        "Separate bass from key",
        "All parts",
        "Bach starts this bar with G below B. Try open low E as the music loops back to bar 1. One bass note alone can mislead you about home.",
        "Sing E across the last two notes and the return to bar 1.",
        3,
        Piece.Bourree,
        2,
      ],
    ],
  },
  {
    song: Piece.RisingSun,
    steps: [
      [
        "Find the note that makes it minor",
        "All parts",
        "Pick column 3. C on string 2, fret 1 gives Am its minor sound. A chord is a group of notes heard together. One note gives it its name. Another, here C, decides whether it sounds major (bright) or minor (darker).",
        "Keep open A ringing. Play C, then C♯ one fret higher.",
      ],
      [
        "Make the chord major",
        "Chords",
        "Let open string 5 ring. Play string 3 fret 2, string 2 fret 2, then the thin E open. Now lower only string 2 to fret 1. That changes A major back to A minor.",
        "Alternate both versions, keeping the rhythm identical.",
      ],
      [
        "Check the next shape",
        "All parts",
        "In D major, the note that makes it bright is F♯. Pick the top note on beat 4, then lower it one fret to F. Keep open D underneath to hear D minor.",
        "Sing both versions, then identify the recorded one without looking.",
        2,
      ],
    ],
  },
  {
    song: Piece.RisingSun,
    steps: [
      [
        "Track the roots",
        "Bass",
        "Play the first four bars. Catch the lowest note each time the shape changes. Start with A, C, D, F. The root is the note that names the chord. In this arrangement the bass plays each root.",
        "Sing all four before your hand moves.",
        0,
        undefined,
        4,
      ],
      [
        "Connect the shapes",
        "Chords",
        "Move from Am to C. Leave your index finger on string 2, fret 1. Move the bass to string 5, fret 3 and open string 3. Picking a chord one note at a time is an arpeggio.",
        "Keep counting six while you move the fingers that change.",
        0,
        undefined,
        2,
      ],
      [
        "Change one finger early",
        "All parts",
        "From D to F, keep A on string 3 at fret 2. Prepare the F bass on fret 3 of string 4 before the next downbeat, the first pulse of the bar.",
        "Play through bar 4 without pausing at a change.",
        2,
        undefined,
        2,
      ],
      [
        "Find the turn",
        "Bass",
        "Compare bars 5–8 with bars 1–4. Both begin A, C. Predict the next bass before it arrives. Hold the E shape for two bars.",
        "Sing the two different endings over a steady foot tap.",
        4,
        undefined,
        4,
      ],
    ],
  },
  {
    song: Piece.Asturias,
    steps: [
      [
        "Borrow a rhythm",
        "Bass",
        "Take the first three sounds. Sing their rhythm on one pitch. A short idea you can recognize when it comes back is a motif.",
        "Keep the rhythm and reverse the direction of the notes.",
      ],
      [
        "Change the ending",
        "All parts",
        "Here the repeated B stays steady while the low part changes. Play the first three thumb notes twice. On the second pass, land on E instead of G.",
        "Can someone hear the question and the answer?",
        3,
      ],
      [
        "Write your answer",
        "Backing",
        "Over the A minor chord in this loop, sing three notes. Open Edit melody and put them on strings 1 and 2. Keep the rhythm and change only the last pitch the second time.",
        "Compare two endings. Then try the G backing track in Practice.",
        0,
        Piece.Soul,
      ],
    ],
  },
  {
    song: Piece.Blues,
    listen: [
      "T-Bone Walker · Stormy Monday",
      "Listen to how the guitar answers the vocal. Count the gap before each answer, then leave that much air in your own line.",
      "https://www.guitarworld.com/lessons/kirk-fletcher-t-bone-walker",
    ],
    steps: [
      [
        "Make the shuffle swing",
        "All parts",
        "Tap four beats. Say “one-trip-let” evenly. Pick on “one” and “let” for a long-short pair. This is a shuffle. Hear the D arrive just before beat 3.",
        "Clap the high part while keeping a steady foot tap.",
      ],
      [
        "Find the blue note",
        "Tune",
        "Pick D, E♭, E. The ♭ sign lowers a pitch one fret. E♭ adds bite between D and E. Try holding it, then passing through it quickly.",
        "Sing the release to E. Slide from fret 4 to 5 on string 2.",
        2,
      ],
      [
        "Bend toward the chord",
        "All parts",
        "Over D7, play F on string 1, fret 1. Push the string slightly toward string 2 to raise the pitch toward F♯. Compare with fret 2. The demo picks both pitches separately.",
        "Hit F♯ by ear three times without overshooting.",
        1,
      ],
      [
        "Leave room for a reply",
        "Backing",
        "Sing a two-note call over A7. Answer over D7 using the same rhythm and a different last note. A plain 7 means a major chord with one extra bluesy note.",
        "Play the full 12-bar backing in Practice. Leave one silent beat after every answer.",
        0,
        undefined,
        2,
      ],
      [
        "Take it to Stormy Monday",
        "All parts",
        "Hear the opening change from G9 to C9. A 9 chord adds one extra high note for colour. Our line starts on A, the extra note in G9. Keep its rhythm and sing a reply over C9.",
        "Switch to Backing. Leave beat 1 empty and make up a different ending over G9.",
        0,
        Piece.StormyMonday,
        4,
      ],
      [
        "Move a blues phrase",
        "Backing",
        "Find B♭ at fret 6 on string 1 over C9. As G9 returns, slide up to B at fret 7. That one-fret move takes you from a note that fits C9 to one that fits G9.",
        "Play both notes over the change, then add a third note by ear.",
        1,
        Piece.StormyMonday,
        2,
      ],
    ],
  },
  {
    song: Piece.Jazz,
    listen: [
      "Autumn Leaves · jazz standard",
      "Listen for a phrase descending through changing chords. Hum the smoothest line you hear. Apply it to the shorter progression here in C.",
      "https://www.jazzguitar.be/blog/wp-content/uploads/2025/12/beginners-guide-to-jazz-guitar.pdf#page=36",
    ],
    steps: [
      [
        "Hear the chord change",
        "All parts",
        "Dm7, G7 and Cmaj7 are the most common chord move in jazz, often called a two-five-one. Hear the last C of Dm7 fall one fret to B on G7.",
        "Sing the new pitch before the bass changes.",
        0,
        undefined,
        2,
      ],
      [
        "Resolve by one fret",
        "Tune",
        "The last F over G7 falls to E over Cmaj7. Play string 1 fret 1, then open. That feeling of tension letting go as the chord changes is called resolution.",
        "Play only those two notes across the change.",
        1,
        undefined,
        2,
      ],
      [
        "Lead into a target",
        "Backing",
        "Aim for the C in bar 4. In Edit melody put B on the last & of bar 3. Let it rise one fret to C. This note just before the destination is an approach note.",
        "Try D above C instead. Sing the landing first.",
        2,
        undefined,
        2,
      ],
      [
        "Build a chorus",
        "Backing",
        "One pass through the chords is a chorus. Pick a note from each chord. On the first pass play only those targets. On the next, approach one of them by a fret.",
        "Keep a recognizable rhythm across three passes. Play with the backing in Practice.",
        0,
        undefined,
        4,
      ],
      [
        "Take it to Autumn Leaves",
        "All parts",
        "In the first three changes of this standard, Am7 leads to D7 and then Gmaj7. Our high line lands on C, F♯ and B. Those notes give each chord its flavour. Sing just those three notes.",
        "Switch to Bass. Add those flavour notes yourself on string 1 at frets 8, 2 and 7.",
        0,
        Piece.AutumnLeaves,
        3,
      ],
      [
        "Turn toward E minor",
        "Backing",
        "Start on F♯m7♭5, a tense, dark-sounding chord. Hear B7 pull to Em7. On string 2, move D♯ at fret 4 up to E at fret 5 as the bass goes home.",
        "Use those last two notes to end three different solos.",
        4,
        Piece.AutumnLeaves,
        3,
      ],
    ],
  },
  {
    song: Piece.Soul,
    listen: [
      "D’Angelo · Spanish Joint",
      "Tap the pulse before following the guitar. Sing one short reply that starts between taps. Try a pair of notes together on the last accent.",
      "https://www.guitarworld.com/lessons/neo-soul-doublestop",
    ],
    steps: [
      [
        "Delay the entrance",
        "All parts",
        "Keep a steady foot tap. The melody enters on the & after 2. Moving the emphasis away from a strong beat is called syncopation.",
        "Mute the strings with a light touch. Tap just the high rhythm.",
      ],
      [
        "Make one pluck do three jobs",
        "Tune",
        "Pick open B, tap fret 1 firmly for C, then pull slightly sideways as you lift back to B. These are a hammer-on and a pull-off. The player marks each pitch with a separate pluck.",
        "Keep B–C–B even while the bass rings.",
      ],
      [
        "Hear the shimmer note",
        "All parts",
        "Over Dm7, E is an extra colour note that adds shimmer. Let the open high E ring. Add F at fret 1, then come back to E.",
        "Play E again over Cmaj7 in bar 4. Now it is one of the chord’s main notes.",
        1,
      ],
      [
        "Answer with two notes",
        "Backing",
        "At the end of bar 4, pluck C on string 2, fret 1 and open high E together. A pair played together is a double stop. Slide that shape up two frets for D and F♯, then come home.",
        "Give the next answer one less note. Compare both over the groove in Practice.",
        3,
      ],
      [
        "Take it to Brown Sugar",
        "All parts",
        "The verse changes twice per bar. Hear E to A, then B to F. Play the bass on beats 1 and 3. Let the upper line answer on 2 and 4. F13 is F7 with an extra high D for colour.",
        "Sing G over Em7. Keep it on A7, where it adds a bluesy edge.",
        0,
        Piece.BrownSugar,
        2,
      ],
      [
        "Move the accents",
        "Backing",
        "Count one and two and three and four and. Answer the first bass note on the & after 1. Wait until beat 4 to answer the next one. Use just E and G to make the timing count.",
        "Try the same two notes a half beat later. Record the version you like in Edit melody.",
        0,
        Piece.BrownSugar,
        2,
      ],
    ],
  },
  {
    song: Piece.Bourree,
    steps: [
      [
        "Find a starting pitch",
        "Tune",
        "Hide the notes. Loop bar 1 until you can hum it after playback stops. Match the first sound on string 1, then decide higher, lower or same for each new pitch.",
        "Find the first three pitches. Only then reveal the fretboard.",
      ],
      [
        "Chart the low line",
        "Bass",
        "Keep tapping four. Stop after each bass change and find the new low pitch. In this bar the bass rises from E to A, then B and back to A.",
        "Sing the high line while playing that bass.",
      ],
      [
        "Connect the voices",
        "All parts",
        "Pick together where notes line up. Let the thumb rest when the high part moves alone. On beat 3, the D♯ makes the music want to move back home to E minor.",
        "Play the bar slowly. Keep the thumb quieter than the upper line.",
      ],
      [
        "Transcribe your own loop",
        "All parts",
        "Open My recording below. Repeat five seconds of a song. Hum the first note, map its rhythm, then enter the melody in My own song. Set each chord on beats 1 or 3.",
        "Check the long melody notes over your chord. Try major and minor before deciding.",
        0,
        Piece.Notebook,
      ],
    ],
  },
  {
    song: Piece.Romance,
    steps: [
      [
        "Sing the top line",
        "Tune",
        "Play these three beats. Hum B, A, G as you move down string 1 from fret 7 to 5 to 3. Let each note last a whole beat. The other fingers will play in the gaps.",
        "Sing the line once without the guitar, then play it from memory.",
        1,
      ],
      [
        "Give the thumb one job",
        "Bass",
        "Pluck the thickest string open, with no finger pressing, on beat 1. Keep counting two and three while it rings. Sing the high melody over that low E.",
        "Keep the thumb quiet on beats 2 and 3.",
        1,
      ],
      [
        "Hear the chord inside",
        "Chords",
        "Pluck open B with your middle finger, then open G with your index. Together with low E these notes form E minor. Leave the first of every three slots empty for the melody.",
        "Repeat three groups. Can you make the two inner notes equally quiet?",
        1,
      ],
      [
        "Pinch the outside strings",
        "Bass + tune",
        "Pluck low E and high B together with thumb and ring finger. This is a pinch. Keep the thumb still as the ring finger plays A and G.",
        "Hear one clean attack on beat 1. Keep the top voice louder.",
        1,
      ],
      [
        "Weave the parts together",
        "All parts",
        "On each beat play ring, middle, index. Add thumb with the first ring stroke only. Look at fret 12 before the shift from bar 4 to bar 5.",
        "Play through the shift three times without stopping the inner notes.",
        3,
        undefined,
        2,
      ],
      [
        "Let both lines move",
        "All parts",
        "Bach gives your thumb its own melody. Learn Bass first, then Melody. Pair the two attacks on each numbered beat. On & the high voice moves alone.",
        "Can you sing the top part while playing only the bottom one?",
        0,
        Piece.Bourree,
      ],
      [
        "Build a tremolo",
        "All parts",
        "In Tárrega’s piece, the thumb moves while three fingers repeat one pitch. Pluck thumb, ring, middle, index evenly. Fast repetition creates the illusion of a held note, called tremolo.",
        "At 45 thumb strokes per minute, play six groups without an accent on the ring finger.",
        0,
        Piece.Recuerdos,
      ],
      [
        "Move the melody",
        "All parts",
        "Keep the thumb pattern going. In the second bar, the repeated note starts at fret 1 of string 2, then moves to fret 3. Shift at the fifth thumb stroke. Stay slow until each note rings clearly.",
        "Join bars 1 and 2 without speeding up at the shift.",
        0,
        Piece.Recuerdos,
        2,
      ],
      [
        "Arrange a recording",
        "All parts",
        "Open My recording and loop one phrase. Hum it, find its notes, then enter them in the grid. Choose chords by the bass. Try Bass + melody before adding the inside strings in Full mix.",
        "Play your arrangement without the screen. Drop a middle note wherever it masks the tune.",
        0,
        Piece.Notebook,
      ],
    ],
  },
];

// A piece can illustrate more than one skill. Prefer the current path when it fits.
export function guideForPiece(piece: Piece, currentIndex: number) {
  const firstStep = (lesson: Lesson) =>
    lesson.steps.findIndex((step) => (step[5] ?? lesson.song) === piece);
  const here = firstStep(teaching[currentIndex]);
  if (here >= 0) {
    return { lesson: currentIndex, step: here };
  }
  const preferred = teaching.findIndex((lesson) => lesson.song === piece);
  const lesson =
    preferred >= 0
      ? preferred
      : teaching.findIndex((candidate) => firstStep(candidate) >= 0);
  return { lesson, step: firstStep(teaching[lesson]) };
}
