// Copyright 2026 Earwood
import React from "react";
import { BookOpen, ChevronDown } from "lucide-react";
import { getTranslation as t } from "@app/i18n";
import { notes } from "@app/common/music/course";
import { play } from "@app/common/audio/audio";
import { ChordLibrary } from "@app/components/Fretboard";

const openStrings = ["E", "A", "D", "G", "B", "E"];
const openPitches = [40, 45, 50, 55, 59, 64];
const highE = 64;

export function GuitarGuide() {
  return (
    <details className="guitarGuide" open>
      <summary>
        <BookOpen size={18} /> {t("tools")} <ChevronDown size={16} />
      </summary>
      <p>{t("guideIntro")}</p>
      <h3>{t("guideTuning")}</h3>
      <p>{t("guideTuningBody")}</p>
      <div className="row">
        {openStrings.map((note, i) => (
          <button key={i} onClick={() => play([[openPitches[i]]])}>
            {note}
          </button>
        ))}
      </div>
      <h3>{t("guideFrets")}</h3>
      <p>{t("guideFretsBody")}</p>
      <div className="row">
        {notes.map((note, i) => (
          <button key={i} onClick={() => play([[highE + i]])}>
            {note}
            <small>{i}</small>
          </button>
        ))}
      </div>
      <h3>{t("guideShapes")}</h3>
      <p>{t("msgGuideBarre")}</p>
      <ChordLibrary />
      <h3>{t("guideReading")}</h3>
      <ul>
        {t("guideReadingPoints").map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <h3>{t("guideWords")}</h3>
      <dl className="guideGlossary">
        {t("guideGlossary").map(([term, meaning]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{meaning}</dd>
          </div>
        ))}
      </dl>
      <p>
        {t("guideSources")} ·{" "}
        <a href="https://www.andyguitar.co.uk/videos/day-12-blues-in-a-with-the-famous-blues-shuffle-riff">
          Andy Guitar on the blues shuffle
        </a>{" "}
        ·{" "}
        <a href="https://www.jazzguitar.be/files/courses/complete-chord-melody/Complete-Chord-Melody.pdf#page=147">
          Jazz Guitar Online on shell chords
        </a>{" "}
        ·{" "}
        <a href="https://www.guitarworld.com/lessons/sweet-gospel-triads">
          Guitar World on neo-soul embellishments
        </a>
      </p>
      <p>
        {t("guideSamples")}{" "}
        <a href="https://github.com/nbrosowsky/tonejs-instruments">
          N. Brosowsky’s Tone.js Instruments
        </a>{" "}
        · {t("guideLicense")}{" "}
        <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>.
      </p>
    </details>
  );
}
