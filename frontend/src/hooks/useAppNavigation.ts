// Copyright 2026 Earwood
import { useCallback, useEffect, useState } from "react";
import { stop } from "@app/common/audio/audio";
import {
  type Activity,
  type AppRoute,
  lessonRoute,
  lessonRoutes,
  panelHashes,
  routeFromHash,
} from "@app/common/navigation/routes";

export function useAppNavigation() {
  const [route, setRoute] = useState(() => routeFromHash(location.hash));
  const [menuOpen, setMenuOpen] = useState(false);
  const handleOpenMenu = useCallback(() => setMenuOpen(true), []);
  const handleCloseMenu = useCallback(() => setMenuOpen(false), []);

  const showRoute = useCallback((next: AppRoute) => {
    setRoute(next);
    setMenuOpen(false);
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    function handleHashChange() {
      showRoute(routeFromHash(location.hash));
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        handleCloseMenu();
      }
    }
    window.addEventListener("hashchange", handleHashChange);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [showRoute, handleCloseMenu]);

  const navigate = useCallback(
    (next: AppRoute) => {
      const hash =
        next.panel === "lesson"
          ? "#" + lessonRoutes[next.index]
          : panelHashes[next.panel];
      if (location.hash !== hash) {
        history.pushState({ guitarWood: true }, "", hash);
      }
      showRoute(next);
    },
    [showRoute],
  );

  const handleLesson = useCallback(
    (index: number, activity?: Activity) =>
      navigate(lessonRoute(index, activity)),
    [navigate],
  );
  const handleHome = useCallback(() => {
    navigate({ panel: "home" });
    stop();
  }, [navigate]);
  const handleSong = useCallback(() => navigate({ panel: "song" }), [navigate]);
  const handleTune = useCallback(() => navigate({ panel: "tune" }), [navigate]);
  const handleBack = useCallback(() => {
    if (history.state?.guitarWood) {
      history.back();
    } else {
      handleHome();
    }
  }, [handleHome]);
  const handleGuide = useCallback(() => {
    if (route.panel === "guide") {
      handleBack();
    } else {
      navigate({ panel: "guide" });
    }
  }, [route.panel, handleBack, navigate]);

  const handleActivity = useCallback(
    (activity: Activity, retrying?: boolean) => {
      setRoute((current) =>
        current.panel === "lesson"
          ? { ...current, activity, retrying: retrying ?? current.retrying }
          : current,
      );
      window.scrollTo(0, 0);
    },
    [],
  );

  return {
    route,
    menuOpen,
    handleOpenMenu,
    handleCloseMenu,
    handleHome,
    handleSong,
    handleTune,
    handleBack,
    handleGuide,
    handleLesson,
    handleActivity,
  };
}

export type AppNavigation = ReturnType<typeof useAppNavigation>;
