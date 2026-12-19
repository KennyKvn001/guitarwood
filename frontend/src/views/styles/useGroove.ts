// Copyright 2026 Earwood
import { useCallback, useState } from "react";
import type { Genre } from "@app/i18n/styleText";
import { patterns, type Stroke } from "@app/views/styles/stylePatterns";
const storagePrefix = "earwood.groove.";
interface Groove {
  form: string[];
  bars: Stroke[][];
}
function loadGroove(genre: Genre): Groove {
  const pattern = patterns[genre];
  try {
    const data = JSON.parse(
      localStorage.getItem(storagePrefix + genre) ?? "null",
    ) as Partial<Groove> | null;
    const form = data?.form;
    const bars = data?.bars;
    if (
      Array.isArray(form) &&
      form.length === pattern.form.length &&
      form.every((symbol) => Object.hasOwn(pattern.chords, symbol)) &&
      Array.isArray(bars) &&
      bars.length === form.length &&
      bars.every(
        (bar) =>
          Array.isArray(bar) &&
          bar.length === pattern.groove.length &&
          bar.every((item: Stroke) => pattern.options.includes(item)),
      )
    ) {
      return { form, bars };
    }
  } catch {
    /* The exercises still work with storage disabled. */
  }
  return { form: pattern.form, bars: pattern.form.map(() => pattern.groove) };
}
export function useGroove(genre: Genre) {
  const [groove, setGroove] = useState(() => loadGroove(genre));
  const [temporary, setTemporary] = useState(false);
  const updateBar = useCallback(
    (bar: number, rhythm: Stroke[], chord = groove.form[bar]) => {
      const next = {
        form: groove.form.map((symbol, index) =>
          index === bar ? chord : symbol,
        ),
        bars: groove.bars.map((original, index) =>
          index === bar ? rhythm : original,
        ),
      };
      setGroove(next);
      try {
        localStorage.setItem(storagePrefix + genre, JSON.stringify(next));
      } catch {
        setTemporary(true);
      }
    },
    [groove, genre],
  );
  return { ...groove, temporary, updateBar };
}
