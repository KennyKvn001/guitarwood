// Copyright 2026 Earwood
import { Fragment } from "react";
import { ChevronRight, Ear, FileMusic, Guitar, House, X } from "lucide-react";
import {
  chapters,
  chapterOf,
  lessonName,
  lessonNumber,
} from "@app/common/navigation/lessons";
import type { AppNavigation } from "@app/hooks/useAppNavigation";
import { getTranslation as t } from "@app/i18n";
import { getTranslation as songText } from "@app/i18n/songText";
import { lessonOrder } from "@app/views/styles/stylePatterns";

interface AppSidebarProps {
  navigation: AppNavigation;
  completedCount: number;
}

export function AppSidebar({
  navigation,
  completedCount,
}: Readonly<AppSidebarProps>) {
  const {
    route,
    menuOpen,
    handleHome,
    handleCloseMenu,
    handleSong,
    handleTune,
    handleLesson,
  } = navigation;
  const { panel } = route;
  const selected = route.panel === "lesson" ? route.index : undefined;

  return (
    <>
      {menuOpen && (
        <button
          aria-label={t("back")}
          className="scrim"
          onClick={handleCloseMenu}
        />
      )}
      <aside>
        <div className="brand">
          <Guitar size={26} />
          <button className="brandLink" onClick={handleHome}>
            <strong>{t("brand")}</strong>
          </button>
          <button
            aria-label={t("back")}
            className="closeMenu"
            onClick={handleCloseMenu}
          >
            <X size={19} />
          </button>
        </div>
        <button
          className="tuneLink sideHome"
          aria-pressed={panel === "home"}
          onClick={handleHome}
        >
          <House size={18} />
          {t("msgHome")}
          <ChevronRight size={15} />
        </button>
        <button
          className="songLink"
          aria-pressed={panel === "song"}
          onClick={handleSong}
        >
          <FileMusic size={18} />
          {songText("title")}
          <ChevronRight size={15} />
        </button>
        <button
          className="tuneLink"
          aria-pressed={panel === "tune"}
          onClick={handleTune}
        >
          <Ear size={18} />
          {t("tune")}
          <ChevronRight size={15} />
        </button>
        <nav aria-label={t("menu")}>
          {lessonOrder.map((index) => (
            <Fragment key={index}>
              {chapters.includes(index) && (
                <label>{t("chapters")[chapterOf(index)]}</label>
              )}
              <button
                className={selected === index ? "selected" : ""}
                aria-current={selected === index ? "page" : undefined}
                onClick={() => handleLesson(index)}
              >
                <i>{lessonNumber(index)}</i> {lessonName(index)}
              </button>
            </Fragment>
          ))}
        </nav>
        <div className="progress">
          <div className="between">
            {t("progress")}{" "}
            <b>
              {completedCount} / {lessonOrder.length}
            </b>
          </div>
          <progress value={completedCount} max={lessonOrder.length} />
        </div>
      </aside>
    </>
  );
}
