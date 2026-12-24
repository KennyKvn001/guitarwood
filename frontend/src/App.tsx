// Copyright 2026 Earwood
import { useCallback } from "react";
import { AppRoutes } from "@app/AppRoutes";
import { SongContext } from "@app/common/context/songContext";
import { AppHeader } from "@app/components/AppHeader";
import { AppSidebar } from "@app/components/AppSidebar";
import { useAppNavigation } from "@app/hooks/useAppNavigation";
import { useLessonProgress } from "@app/hooks/useLessonProgress";
import { useRecording } from "@app/views/mySong/useRecording";

export default function App() {
  const navigation = useAppNavigation();
  const { done, handleComplete } = useLessonProgress();
  const library = useRecording();
  const { load } = library;
  const { handleSong, menuOpen } = navigation;
  const handleOpenSong = useCallback(
    (file?: File) => {
      if (file) {
        void load(file);
      }
      handleSong();
    },
    [load, handleSong],
  );

  return (
    <SongContext.Provider value={handleOpenSong}>
      <main className={menuOpen ? "menuOpen" : ""}>
        <AppSidebar navigation={navigation} completedCount={done.length} />
        <section>
          <AppHeader navigation={navigation} />
          <div className="workspace">
            <AppRoutes
              navigation={navigation}
              library={library}
              done={done}
              onComplete={handleComplete}
            />
          </div>
        </section>
      </main>
    </SongContext.Provider>
  );
}
