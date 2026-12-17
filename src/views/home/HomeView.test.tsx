// Copyright 2026 GuitarWood
import React from "react";
import { cleanup, render, screen, fireEvent } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { HomeView } from "@app/views/home/HomeView";
import { getTranslation as t } from "@app/i18n";
import { getTranslation as songText } from "@app/i18n/songText";
import { lessons } from "@app/common/music/course";
afterEach(cleanup);
function openHome() {
  const onLesson = vi.fn();
  const onImport = vi.fn();
  const onWorkshop = vi.fn();
  render(
    <HomeView
      done={[0]}
      hasSong={false}
      onLesson={onLesson}
      onImport={onImport}
      onWorkshop={onWorkshop}
    />,
  );
  return { onLesson, onImport, onWorkshop };
}
it("offers the next unfinished lesson, the workshop and a direct route to each style", () => {
  const { onLesson, onWorkshop } = openHome();
  fireEvent.click(screen.getByText(lessons[1][0]));
  expect(onLesson).toHaveBeenLastCalledWith(1);
  fireEvent.click(screen.getByText(t("msgOpenWorkshop")));
  expect(onWorkshop).toHaveBeenCalledOnce();
  for (const label of Object.values(t("msgStylesFocus"))) {
    fireEvent.click(screen.getByText(label));
  }
  expect(onLesson.mock.calls.map(([lesson]) => lesson)).toEqual([
    1, 7, 8, 9, 12, 13, 14,
  ]);
});
it("imports the canonical video and start time immediately on paste and respects the by-ear switch", () => {
  const { onImport } = openHome();
  const field = screen.getByRole("textbox", { name: songText("videoInput") });
  const clipboardData = {
    getData: () => "https://youtu.be/abcde123456?t=29&si=ignore",
  };
  fireEvent.paste(field, { clipboardData });
  expect(onImport).toHaveBeenCalledExactlyOnceWith({
    id: "abcde123456",
    start: 29,
    autoAnalyze: true,
  });
  fireEvent.click(
    screen.getByRole("checkbox", { name: songText("msgAutoChords") }),
  );
  fireEvent.paste(field, { clipboardData });
  expect(onImport).toHaveBeenLastCalledWith({
    id: "abcde123456",
    start: 29,
    autoAnalyze: false,
  });
});
