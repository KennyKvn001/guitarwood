# GuitarWood

Open [GuitarWood](http://127.0.0.1:4173/GuitarWood.html) in a modern browser. Use the local server for Find chords, YouTube and microphone access. If you have the ready-to-run package with the dist and scripts folders, run `node scripts/serve.mjs` with Node 24. Keep the dist/chord-model folder alongside dist/index.html. The built-in lessons, recorded guitar samples and practice tracks also work offline from dist/index.html.

## Start on Home

Home opens the next unfinished lesson, your song workshop and six playing styles. Use the Home icon or sidebar to return. The five-bar demo is a 15-second recording you can learn before trying a full song. Press **Back to My song** to return to your song choices at any step. **Resume this song** picks up the lesson again.

## Play by style

Start with [Blues](http://127.0.0.1:4173/GuitarWood.html#blues), [Jazz](http://127.0.0.1:4173/GuitarWood.html#jazz), [Neo-soul](http://127.0.0.1:4173/GuitarWood.html#neo-soul), [Funk](http://127.0.0.1:4173/GuitarWood.html#funk), [Bossa nova](http://127.0.0.1:4173/GuitarWood.html#bossa-nova) or [Reggae](http://127.0.0.1:4173/GuitarWood.html#reggae). Each path explores one approach to the style with an original accompaniment. The listening suggestions point to separate recordings.

1. In **Feel**, loop a bar and tap your foot on the numbers. Try the rhythm with muted strings.
2. In **Chords**, tap each note below the guitar to hear its role. Choose **Use microphone** to check the pitches one string at a time.
3. In **Form**, play through all the bars. Sing each new bass note just before the chord changes.
4. In **Touch**, isolate the small motion that changes the sound. The muted funk scratch uses a shortened guitar sample. Hammer-ons are demonstrated with separate picked pitches.
5. In **Arrange**, play the upper notes against the recorded bass part, then reverse the roles. Try the same approach on a song you already know.

**Make a groove** opens a separate, editable version. Tap a bar, select its chord, tap a count and assign a new sound or a rest. Your version is saved locally for each style. **Reset bar** restores that bar after confirmation. **Song study** and **Improvise** in blues, jazz and neo-soul open the original in-depth exercises.

The style exercises draw on [Blues Guitar Institute](https://www.bluesguitarinstitute.com/quick-change-blues-in-a-tb050), [RIU Music on jazz guide tones](https://riu-music.com/blog/en/guitar/jazz-guitar-beginner-ii-v-i-guide-tones/), [Fretwork on neo-soul](https://guitarfretwork.com/blog/neo-soul-guitar/), [Premier Guitar on funk](https://www.premierguitar.com/lessons/rhythm/how-to-play-funk-guitar), [JG Music Lessons on bossa nova](https://jgmusiclessons.com/how-to-play-bossa-nova-rhythms-on-guitar/) and [Acorda’t on reggae](https://www.acordat.cat/en/rhythms/reggae-skank).

## Find chords on this device

Open [My song](http://127.0.0.1:4173/GuitarWood.html#my-song). The quickest check is **Try the five-bar demo → Find chords**. Expect five bars of C, Am, F, G and C. Tap bar 2, play the open fifth string for A and compare the guitar shape with what you hear.

For your own music, choose **Find chords** in the workshop. **Choose file** analyzes a local recording and keeps it available for melody hints during this session. **Listen with mic** hears a performance or a speaker. **Share tab audio** is available when the browser supports sharing. Select only the tab playing your song and enable its audio. Play several bars, then press **Stop and find chords**. The browser processes sound after you stop. Use recordings you have permission to analyze.

1. **Check the timing.** The first pass assumes four beats per bar and a steady tempo. A bar is a group of beats. Count along, mark the first strong beat in **Listen** and correct the timing as needed. Free tempo, long introductions, syncopation and other meters can put the bar lines in the wrong place.
2. **Test one change.** Tap a bar for its first guitar shape. In **Chords**, choose the beat and compare it with the recording. Choose **Try a seventh** to test richer sounds. For example, G7 adds F to G. Choose **Keep chord** if the new shape fits. GuitarWood lists simplified and omitted symbols under **Check these chords**.
3. **Practise.** Use **Play chart on guitar** to hear the changes and follow them on the fretboard. Move to **Melody** and **Fingerstyle** to add your own notes. A mic or shared-tab session plays back a guitar guide. Listen to the original separately for the tune. Reopen **Find chords → Open saved chart** to resume the last capture in this browser. Charts made from an imported video are available when you import that link again.

[LV-Chordia](https://github.com/openmirlab/lv-chordia) runs in a local browser worker. The server supplies the model, audio processing files and WebAssembly runtime from this installation. No account or internet connection is needed for local chord analysis. Uploaded files stay on this device. Live recordings are discarded after analysis, and no screen images go to the recorder. A chart, timing and lesson edits can be saved in browser storage. A local chart has a separate draft from the original by-ear exercise. Files must be browser-decodable, between one second and 20 minutes long, and fit in memory. A short, clear verse works best.

The neural model estimates chord changes. GuitarWood estimates key and tempo separately. In the chart, tap **Try … as home** to hear a likely resting chord for up to eight nearby bars. GuitarWood checks the chord family, which chords resolve to each other and common blues changes. The key in the header starts with the opening estimate. Change it in **Key** if another chord sounds more settled. Some chords can be missed or simplified, particularly in dense music. The app maps each change to a beat and uses compact three-note guitar shapes. When the detector reports an inversion (a chord with a different note in the bass), the guitar guide may use its root instead. See [model and runtime credits](public/chord-model/NOTICE.md).

## Learn from YouTube

Paste one public YouTube video link into [Home](http://127.0.0.1:4173/GuitarWood.html) or [My song](http://127.0.0.1:4173/GuitarWood.html#my-song). Analysis starts on paste. For typed links, press **Analyze song**. The video can stay paused. A timestamp selects the matching bar after analysis. The chart covers the entire recording, up to 20 minutes.

The automatic option sends the canonical public watch URL to [Magic Chords](https://magic-chords.dev/api) for analysis. It removes tracking, playlist and timestamp parameters. Use music you have permission to analyze. The browser requests the [official YouTube player](https://developers.google.com/youtube/iframe_api_reference) separately. If embedding is disabled, an available chart still opens with a locally generated acoustic guitar guide. No microphone or tab sharing is needed. This feature requires the local server and internet access. The service can limit requests or decline a particular video. GuitarWood waits and retries short service delays. For longer waits, try again later or use a local file.

Tap a bar to try its first shape. Use **Jump to bar** to go anywhere in the song. Check the estimated chords through **Hear beat**, try a variation on the fretboard and use **Keep chord** to save your correction. The chart and your lesson edits stay in this browser. Pasting the same link opens a saved chart first. The guide does not include the original melody. Pick it out by ear, or use a local file for melody hints.

To study without sending a link to the analysis service, clear **Auto-analyze on paste** before pasting. Set the first bar by ear and use **Loop** to compare it with your playing. Manual and analyzed charts have separate saved edits. **Use a file, microphone or shared tab instead** opens the local model controls.

## Learn your local recording

Open [My song](http://127.0.0.1:4173/GuitarWood.html#my-song) and select **Upload audio** for a local MP3, WAV, M4A or another audio file that the browser can decode and play. Start with **Try the five-bar demo** for a five-bar example. Each bar gets its own **Walk me through bar** panel. Tap a beat to hear the recording or a suggested note to hear it on the guitar. Collapse the panel to try by ear before looking.

1. **Listen.** Find a clear sung line. Press **Play track**, tap along and count the beats. Mark the start on one strong beat and the end on the next “one”. Turn on **Loop** and press **Hear bar**. Adjust the times until it joins smoothly. Use 4/4 for four taps, 3/4 for three or 6/8 for two taps divided into three. The bar list initially uses the same estimated tempo throughout. After correcting the selected bar, choose **Map the rest of the song** to carry that length forward. Remapping replaces later bars and warns if they contain music. Earlier bars stay intact.
2. **Key.** Sing the sound that would finish the line. Play a fret, test the root alone, then compare major and minor over the recording. Press **Keep key** to use it as a starting point for all bars. Reveal hints only after listening.
3. **Chords.** Select a beat. Play the lowest sound you can sing, then compare the chords in your key. **Keep chord** sets a change starting at the selected beat. An arrow shows where it continues. Start each bar on beat one. For richer chords try 7, maj7 or m7. Their compact three-note shapes omit the fifth. In the demo, beat three of bar one has A over a C bass. You may hear Am as a possibility. Compare it with keeping C while just the melody moves.
4. **Melody.** Select a count, press **Hear note** and sing the lead. Tap strings 1–3, or use the mic to enter one pitch at a time. An empty count adds no new melody attack. Compare your notes with the recording and correct the first place they differ. Low or high sung notes may move by an octave to fit the guitar.
5. **Fingerstyle.** Play the bass alone, then **Bass + melody** and **Full pattern**. Tap tab columns for the exact plucks. **Song → guitar** plays the recording and your selected layer in sequence. Use the bar selector to jump anywhere and keep studying the same layer. Open the timing controls to copy the previous part into a repeated bar. **Use this guide** keeps the current suggestions. **Draft whole song** fills missing melody and chord parts across the recording. Any part containing your own notes is left alone. **All bars** plays the selected layer across the written bars. **Save tab** downloads the written bars as a text file.
6. **Practice.** Choose melody, bass, chords or fingerstyle. Listen to **Hear the part** and check the notes against the recording. Start the microphone or tap the guitar. Each correct pitch advances the target. If you miss, compare the red example position with the gold target and use **Hear the fix**. Finish the bar, retry just the notes you missed or move on to the next bar.

The microphone starts only on request and uses local browser audio. The app pauses the check during playback and releases the microphone when the bar is complete or you leave practice. Try a quiet room and mute the previous note before each new attack. One-at-a-time mode checks notes from low to high. Together mode checks the main pitches of compact shapes and pinches. Some pairs overlap with the natural overtones of a lower string, so the coach asks you to check these separately. Room noise, ringing strings and a louder bass can lead to missed or extra detections. The mic measures pitches in sequence. It cannot verify your exact fingering, rhythm or dynamics.

The app keeps your notes, bar boundaries and key in browser storage when available. Reopen the same audio file on the same browser and address to resume. The recording stays in memory for the session. Nothing is sent to a recognition service. Very large files are limited by available memory.

The first tempo is a guess. Key hints compare the distribution of pitches in a sample of the whole recording with [Krumhansl–Kessler key profiles](https://rnhart.net/articles/key-finding/). Beat hints compare the sound against [major and minor chord templates](https://www.audiolabs-erlangen.com/content/05_fau/professor/00_mueller/04_bookFMP/02_slides/Mueller_FMP_Chapter5.pdf#page=20) with extra weight for low notes. In the by-ear lesson you choose sevenths yourself. Find chords can suggest sevenths automatically. Melody hints are prominent pitches in a short slice of the mix. They can include backing instruments. Key changes, bends, unusual tunings, syncopation and dense mixes need judgment. The suggested draft is a simplified estimate of the mix. It does not isolate the vocal. The fingerstyle part uses a simplified eighth-note grid and standard tuning up to fret 12. It can use a different chord tone in the bass to keep a pinch in reach.

## Play a first session

1. Open **Tune by ear**. Use your own sixth string as the reference. Work through frets 5, 5, 5, 4, 5 on adjacent strings and check the two open Es. The listening game changes the pitch of the second recorded pluck. It never listens to the instrument.
2. Open **Fingerstyle** and play bar 2 of Spanish Romance. Sing the high part. Follow the numbered steps to add the thumb, the inside notes and both outer strings together. Use the title menu to change pieces.
3. Tap the guitar to hear a fret. A gold dot marks the current attack. Blue dots show other notes in the bar. Each column below is one instant. Numbers in the same column sound together.
4. Play a short loop. **Hide notes** to test your ear. For a single line, **Use microphone** checks the pitches in the selected bar in order after playback stops. Silence the string briefly between repeated notes. For a chord or a pinch, use Practice under My song.
5. Choose **My own song**. Enter a line on strings 1 and 2, choosing chords for each half of a four-beat bar. Compare it to your own recording. The editor uses an eight-bar grid. Edits and finished lessons stay in this browser. Step position is remembered within the tab.

## Rebuild and test

Use Node 24 and pnpm 10. Install with `pnpm install --frozen-lockfile`. Run `pnpm run check` for formatting, lint, TypeScript, the Vite build with local model assets, Vitest, backing and pitch checks, and actual offline model tests with guitar samples. For development, run `pnpm dev` and open http://localhost:5173. The page reloads when you save a file. To build only, run `pnpm run build`. To serve the build, run `pnpm start` and open [GuitarWood](http://127.0.0.1:4173/GuitarWood.html). TypeScript 6 is pinned to the version range supported by the ESLint parser.

## Music and credits

All built-in playback uses recorded acoustic guitar samples. Recordings from the University of Iowa via [Tone.js Instruments](https://github.com/nbrosowsky/tonejs-instruments) by N. Brosowsky are used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Samples were trimmed, level-adjusted and resampled. The highest pitches and tuning exercise use changes in playback speed. Positions at the same pitch share the same sample. Demonstrations mark the pitches of slides, bends and hammer-ons with picked notes.

The classical parts are short practice excerpts. The Bach study begins at the first full bar after the pickup. All tempo settings are practice speeds. The Tárrega speed counts two thumb pulses per quarter note. House of the Rising Sun is a simplified six-pluck arrangement. Stormy Monday, Autumn Leaves and Brown Sugar use selected changes with new practice lines. No artist recordings are included.

The lesson links come from the same repertoire and tuning records used by the app. Consult [Spanish Romance](https://aguitar.co.uk/images/Scores/Romance.pdf), [Bach’s Bourrée](https://www.thisisclassicalguitar.com/bourree-bwv-996-bach-lesson-pdf/), [Asturias](https://www.thisisclassicalguitar.com/asturias-leyenda-albeniz-guitar/), [Recuerdos de la Alhambra](https://www.thisisclassicalguitar.com/wp-content/uploads/2014/07/Tarrega-Recuerdos-Guitar-Free-2018.pdf) and [House of the Rising Sun](https://guitarsocialclub.com/en/blog/songs/house-of-the-rising-sun-the-animals-guitar/) for the repertoire.

The chord studies draw on [Jon MacLennan’s Stormy Monday lesson](https://guitarcontrol.com/play-stormy-monday-guitar-t-bone-walker-stormy-monday-blues/), [Acoustic Guitar on Autumn Leaves](https://acousticguitar.com/weekly-workout-chord-scales/) and the [Brown Sugar verse chart](https://static1.squarespace.com/static/592834d2414fb5d96eddcb02/t/6054bcab8e31ba053a5fae3a/1616166060110/023.Brown%2BSugar.DAngelo.Bass%2BTab.pdf).

The tuning method follows [Classical Guitar Corner](https://www.classicalguitarcorner.com/wp-content/uploads/Tuning-a-Guitar-By-Ear.pdf) and [Fender’s tuning advice](https://www.fender.com/articles/setup/7-tuning-tips).
