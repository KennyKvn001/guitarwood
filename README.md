# GuitarWood

GuitarWood teaches acoustic guitar by ear. It has lessons in six styles, a workshop for your own songs, chord finding from audio files and YouTube links, and practice with a microphone.

Start the frontend and the backend as described in [Run it](#run-it). Then open [GuitarWood](http://127.0.0.1:4173/GuitarWood.html) in a modern browser. Chord finding and the microphone need the page served from an address, not opened as a file. YouTube analysis also needs the backend. The built-in lessons, recorded guitar samples and practice tracks also work offline from `frontend/dist/index.html`.

## Start on Home

Home opens the next unfinished lesson, your song workshop and six playing styles. Use the Home icon or sidebar to return. The five-bar demo is a 15-second recording you can learn before trying a full song. Press **Back to My song** to return to your song choices at any step. **Resume this song** picks up the lesson again.

## Match a note

The first lesson uses *Spanish Romance* throughout. Listen to its opening B, match it on one string, practise without markers, then find the same high B on string 1 at fret 7 and string 2 at fret 12. **Explore the song** opens the score, and **Chord shapes** lets you hear the accompaniment.

The **Final challenge** plays the five different pitches from the first three bars in random order. Listen to each note, then tap the fretboard or use the microphone to match the exact pitch. A miss keeps your progress. Once you have matched all five, choose **Finish lesson**. The **Practice** tab offers optional hints and leads to the same challenge.

## Try different chord shapes

Open **My song → Find chords** and turn on **Prefer barre chords** to use barre shapes across songs and lessons. The browser remembers this preference. You can also change it above the guitar after finding a song. Each time you switch the preference, it applies to the whole progression.

Tap a bar, then choose a shape above the guitar. For C major, compare **Open** with **Barre 3** (the A shape at fret 3) and **Barre 8** (the E shape at fret 8). Press the strings along the gold line with one finger, then add the other marked notes. Read the six fret numbers from low E to high e. A zero means open and × means muted. The speaker plays the selected shape.

Choosing a shape for one chord changes every occurrence of that chord in the current session. **Play chart on guitar** and **Practice → Chords** use those fingerings. The original audio and written melody stay intact. In song lessons, choose **Chord shapes** next to **Bass** to practise just the changes. In style lessons, the picker sits above the fretboard. **Guitar guide → Chord shapes** lets you browse by root and chord type.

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

Open [My song](http://127.0.0.1:4173/GuitarWood.html#my-song). The quickest check is **Try the five-bar demo → Find chords**. Expect five bars of C, Am, F, G and C. Tap bar 2, play its lowest marked string for A and compare the guitar shape with what you hear.

For your own music, choose **Find chords** in the workshop. **Choose file** analyzes a local recording and keeps it available for melody hints during this session. **Listen with mic** hears a performance or a speaker. **Share tab audio** is available when the browser supports sharing. Select only the tab playing your song and enable its audio. Play several bars, then press **Stop and find chords**. The browser processes sound after you stop. Use recordings you have permission to analyze.

1. **Check the timing.** The first pass assumes four beats per bar and a steady tempo. A bar is a group of beats. Count along, mark the first strong beat in **Listen** and correct the timing as needed. Free tempo, long introductions, syncopation and other meters can put the bar lines in the wrong place.
2. **Test one change.** Tap a bar for its first guitar shape. In **Chords**, choose the beat and compare it with the recording. Choose **Try a seventh** to test richer sounds. For example, G7 adds F to G. Choose **Keep chord** if the new shape fits. GuitarWood lists simplified and omitted symbols under **Check these chords**.
3. **Practise.** Use **Play chart on guitar** to hear the changes and follow them on the fretboard. Move to **Melody** and **Fingerstyle** to add your own notes. A mic or shared-tab session plays back a guitar guide. Listen to the original separately for the tune. Reopen **Find chords → Open saved chart** to resume the last capture in this browser. Charts made from an imported video are available when you import that link again.

[LV-Chordia](https://github.com/openmirlab/lv-chordia) runs in a local browser worker. The page loads the model, audio processing files and WebAssembly runtime from its own address. They are part of the frontend, in `frontend/public/chord-model`. No account or internet connection is needed for local chord analysis. Uploaded files stay on this device. Live recordings are discarded after analysis, and no screen images go to the recorder. A chart, timing and lesson edits can be saved in browser storage. A local chart has a separate draft from the original by-ear exercise. Files must be browser-decodable, between one second and 20 minutes long, and fit in memory. A short, clear verse works best.

The neural model estimates chord changes. GuitarWood estimates key and tempo separately. In the chart, tap **Try … as home** to hear a likely resting chord for up to eight nearby bars. GuitarWood checks the chord family, which chords resolve to each other and common blues changes. The key in the header starts with the opening estimate. Change it in **Key** if another chord sounds more settled. Some chords can be missed or simplified, particularly in dense music. The app maps each change to a beat and defaults to compact three-note guitar shapes. When the detector reports an inversion (a chord with a different note in the bass), the guitar guide may use its root instead. See [model and runtime credits](frontend/public/chord-model/NOTICE.md).

## Learn from YouTube

Paste one public YouTube video link into [Home](http://127.0.0.1:4173/GuitarWood.html) or [My song](http://127.0.0.1:4173/GuitarWood.html#my-song). Analysis starts on paste. For typed links, press **Analyze song**. The video can stay paused. A timestamp selects the matching bar after analysis. The chart covers the entire recording, up to 20 minutes.

The automatic option sends the canonical public watch URL to [Magic Chords](https://magic-chords.dev/api) for analysis. It removes tracking, playlist and timestamp parameters. Use music you have permission to analyze. The browser requests the [official YouTube player](https://developers.google.com/youtube/iframe_api_reference) separately. If embedding is disabled, an available chart still opens with a locally generated acoustic guitar guide. No microphone or tab sharing is needed. This feature requires the backend and internet access. The service can limit requests or decline a particular video. GuitarWood waits and retries short service delays. For longer waits, try again later or use a local file.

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

## Run it

The project has two parts. Each part has its own folder, packages and checks.

- **frontend** is the React app, built with Vite into a static page. Use Node 24 and pnpm 10. The page includes the lessons, the samples and the local chord model in `frontend/public/chord-model`. Microphone use and local chord finding run in the browser.
- **backend** is a FastAPI server for YouTube analysis only. Use Python 3.11 or later and [uv](https://docs.astral.sh/uv/). It serves `/api/v1/...` and forwards accepted requests to [Magic Chords](https://magic-chords.dev/api).

The page always calls `/api` on its own address. In development and preview, Vite forwards `/api` to the backend at `127.0.0.1:8787`. In production, the host forwards it. The page and the API then share one origin.

To start both for development, run each command in its own terminal:

1. In `backend`, run `uv sync` and then `uv run uvicorn app.main:app --reload --port 8787`.
2. In `frontend`, run `pnpm install --frozen-lockfile` and then `pnpm dev`. Open http://localhost:5173. The page reloads when you save a file.

To serve a build, run `pnpm build` and then `pnpm start` in `frontend`. Open [GuitarWood](http://127.0.0.1:4173/GuitarWood.html). Keep the backend running for YouTube analysis.

Check each part before you commit:

- In `frontend`, run `pnpm run check`. It runs formatting, lint, TypeScript, the Vite build, Vitest, backing and pitch checks, and offline model tests with guitar samples. TypeScript 6 is pinned to the version range supported by the ESLint parser.
- In `backend`, run `uv run ruff format --check . && uv run ruff check . && uv run pytest`.

In IntelliJ or PyCharm, set `backend/.venv/bin/python` as the Python interpreter for the backend. Without it, the editor reports false warnings in the backend code.

### The API

The backend defines three routes in `backend/app/routes.py`. They use the same paths as the Magic Chords API. The frontend calls them through `frontend/src/api/chords.ts`. While the backend runs, FastAPI shows the routes at http://127.0.0.1:8787/docs and the spec at http://127.0.0.1:8787/openapi.json.

- `POST /api/v1/analyze/url` takes `{ "url": "https://www.youtube.com/watch?v=<id>" }`. Other links get 422, and bodies over 512 bytes get 413. A video that is already being analyzed reuses its job. The reply is `{ job_id, status }`.
- `GET /api/v1/jobs/{job_id}` returns `{ status, progress_percentage }`. It works only for jobs this server started in the last 15 minutes.
- `GET /api/v1/jobs/{job_id}/result` returns the duration, key, tempo, time signature, chord segments and bars. It returns 409 while the job runs.

Unknown jobs get 404. When Magic Chords refuses a request, the backend passes its status and `Retry-After` on. When Magic Chords cannot be reached or sends an unusable reply, the backend returns 502.

Each request must carry the header `X-GuitarWood: chords`. The header forces a browser preflight that the backend never approves, so other websites cannot call it. The backend also refuses cross-site fetches, and it answers 400 to hosts that are not in its list. It accepts 60 new videos an hour across all visitors and then returns 429 with `Retry-After`.

The backend code is in `backend/app`. Each file has one job:

- `main.py` builds the app, adds the host check, the size limit and the response headers, and starts the server.
- `routes.py` defines the routes and the request check. Each route makes one service call.
- `service.py` holds the rules: one job per video, the jobs this server owns and the hourly limit.
- `provider.py` calls Magic Chords.
- `mapper.py` copies only the music data from Magic Chords replies.
- `settings.py` reads the environment variables.

The tests are in `backend/tests`.

Configure the backend with these environment variables:

- `PORT`: the port. The default is `8787`.
- `HOST`: the address to listen on. The default is `127.0.0.1`. Use `0.0.0.0` on a hosting platform.
- `ALLOWED_HOSTS`: a comma-separated list of hostnames that the backend accepts in the `Host` header. The default is `localhost,127.0.0.1`. Add the hostname that your host forwards to the backend.
- `SUBMISSIONS_PER_HOUR`: the hourly limit for new videos. The default is `60`.

`PORT` and `HOST` apply when you start the server with `uv run python -m app.main`.

### Host it

1. **Frontend.** Put it on a static host such as Netlify or Vercel. Set the base folder to `frontend`, the build command to `pnpm build` and the output folder to `dist`.
2. **Backend.** Put it on a Python host such as Render, Railway or Fly.io. Set the base folder to `backend`, the build command to `pip install uv && uv sync --frozen --no-dev` and the start command to `uv run --no-sync python -m app.main`. Set `HOST=0.0.0.0` and `ALLOWED_HOSTS=<the backend's hostname>`. Run one instance with one worker, because jobs are kept in memory.
3. **Connect them.** Forward `/api/*` from the frontend host to the backend. On Netlify, add `/api/*  https://<backend-host>/api/:splat  200` to `frontend/public/_redirects`. On Vercel, add a rewrite from `/api/:path*` to `https://<backend-host>/api/:path*` in `frontend/vercel.json`.

You can also run both on one server. Serve `frontend/dist` with a web server such as Caddy and forward `/api` to the backend. In that case, set `ALLOWED_HOSTS` to the public hostname.

## Music and credits

All built-in playback uses recorded acoustic guitar samples. Recordings from the University of Iowa via [Tone.js Instruments](https://github.com/nbrosowsky/tonejs-instruments) by N. Brosowsky are used under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Samples were trimmed, level-adjusted and resampled. The highest pitches and tuning exercise use changes in playback speed. Positions at the same pitch share the same sample. Demonstrations mark the pitches of slides, bends and hammer-ons with picked notes.

The classical parts are short practice excerpts. The Bach study begins at the first full bar after the pickup. All tempo settings are practice speeds. The Tárrega speed counts two thumb pulses per quarter note. House of the Rising Sun is a simplified six-pluck arrangement. Stormy Monday, Autumn Leaves and Brown Sugar use selected changes with new practice lines. No artist recordings are included.

The lesson links come from the same repertoire and tuning records used by the app. Consult [Spanish Romance](https://aguitar.co.uk/images/Scores/Romance.pdf), [Bach’s Bourrée](https://www.thisisclassicalguitar.com/bourree-bwv-996-bach-lesson-pdf/), [Asturias](https://www.thisisclassicalguitar.com/asturias-leyenda-albeniz-guitar/), [Recuerdos de la Alhambra](https://www.thisisclassicalguitar.com/wp-content/uploads/2014/07/Tarrega-Recuerdos-Guitar-Free-2018.pdf) and [House of the Rising Sun](https://guitarsocialclub.com/en/blog/songs/house-of-the-rising-sun-the-animals-guitar/) for the repertoire.

The chord studies draw on [Jon MacLennan’s Stormy Monday lesson](https://guitarcontrol.com/play-stormy-monday-guitar-t-bone-walker-stormy-monday-blues/), [Acoustic Guitar on Autumn Leaves](https://acousticguitar.com/weekly-workout-chord-scales/) and the [Brown Sugar verse chart](https://static1.squarespace.com/static/592834d2414fb5d96eddcb02/t/6054bcab8e31ba053a5fae3a/1616166060110/023.Brown%2BSugar.DAngelo.Bass%2BTab.pdf).

The tuning method follows [Classical Guitar Corner](https://www.classicalguitarcorner.com/wp-content/uploads/Tuning-a-Guitar-By-Ear.pdf) and [Fender’s tuning advice](https://www.fender.com/articles/setup/7-tuning-tips).
