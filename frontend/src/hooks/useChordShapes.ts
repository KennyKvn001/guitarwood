// Copyright 2026 Earwood
import { useCallback, useMemo, useState } from "react";
import type {
  ChordShape,
  ShapePreferences,
} from "@app/common/music/chordShapes";

const storageKey = "earwood.preferBarre";

function initialPreferences(): ShapePreferences {
  try {
    return {
      preferBarre: localStorage.getItem(storageKey) === "true",
      choices: {},
    };
  } catch {
    return { preferBarre: false, choices: {} };
  }
}

export function useChordShapes() {
  const [preferences, setPreferences] = useState(initialPreferences);
  const selectShape = useCallback((symbol: string, shape?: ChordShape) => {
    setPreferences((previous) => ({
      ...previous,
      choices: { ...previous.choices, [symbol]: shape ?? null },
    }));
  }, []);
  const preferBarre = useCallback((enabled: boolean) => {
    // A new default applies to the whole progression, including previously tried shapes.
    setPreferences({ preferBarre: enabled, choices: {} });
    try {
      localStorage.setItem(storageKey, String(enabled));
    } catch {
      // Choices still work for the current lesson without browser storage.
    }
  }, []);
  return useMemo(
    () => ({ preferences, selectShape, preferBarre }),
    [preferences, selectShape, preferBarre],
  );
}

export type ShapeControls = ReturnType<typeof useChordShapes>;
