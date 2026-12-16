// Copyright 2026 Earwood
import React, { useMemo } from "react";
import type { Harmony } from "@app/views/mySong/songAnalysis";
import { sectionKey } from "@app/views/mySong/chords/sectionKey";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Volume2,
  Guitar,
  Square,
} from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import { clock } from "@app/views/mySong/components/SongTransport";
import { label, type Phrase } from "@app/views/mySong/songDraft";
import { watchAt, type VideoLink } from "@app/views/mySong/youtube/videoLink";
import type { ChordChart } from "@app/views/mySong/youtube/chordChart";

const barsPerPage = 6;
const source = "https://magic-chords.dev/api";
interface ChordStripProps {
  chart: ChordChart;
  reference?: VideoLink;
  local?: boolean;
  bars: Phrase[];
  shown: number;
  playing: boolean;
  onSelect: (index: number) => void;
  onPlay: () => void;
  onHearKey: (key: Harmony) => void;
}
export function ChordStrip({
  chart,
  reference,
  local,
  bars,
  shown,
  playing,
  onSelect,
  onPlay,
  onHearKey,
}: Readonly<ChordStripProps>) {
  const section = useMemo(
    () => (local ? sectionKey(bars, shown) : undefined),
    [bars, shown, local],
  );
  const first = Math.floor(shown / barsPerPage) * barsPerPage;
  const current = bars[shown];
  const at = current.start + (local ? (reference?.start ?? 0) : 0);
  return (
    <section className="chordMap" aria-label={t("msgChart")}>
      <div className="chartTitle">
        <b>
          {t("msgEstimated")}{" "}
          {!section && chart.key
            ? " · " + t("key") + " " + label(chart.key)
            : ""}{" "}
          · {Math.round(chart.tempo)} {t("tempo")} · {bars.length}{" "}
          {t("msgBars")}
        </b>
        {section && (
          <button className="hearHome" onClick={() => onHearKey(section.key)}>
            <Volume2 size={15} />
            {t("msgSectionBars")} {section.start + 1}–{section.end} ·{" "}
            {t("msgTryKey")} {label(section.key)} {t("msgAsHome")}
          </button>
        )}
        {reference && (
          <a href={watchAt(reference, at)} target="_blank" rel="noreferrer">
            {t("msgOriginalAt")} {clock(Math.floor(at)).split(".")[0]}{" "}
            <ExternalLink size={13} />
          </a>
        )}
      </div>
      <div className="chartStrip">
        <button
          disabled={!first}
          aria-label={t("msgChartPrevious")}
          onClick={() => onSelect(first - barsPerPage)}
        >
          <ChevronLeft size={17} />
        </button>
        <div className="chartBars">
          {bars.slice(first, first + barsPerPage).map((bar, offset) => {
            const symbols =
              bar.changes
                .flatMap((change) => (change ? [label(change)] : []))
                .join(" · ") || "–";
            const index = first + offset;
            return (
              <button
                key={index}
                aria-pressed={index === shown}
                aria-label={t("bar") + " " + (index + 1) + " · " + symbols}
                onClick={() => onSelect(index)}
              >
                <small>{index + 1}</small>
                <b>{symbols}</b>
              </button>
            );
          })}
        </div>
        <button
          disabled={first + barsPerPage >= bars.length}
          aria-label={t("msgChartNext")}
          onClick={() => onSelect(first + barsPerPage)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="chartControls">
        <button
          onClick={onPlay}
          disabled={!bars.some((item) => item.changes.some(Boolean))}
          aria-pressed={playing}
        >
          {playing ? <Square size={14} /> : <Guitar size={16} />}
          {t(playing ? "pause" : "msgChordCompare")}
        </button>
        <small>{t("msgChartAdvice")}</small>
        <a
          href={local ? "https://github.com/openmirlab/lv-chordia" : source}
          target="_blank"
          rel="noreferrer"
        >
          {t(local ? "msgLocalSource" : "msgSource")}
        </a>
      </div>
      {(chart.skipped.length > 0 ||
        chart.reduced.length > 0 ||
        chart.estimatedGrid) && (
        <details>
          <summary>{t("msgChartChanges")}</summary>
          {section && <p>{t("msgListenHome")}</p>}
          <p>{t("msgCheckChanges")}</p>
          {chart.estimatedGrid && <p>{t("msgGridEstimate")}</p>}
          {chart.reduced.length > 0 && (
            <p>
              {t("msgReduced")} · {chart.reduced.join(", ")}
            </p>
          )}
          {chart.skipped.length > 0 && (
            <p>
              {t("msgSkipped")} · {chart.skipped.join(", ")}
            </p>
          )}
        </details>
      )}
    </section>
  );
}
