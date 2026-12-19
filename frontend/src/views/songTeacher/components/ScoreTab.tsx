// Copyright 2026 Earwood
import React, { useEffect, useRef } from "react";
import { arrangeBar, countAt } from "@app/common/music/arrangements";
import type { Piece } from "@app/common/music/repertoire";
import { getTranslation as t } from "@app/i18n";

const strings = ["e", "B", "G", "D", "A", "E"];
interface ScoreTabProps {
  piece: Piece;
  labels?: string[];
  row: ReturnType<typeof arrangeBar>;
  column: number;
  hidden: boolean;
  onPreview: (column: number) => void;
}
export function ScoreTab({
  piece,
  labels,
  row,
  column,
  hidden,
  onPreview,
}: Readonly<ScoreTabProps>) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const parent = container.current;
    const selected = parent?.querySelector<HTMLButtonElement>(
      '[aria-pressed="true"]',
    );
    if (!parent || !selected) {
      return;
    }
    const left = selected.offsetLeft;
    if (
      left + selected.offsetWidth > parent.scrollLeft + parent.clientWidth ||
      left < parent.scrollLeft + 28
    ) {
      parent.scrollLeft = Math.max(0, left - 0.3 * parent.clientWidth);
    }
  }, [column, row]);
  return (
    <div className="tabSheet" ref={container}>
      <div className="tabKey">
        <small>{t("rhythm")}</small>
        {strings.map((string) => (
          <b key={string}>{string}</b>
        ))}
      </div>
      {row.map((item, i) => (
        <button
          className="beatButton"
          aria-label={t("play") + " " + (i + 1)}
          aria-pressed={column === i}
          key={i}
          onClick={() => onPreview(i)}
        >
          <small>{labels?.[i] ?? countAt(piece, i)}</small>
          {strings.map((name, n) => {
            const place = item.places.find(
              (value) => Number(value[0]) === n + 1,
            );
            return (
              <span key={name}>
                {!hidden && place && <b>{place.slice(1)}</b>}
              </span>
            );
          })}
        </button>
      ))}
    </div>
  );
}
