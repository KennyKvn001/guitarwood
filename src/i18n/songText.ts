// Copyright 2026 Earwood
const text = {
  msgFindLocal: "Find chords on this device",
  msgLocalFile:
    "Get an editable chord chart from this recording. Your by-ear work stays separate.",
  msgLocalReference:
    "Open the song in another tab. Choose Share tab audio, select that tab with audio on and play a verse. You can also use the mic or a file.",
  msgLocalSpeaker:
    "Open the song on YouTube. Choose Listen with mic and play a verse through speakers, or choose an audio file.",
  msgLocalHelp:
    "Choose a recording or listen to a performance. Start with the first few bars.",
  msgLocalPrivacy:
    "Chords are found on this device. Only the chord chart is saved. Choose music you have permission to use.",
  msgLocalSource: "Found on this device",
  msgOnline: "Analyze full song",
  msgOtherSources: "Use a file, microphone or shared tab instead",
  msgPlayerIndependent:
    "The player is unavailable here. Chord analysis is still running.",
  msgPlayerOptional: "You can leave the video paused.",
  msgRetryLookup: "Retry analysis",
  msgAutoChords: "Find chords automatically",
  msgAutoNotice:
    "Auto-analyze on paste · Magic Chords receives the public link.",
  msgManualNotice: "Auto-analysis off · Open the video to learn by ear.",
  msgOpenVideo: "Open video",
  msgBackSongs: "Back to My song",
  msgDemoIntro:
    "A 15-second guitar recording. Find its five chords, then add the tune with your fingers.",
  msgDemoListen:
    "Start with Hear bar. Hum the lowest note, then find it on the guitar. Use Find chords to check all five bars.",
  msgDemoChart:
    "Tap bar 2 and play the open fifth string. Hear how the bass moves from C to A? Try the tune in Melody, then put both parts together in Fingerstyle.",
  msgTabUnsupported:
    "Tab audio isn’t available here. Open GuitarWood in Chrome or Edge, use a file or try the microphone.",
  msgMicUnavailable: "This browser can’t record sound. Choose an audio file.",
  msgMissingAudio:
    "No tab audio was shared. Select a browser tab and turn on Share tab audio, or use a file.",
  msgShareFailed:
    "Sharing didn’t start. Choose the tab with the song and allow tab audio.",
  msgRecordBlocked:
    "Microphone access is off. Allow it in your browser or choose a recording.",
  msgRecordingFailed:
    "The sound stopped unexpectedly. Try a shorter section or choose a file.",
  msgModelIssue:
    "The chord finder couldn’t start. Reopen GuitarWood on the local server and try a shorter recording.",
  msgSilence:
    "No clear sound came through. Turn up the source or move the microphone closer.",
  msgNoLocalChords:
    "I couldn’t identify a chord. Try a longer section with a clear bass and harmony.",
  msgShort: "Play at least a second of music. Four complete bars work best.",
  msgListening: "Listening",
  msgWaitingInput: "Waiting for audio access",
  msgAnalyzingLocal: "Finding chords on this device",
  msgLocalProgress:
    "GuitarWood listens for where the chords change, then lines each change up with the beat.",
  msgListeningHint:
    "Play the section you want to practise. Finish after the last chord rings.",
  msgAccessHint:
    "Allow sound in the browser prompt. For a shared tab, turn on tab audio.",
  msgFinishAnalysis: "Stop and find chords",
  msgSavedGuide: "Open saved chart",
  msgAnalyzeFile: "Choose file",
  msgListenMic: "Listen with mic",
  msgListenTab: "Share tab audio",
  msgLocalInput: "File for local chord analysis",
  msgGuideOnly:
    "This guitar guide plays the detected chords. Check the tune against the original, then add it in Melody.",
  msgFindChords: "Find chords",
  msgAnalyzeHelp:
    "This sends the public video link to Magic Chords, an online chord finder. Use music you have permission to use.",
  msgHowChords:
    "Get the song’s likely home key, its chords and easy guitar shapes, even if the video can’t play here.",
  msgChordLookup: "Finding chords for the whole song",
  msgWaiting:
    "You can leave the song paused. The full chart opens here when analysis finishes.",
  msgStopWaiting: "Stop waiting",
  msgCooldown: "The chord service is busy. Retrying automatically in",
  msgSeconds: "sec",
  msgMinutes: "min",
  msgRetryMinutes: "Try again in about",
  msgNoChart:
    "The service couldn’t identify chords for this link. Try another public performance or choose an audio file.",
  msgQuota:
    "The chord service is busy or its request limit was reached. Try later or use an audio file.",
  msgServer:
    "Open GuitarWood through the local practice server to find chords from a link.",
  msgUnavailable:
    "The chord service couldn’t be reached. Check your connection or choose an audio file.",
  msgTooLong: "Choose a song under 20 minutes for a playable chord chart.",
  msgTimedOut:
    "Analysis took too long. You can try again or use a local recording.",
  msgGuitarGuide: "Guitar guide",
  msgGuideIntro:
    "GuitarWood’s guitar plays the estimated chords. Open the song on YouTube to check the melody.",
  msgChartIntro:
    "Play the recording to follow the chord changes. Tap a bar to hear its guitar shape and study it one beat at a time.",
  msgEstimated: "Estimated chords",
  msgChart: "Chord chart",
  msgChordCompare: "Play chart on guitar",
  msgBars: "bars",
  msgByEar: "By ear",
  msgSource: "Chords found by Magic Chords",
  msgChartAdvice:
    "Tap a bar to hear its first shape. Edit a beat below if a chord sounds off.",
  msgGuideAdvice:
    "Listen to the original for the melody. This guide plays the chords only.",
  msgChartPrevious: "Previous group of bars",
  msgChartNext: "Next group of bars",
  msgGridEstimate:
    "The speed and the bar lines are a best guess. Count along and check that each bar starts on a strong “one”.",
  msgSectionBars: "Bars",
  msgTryKey: "Try",
  msgAsHome: "as home",
  msgListenHome:
    "Home is the chord that sounds like the song could end there. Play the nearby bars, then tap the suggested home chord. If it still feels unfinished, try another in Key.",
  msgCheckChanges:
    "Play the same beat twice. Compare the chord on the guitar with the song. If it sounds too plain, open Try a seventh and listen for the extra note. For example, G7 adds F to G. Choose Keep chord to save your version.",
  msgChartChanges: "Check these chords",
  msgReduced: "Simplified for guitar",
  msgSkipped: "Left out of the guitar guide",
  msgColorHelp:
    "Sus chords sound open and unfinished, as if they are waiting to move. Try Dsus4 and then D to hear it settle. Dim chords sound tense and dark. Aug chords sound dreamy and unstable.",
  msgAlternate: "Use my audio",
  msgChooseHelp:
    "For private tracks or automatic melody hints, choose a recording from your device.",
  msgLocalLink: "Open local app",
  msgNoEmbed: "This video only plays on YouTube itself.",
  msgTryChart: "Try the chord chart",
  msgChartTitle: "Learn the chords by ear",
  msgGuideTrack: "Play guitar guide",
  msgChordHint:
    "Paste a YouTube link for the full chart, or use a recording from your device.",
  videoInput: "YouTube link or embed code",
  videoHint: "Paste a YouTube link",
  importVideo: "Analyze song",
  videoInvalid: "Paste a link to one YouTube video, or its iframe embed code.",
  videoTitle: "YouTube song",
  videoConnecting: "Connecting to the YouTube player…",
  videoPrivate:
    "YouTube can’t find this video. Check the link or try a public video.",
  videoBlocked:
    "The uploader only allows this video on YouTube itself. You can still get a chord chart and listen on YouTube.",
  videoOrigin:
    "YouTube can’t play the video here. Open GuitarWood from the local server address (localhost) and allow embedded videos.",
  videoFailure:
    "The YouTube player couldn’t load. Check your connection and any content blockers, or choose an audio file.",
  playForLength:
    "Press play in YouTube to load the video length and start your lesson.",
  videoBlockedPlay:
    "Press play in the YouTube player first, then try the bar again.",
  watchVideo: "Open on YouTube",
  retryVideo: "Try again",
  backToSong: "Resume this song",
  videoSetup:
    "Play the video. Mark the first strong beat as the start and the next “one” as the end. Loop that bar until you can sing it, then map the rest.",
  videoLimit: "Use Find chords for an estimate, or enter your own notes below.",
  videoRemember: "Import the same video again to return to your saved bars.",
  videoStart:
    "The first timing is a starting point. Adjust the length to the recording.",
  videoHome:
    "Hum the note that would end the phrase. Match it on the guitar below and compare its major and minor chords.",
  videoNote:
    "Play one beat, hum the voice and tap the matching fret below. Your choices build this guide.",
  videoChord:
    "Listen for the lowest note and match it on a thick string. Test the chord above it before you keep it.",
  videoArrange:
    "Add a chord on beat 1 and a few melody notes. Come back here to try the thumb and fingers together.",
  videoSource: "Your notes by ear",
  title: "My song",
  holdChord: "Keep the previous shape for the first beat of this bar",
  hearBarAdvice: "Your fingering will appear below the recording.",
  showGuitar: "Show on guitar",
  useSuggested: "Save suggested part",
  counted: "Count",
  micMode:
    "Play one note at a time. I’ll wait for the right pitch before moving on.",
  overlap:
    "These pitches overlap in the mic. Check the gold notes one at a time here, then pinch them together.",
  chordStart: "Start this bar with",
  keyShares: "Listen for their shared note,",
  keyShared: "Try it over both shapes.",
  chordTurn: "Change the chord from",
  openingNote: "Start the tune on",
  chordRest: "It’s part of the chord, so let it ring.",
  chordTension:
    "It creates tension over this chord. Sing where it wants to go next.",
  listenThumb: "Begin with your thumb on",
  addFinger: "Pluck it together with",
  countAt: "on count",
  pluckMode: "How to check groups of notes",
  suggestedPreview:
    "Previewing the guide. Use this guide to save it to your tab.",
  suggestedHarmony: "Keep or change each chord by ear.",
  changeCount: "For the first count, try",
  checkFirst: "Test this home note against another bar before keeping it.",
  prevTo: "to",
  workshop: "Song workshop",
  coverTitle: "Play your song",
  coverAccent: "by ear.",
  draftFailed: "The draft stopped. Your saved notes are unchanged.",
  learn: "Learn by ear",
  lessonIntro:
    "Learn a recording bar by bar, build a fingerstyle version and get live feedback as you play.",
  heroTitle: "Play a song you love",
  dropHelp: "Drop an MP3, WAV or M4A here for automatic note suggestions.",
  localOnly: "Your audio stays on this device",
  freePlay: "Interactive guitar",
  warmup: "Warm up your fingers",
  warmupTip: "Tap a string or brush the sound hole to strum.",
  warmupChoices: "Warm-up chords",
  previewChord: "Play chord",
  songPath: "Inside your lesson",
  remap: "Map the rest of the song",
  remapConfirm:
    "Replace the later bars with this timing? This clears any notes in those later bars. The current and earlier bars stay unchanged.",
  mapped: "Mapped through the end of your song.",
  mapTip: "Once a bar loops cleanly, use that length for the rest of the song.",
  barLesson: "Walk me through bar",
  sourceEstimate: "Estimated by ear",
  estimate: "Suggested from your recording",
  fromDemo: "Demo arrangement",
  fromSaved: "Your arrangement",
  useBar: "Use this guide",
  hearGuide: "Hear guide",
  goMic: "Mic practice",
  guideNotice:
    "Treat this as a starting point. Keep what sounds right and edit the rest on the guitar.",
  remembered: "Saved. Edit any part in Chords or Melody.",
  guideAdded: "Guide saved",
  noGuide:
    "No clear pitches here. Listen for the next strong beat, adjust the times or enter your own notes on the guitar.",
  listenFor: "Listen from",
  until: "to",
  tapCount: "Count aloud",
  steady: "The next bar should land on your next “one”.",
  localHome: "Try ending this bar on",
  keyCompare:
    "Does it sound finished? Hold that pitch over the next bar. Test major and minor if it still sounds unsettled.",
  noHome:
    "Sing the last note that feels settled. Tap a fret to compare, then try major and minor.",
  chordLesson:
    "Play the first note of each shape with your thumb. Keep the shape until the next change.",
  leadLesson:
    "Sing each note, then tap its count to find it on the guitar. Let the sound ring through the empty counts.",
  fingerLesson:
    "Start with the low notes. Add the tune and pinch notes that share a count. Tap a count to isolate it.",
  rehearsal:
    "Compare this with the recording before you practise. Listen for the first note that differs.",
  count: "Count",
  countAnd: "and",
  keepRinging: "Let it ring",
  higherBy: "up",
  lowerBy: "down",
  frets: "frets",
  fret: "fret",
  sameNote: "same pitch",
  starts: "Start here",
  shared: "Pinch together",
  target: "Play",
  coachTitle: "Play it back to me",
  coachPrompt:
    "Pick the gold note. I’ll wait for you at each count and show you where to move if a note is off.",
  coachStep: "Practice",
  coachLayers: "Choose your part",
  coachChords: "Chords",
  coachFull: "Fingerstyle",
  startMic: "Start microphone",
  endMic: "Stop microphone",
  playTarget: "Hear target",
  playFix: "Hear the fix",
  coachPreview: "Hear the part",
  repeatDrill: "Try again",
  retryMissed: "Retry missed notes",
  resetDrill: "Start over",
  completeBar: "Bar complete",
  completeReview: "Review complete",
  good: "Matched",
  tryAgain: "Try this note again",
  needsNote: "Listen for",
  wrong: "I heard",
  gold: "Gold is your target",
  red: "Red is one possible position for what I heard.",
  higher: "Move up",
  lower: "Move down",
  moveEnd: "on string",
  possible: "Try this position",
  missedString: "I couldn’t hear every note. Give this string a clearer pluck.",
  muteFirst: "Let the sound fade or mute the strings between attempts.",
  split: "One at a time",
  simultaneous: "Together",
  chordDrill:
    "Pick the shape from the lowest string to the highest. Then try Together.",
  fullDrill:
    "Pick each group from low to high. Once you know the notes, switch to Together to try the pinch.",
  togetherHelp:
    "Pluck all the gold notes at once. Mute them before the next count. Ringing strings can mask a quieter note.",
  micScope:
    "This checks pitch in order at your own pace. The mic can’t tell which string you used or grade timing.",
  micHint:
    "Start the mic or tap the guitar to practice. Play one clean note at a time.",
  permission: "Allow microphone access to listen.",
  listening: "Listening",
  waiting: "Mic paused during playback",
  micBlocked:
    "Microphone access is off. Allow it for this site in the browser, then try again. You can also tap the guitar.",
  micMissing:
    "No microphone detected. Check your input or open the local app in Chrome or Safari. You can still tap the guitar.",
  liveInput: "Microphone level",
  practiceGuess:
    "Suggested notes. Check them against the recording, or edit them in the lesson.",
  practiceSaved: "Using the notes you saved for this bar.",
  practiceEmpty:
    "There are no notes for this part yet. Choose another part or enter the notes in the lesson.",
  editBar: "Edit this bar",
  firstGo: "right on the first try",
  was: "You played",
  corrections: "Places to revisit",
  clean:
    "Every pitch matched on the first try. Now play the bar in time with the original.",
  finish: "Finish",
  heardTogether: "Try these notes together",
  tapOnly: "Tap each gold dot to check the shape.",
  inputDevice: "Mic on",
  practiceNext: "Practice next bar",
  nextLesson: "Learn next bar",
  readout:
    "The number after a note name shows how high it is. For example, E4 is the thinnest open string.",
  partLabel: "Part",
  markerWrong: "Heard",
  markerRight: "Target",
  totalBars: "bars",
  autoBars: "Estimated speed",
  makeDraft: "Draft whole song",
  draftHelp:
    "Fill missing parts using the estimated notes. Your own parts stay unchanged.",
  drafting: "Drafting bar",
  draftReady: "Draft ready. Listen through and correct any differences.",
  cancel: "Cancel",
  noDraft: "No more unfilled parts found.",
  tabHelp: "Save your kept bars as a text file.",
  projectBars: "Bars with notes",
  savedPart: "Your part",
  guidePart: "Suggested part",
  draftConfirm:
    "Add suggested chords and melody wherever a whole part is empty? Existing parts stay unchanged.",
  hand: "Pick with",
  thumbCue: "Thumb first",
  pluckCue: "Then add",
  landingTitle: "Listen, find, play",
  landingSteps: [
    "Loop the recording",
    "Find the key",
    "Hear each chord",
    "Pick the melody",
    "Build fingerstyle",
    "Check your playing",
  ],
  compareSong: "Song → guitar",
  inversion:
    "The note that names the chord is hard to reach here, so your thumb plays another note from the same chord. That keeps the melody easy to hold.",
  choose: "Upload audio",
  swap: "Change song",
  open: "Learn this recording",
  demo: "Try the five-bar demo",
  headline: "Play a song you love",
  intro:
    "Bring a recording. Learn one bar by ear, then build a fingerstyle version you can play on your own.",
  drop: "Drop an audio file here",
  files: "MP3, WAV, M4A or another audio format your browser can read",
  privacy:
    "Files and live sound stay on this device. YouTube links use online services.",
  loading: "Reading the recording and looking for pitches…",
  failure:
    "This recording couldn’t be read. Choose a playable audio file of at least a quarter second. Try WAV or MP3.",
  audioError: "The browser couldn’t play this file. Try another audio format.",
  temporary: "Storage is unavailable. Download your tab before leaving.",
  saved: "Notes saved locally",
  steps: ["Listen", "Key", "Chords", "Melody", "Fingerstyle", "Practice"],
  titles: [
    "Catch one bar",
    "Where does the song feel at rest?",
    "Follow the lowest sound",
    "Sing it, then find it",
    "Put the thumb under the tune",
    "Play it back to me",
  ],
  prompts: [
    "Play the track. Tap along and count a repeating group of beats, called a bar. On the first strong beat, mark the start. Mark the end on the next “one”. Loop it. If the pulse stumbles, nudge an edge.",
    "A song’s key is its home: the note where the music feels finished. Listen to the end of a sung line. Pause and hum the note that would finish it. Find that note on any string. Compare major with minor and keep the one that sounds settled.",
    "Choose a beat and press Hear beat. Listen for the lowest sound. Hum it, then tap a matching fret. Try a chord named after that note, then compare major (bright) and minor (darker). Only add a chord where it changes. Sometimes the lowest sound is a different note from the same chord.",
    "Pick a count and press Hear note. Sing the clearest high sound. Tap a fret on strings 1–3 to write it. An & means halfway between two taps. Leave a slot empty when the note keeps ringing. Move right and ask higher, lower or same.",
    "Try Bass, then Bass + melody, then Full pattern. Press My guitar to hear each layer. Tap a column under the guitar to learn that pluck.",
  ],
  keyVsMelody: "Key or melody: what’s the difference?",
  keyVsMelodyPoints: [
    [
      "Key",
      "One note for the whole song: its home, where the music sounds finished, like the full stop at the end of a sentence. In the demo it is C.",
    ],
    [
      "Melody",
      "Every note of the tune, one after another: the part you would sing or whistle. In the demo, bar 1 is E, G, A, G on the thinnest string.",
    ],
    [
      "How they connect",
      "A melody usually ends on the key note. Knowing the key helps the Chords step suggest chords, and the melody becomes the top part in Fingerstyle.",
    ],
  ],
  goals: [
    "The first and last beats should join without an extra tap.",
    "Try the same home note over a second phrase before you settle on the key.",
    "Can you sing the next bass note just before the chord changes?",
    "Play the whole melody without the track. Fix only the pitches that sound off.",
    "Play the bar twice from memory. Join it to the next bar before speeding up.",
  ],
  next: "Next",
  back: "Previous step",
  bar: "Bar",
  prevBar: "Previous bar",
  nextBar: "Next bar",
  jump: "Jump to bar",
  removeBar: "Remove this bar",
  removeWarning:
    "Remove the selected bar and its notes from this arrangement? The recording will stay unchanged.",
  repeatPrevious: "Copy previous bar",
  repeatWarning:
    "Replace this bar’s notes, chords and count with the previous bar? Its start and end times will stay the same.",
  add: "Add next bar",
  another: "Start another section",
  of: "of",
  start: "Start",
  end: "End",
  markStart: "Mark start",
  markEnd: "Mark end",
  barSize: "Count",
  playTrack: "Play track",
  playBar: "Hear bar",
  playSlice: "Hear note",
  playBeat: "Hear beat",
  playGuitar: "My guitar",
  playAll: "All bars",
  loop: "Loop",
  speed: "Speed",
  pause: "Stop",
  seek: "Recording position",
  range: "Adjust this bar",
  tempo: "beats/min",
  seconds: "s",
  timing:
    "Drag the timeline to move through the song. Set exact times in seconds, or tap along to measure the bar. Choose 4/4 if you count four taps per bar and 3/4 for three. For 6/8, tap twice and feel each tap split into three.",
  tap: "Tap tempo",
  taps: "taps",
  invalid: "Place the end after the start and inside the recording.",
  meterWarning:
    "Change the rhythm and clear the notes in this bar? Other bars will stay as they are.",
  major: "Major",
  minor: "Minor",
  key: "Key",
  root: "Root note",
  quality: "Chord type",
  keepKey: "Keep key",
  keepChord: "Keep chord",
  clearChange: "Remove change",
  listenShape: "Hear shape",
  home: "Home note",
  oneBeat: "Beat",
  held: "Carry previous chord",
  empty: "Empty",
  none: "Still listening",
  pickFirst: "Pick a root on the guitar or choose a note first.",
  match: "Same root as the first hint. Compare the chord color.",
  differs:
    "Try both endings against your loop. Trust your ear when the hint clashes.",
  agrees:
    "Your choice matches the first suggestion. Now sing the root before it sounds.",
  family: "Try these chords first",
  familyHelp:
    "These chords fit naturally in your key, so try them first. A song can still use others. A small m means minor, which sounds darker than major.",
  reveal: "Reveal hints",
  hide: "Hide hints",
  ear: "Try it yourself first",
  keyHint: "Whole song · likely keys",
  chordHint: "This beat · likely chords",
  melodyHint: "This moment · loudest notes",
  uncertain:
    "These are listening clues, not answers. When many instruments play at once, the voice can get hidden or the key can be misread.",
  noSignal: "No clear match. Try a clearer passage or choose by ear.",
  lowPitch: "Low pitch",
  bass: "Bass",
  color: "Try a seventh",
  colorHelp:
    "If major or minor sounds too plain, try a seventh chord. It adds one extra note for more colour. To keep a finger free for the melody, we leave out a less important note. Try 7 for a bluesy sound, maj7 for a soft, dreamy major or m7 for a softer minor.",
  hearRoot: "Hear root",
  rootHelp:
    "Play the lowest gold dot on its own. If it sounds lower than your hum, move to higher fret numbers. If it sounds higher, move back one fret at a time.",
  melodyFirst:
    "Tap a suggestion to hear it and write it. Listen for the singer or lead instrument. Louder notes may belong to the backing.",
  melodyAgrees:
    "Your note is among the pitches we heard. Sing the line across this beat to check that it follows the tune.",
  melodyDiffers:
    "Other notes stand out here. Compare them with your sung line. A quiet melody may be missing from the hints.",
  micHarmony:
    "Sing or play the note you want to test. Pause the track so the mic hears only you.",
  bassCue:
    "Pluck the low note with your thumb. Keep counting through the gaps and sing the melody.",
  melodyCue:
    "Play the high line alone. Sing the next note before you pluck it.",
  pinchCue:
    "When two numbers line up, pinch with thumb and finger together. Let the bass ring under the next high note.",
  fullCue:
    "Pick the gold notes together. Make the high tune stand out over the quieter notes between beats.",
  demoWalkthrough: "Walk me through the first bar",
  demoSteps: [
    "Play the first three seconds. Count four evenly spaced taps. The next low note starts bar two.",
    "Hear the last bar of the track. Hum the sound that would let you stop there. Try string 5 at fret 3. Compare C major and C minor. The E in C major matches the bright first melody note.",
    "Go back to the first beat. Play C on string 5 at fret 3 and sing that low sound through all four beats. It stays put, so keep C on beat 1 only.",
    "On string 1 play open, fret 3, fret 5, then fret 3 on counts 1, 2, 3 and 4. That gives E, G, A, G. Leave each & empty. The A adds tension before G settles back into the chord.",
    "Pinch string 5 at fret 3 with the open first string. Let the C ring as the tune moves to G. Pick the low C again under A on beat 3. Add the inner notes quietly, then compare with Song → guitar.",
  ],
  apply: "Try",
  copyHint: "Write this note",
  notSet: "Choose a pitch first.",
  keyHelp: "Tap a candidate to hear the shape, then keep your choice.",
  flat: "♭ lowers a note by one fret. ♯ raises it by one. For example, E♭ shares a fret with D♯.",
  first: "Start on",
  up: "Up",
  down: "Down",
  same: "Repeat",
  semitones: "frets apart",
  fits: "belongs to",
  outside: "sits outside",
  resolution: "Try a nearby chord note for a steadier ending.",
  note: "Note",
  clear: "Clear note",
  prevNote: "Previous count",
  nextNote: "Next count",
  playMelody: "Hear melody",
  emptyNote: "No new pluck. Choose a fret or continue.",
  upper:
    "Use the top three strings for the tune. Save strings 4–6 for the thumb.",
  octave: "The same note may be moved up or down to fit strings 1–3.",
  write:
    "Tap a count, then play a fret. Each number below is a fret. Zero means open.",
  mic: "Sing or play one clear note. It will be moved onto the top strings if needed.",
  micHeard: "Heard",
  micUse: "Use this pitch",
  noMicFeedback: "Pause the recording and try again.",
  pinched: "Bass + melody",
  full: "Full pattern",
  thumb: "Thumb",
  bassName: "Bass",
  melody: "Melody",
  index: "Index",
  middle: "Middle",
  ring: "Ring",
  rest: "Let it ring",
  both: "Pick together",
  playNow: "Play",
  download: "Save tab",
  goChords: "Add chords",
  goTune: "Add melody",
  missing:
    "To hear the whole pattern, keep a chord on beat 1 and enter a melody note.",
  guide:
    "Gold marks what to play now. The six lines are the strings, thinnest at the top. Numbers stacked on top of each other are played at the same time. The picking hand uses the thumb for low notes, then index, middle and ring for higher strings.",
  hold: "No notes in this part yet.",
  recording: "Recording",
  earCheck: "Check by ear",
  through:
    "Play your saved bars in order. The track stays on the selected bar.",
  step: "Step",
  compare: "Compare the two versions",
  listenBack:
    "Hear the recording once, then your notes at the same speed. Listen for the first place where the tune or the timing changes.",
  confirmNote: "Play on the top three strings",
  suggested: "Suggested",
  save: "Save",
  tryNote: "Try note",
  ready: "Ready",
  tone: "Your choice",
  file: "Choose audio file",
  tip: "Try listening to the last line of a chorus, the part of a song that returns.",
  custom: "Pick any root",
  rhythm: "Beats per bar",
  join: "Keep the chord until you hear it change.",
  startEarlier: "Earlier",
  startLater: "Later",
  clock: "Position",
  firstBeat: "Choose a chord for the first beat.",
  mute: "No strum yet",
  low: "Low",
  demoTitle: "Five bars by ear",
  part: "Part",
  draft: "Your arrangement",
  pickIntro: "Select a beat below, then play that short part of the recording.",
  remember:
    "Reopen the same file to continue. The recording itself is never saved.",
};
export function getTranslation<Key extends keyof typeof text>(key: Key) {
  return text[key];
}
