// Copyright 2026 GuitarWood
import React, { useMemo } from "react";
import {
  ArrowUpRight,
  AudioLines,
  ChevronRight,
  Headphones,
  Music2,
} from "lucide-react";
import { getTranslation as t } from "@app/i18n";
import { getTranslation as styleText } from "@app/i18n/styleText";
import { getTranslation as songText } from "@app/i18n/songText";
import { courseStyles, lessonOrder } from "@app/views/styles/stylePatterns";
import { StyleCover } from "@app/views/styles/components/StyleCover";
import { VideoImport } from "@app/views/mySong/youtube/VideoImport";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";
import { lessons } from "@app/common/music/course";

interface HomeViewProps {
  done: number[];
  hasSong: boolean;
  onLesson: (index: number) => void;
  onWorkshop: () => void;
  onImport: (link: VideoLink) => void;
}

const styles = lessonOrder.flatMap((index) => {
  const genre = courseStyles[index];
  return genre ? [{ index, genre }] : [];
});

export function HomeView({
  done,
  hasSong,
  onLesson,
  onWorkshop,
  onImport,
}: Readonly<HomeViewProps>) {
  const next = useMemo(
    () => lessonOrder.find((index) => !done.includes(index)) ?? lessonOrder[0],
    [done],
  );
  const genre = courseStyles[next];
  const title = genre ? styleText("lessons")[genre].name : lessons[next][0];
  const goal = genre ? t("msgStylesFocus")[genre] : lessons[next][1];
  const courseLabel =
    done.length === 0
      ? "msgStartLesson"
      : done.length === lessonOrder.length
        ? "msgReview"
        : "msgResume";
  return (
    <div className="homeView">
      <div className="songCover homeCover">
        <div className="coverCopy">
          <label>
            <AudioLines size={18} />
            {songText("workshop")}
          </label>
          <h1>
            {t("msgWelcome")} <em>{t("msgHear")}</em>
          </h1>
          <p>{t("msgFindSong")}</p>
          <VideoImport onImport={onImport} />
        </div>
      </div>
      <div
        className="homeRoutes"
        role="group"
        aria-label={t("msgPracticePaths")}
      >
        <button onClick={() => onLesson(next)}>
          <span className="routeLabel">
            <Headphones size={17} />
            {t(courseLabel)} ·{" "}
            {String(lessonOrder.indexOf(next) + 1).padStart(2, "0")} /{" "}
            {lessonOrder.length}
          </span>
          <strong>{title}</strong>
          <small>{goal}</small>
          <progress
            aria-label={t("progress")}
            value={done.length}
            max={lessonOrder.length}
          />
          <ArrowUpRight size={20} />
        </button>
        <button onClick={onWorkshop}>
          <span className="routeLabel">
            <Music2 size={17} />
            {songText("title")}
          </span>
          <strong>
            {hasSong ? songText("backToSong") : t("msgOpenWorkshop")}
          </strong>
          <small>{t("msgWorkshopNote")}</small>
          <ArrowUpRight size={20} />
        </button>
      </div>
      <div className="homeStyles">
        <h2>{t("msgStyles")}</h2>
        <div className="styleChoices">
          {styles.map(({ index, genre }) => (
            <button key={genre} onClick={() => onLesson(index)}>
              <StyleCover genre={genre} />
              <span>
                <b>{styleText("lessons")[genre].name}</b>
                <small>{t("msgStylesFocus")[genre]}</small>
              </span>
              <ChevronRight size={16} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
