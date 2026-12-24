// Copyright 2026 Earwood
import {
  BookOpen,
  ChevronRight,
  Ear,
  FileMusic,
  House,
  Menu,
} from "lucide-react";
import { chapterOf, lessonName } from "@app/common/navigation/lessons";
import { isStyleExtra, type AppRoute } from "@app/common/navigation/routes";
import type { AppNavigation } from "@app/hooks/useAppNavigation";
import { getTranslation as t } from "@app/i18n";
import { getTranslation as songText } from "@app/i18n/songText";
import { getTranslation as styleText } from "@app/i18n/styleText";
import { courseStyles } from "@app/views/styles/stylePatterns";

interface AppHeaderProps {
  navigation: AppNavigation;
}

function breadcrumb(route: AppRoute) {
  switch (route.panel) {
    case "home":
      return <b className="homeCrumb">{t("msgHome")}</b>;
    case "song":
      return songText("title");
    case "tune":
      return t("tune");
    case "guide":
      return t("tools");
    case "lesson":
      return (
        <>
          <span>
            {t("chapters")[chapterOf(route.index)]} <ChevronRight size={14} />
          </span>
          {lessonName(route.index)}
        </>
      );
  }
}

export function AppHeader({ navigation }: Readonly<AppHeaderProps>) {
  const {
    route,
    menuOpen,
    handleOpenMenu,
    handleHome,
    handleSong,
    handleTune,
    handleGuide,
    handleActivity,
  } = navigation;
  const { panel } = route;
  const genre = route.panel === "lesson" && courseStyles[route.index];

  return (
    <div className="topline">
      <button
        className="openMenu"
        onClick={handleOpenMenu}
        aria-expanded={menuOpen}
        aria-label={t("menu")}
      >
        <Menu size={20} />
      </button>
      <div className="breadcrumb">
        <button
          className="homeShortcut"
          onClick={handleHome}
          aria-label={t("msgHome")}
          title={t("msgHome")}
        >
          <House size={17} />
          <strong className="midBrand">{t("brand")}</strong>
        </button>
        {breadcrumb(route)}
      </div>
      {route.panel === "lesson" && (
        <div className="switcher">
          <button
            aria-pressed={
              route.activity === "lesson" || route.activity === "challenge"
            }
            onClick={() => handleActivity("lesson")}
          >
            {genre
              ? styleText(isStyleExtra(route.activity) ? "back" : "learn")
              : t("lesson")}
          </button>
          <button
            className="practiceTab"
            aria-pressed={route.activity === "practice"}
            onClick={() => handleActivity("practice")}
          >
            {genre ? styleText("practice") : t("practice")}
          </button>
        </div>
      )}
      {panel !== "song" && (
        <button
          className="mobileTune compactUpload"
          aria-label={songText("title")}
          onClick={handleSong}
        >
          <FileMusic size={18} />
          <span>{songText("title")}</span>
        </button>
      )}
      <button
        className="mobileTune"
        aria-label={t("tune")}
        onClick={handleTune}
      >
        <Ear size={18} />
        <span>{t("tune")}</span>
      </button>
      <button
        className="guideLink"
        title={t("tools")}
        aria-label={t("tools")}
        aria-pressed={panel === "guide"}
        onClick={handleGuide}
      >
        <BookOpen size={18} />
        <span>{t("tools")}</span>
      </button>
    </div>
  );
}
