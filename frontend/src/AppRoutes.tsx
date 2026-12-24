// Copyright 2026 Earwood
import { useCallback } from "react";
import type { AppNavigation } from "@app/hooks/useAppNavigation";
import { getTranslation as t } from "@app/i18n";
import { GuitarGuide } from "@app/views/guide/GuitarGuide";
import { HomeView } from "@app/views/home/HomeView";
import { LessonView } from "@app/views/lesson/LessonView";
import { MySong } from "@app/views/mySong/MySong";
import type { useRecording } from "@app/views/mySong/useRecording";
import type { VideoLink } from "@app/views/mySong/youtube/videoLink";
import { TuneByEar } from "@app/views/tuneByEar/TuneByEar";

interface AppRoutesProps {
  navigation: AppNavigation;
  library: ReturnType<typeof useRecording>;
  done: number[];
  onComplete: (index: number) => void;
}

export function AppRoutes({
  navigation,
  library,
  done,
  onComplete,
}: Readonly<AppRoutesProps>) {
  const {
    route,
    handleHome,
    handleLesson,
    handleSong,
    handleBack,
    handleActivity,
  } = navigation;
  const { importVideo } = library;
  const handleImport = useCallback(
    (link: VideoLink) => {
      importVideo(link);
      handleSong();
    },
    [importVideo, handleSong],
  );

  switch (route.panel) {
    case "home":
      return (
        <HomeView
          done={done}
          hasSong={Boolean(library.recording || library.video)}
          onLesson={handleLesson}
          onWorkshop={handleSong}
          onImport={handleImport}
        />
      );
    case "song":
      return <MySong library={library} />;
    case "tune":
      return <TuneByEar onBack={handleBack} />;
    case "guide":
      return (
        <>
          <button onClick={handleBack}>{t("back")}</button>
          <GuitarGuide />
        </>
      );
    case "lesson":
      return (
        <LessonView
          route={route}
          completed={done.includes(route.index) && !route.retrying}
          onHome={handleHome}
          onLesson={handleLesson}
          onActivity={handleActivity}
          onComplete={onComplete}
        />
      );
  }
}
