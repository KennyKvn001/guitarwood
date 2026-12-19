// Copyright 2026 Earwood
import React, { useState, useRef, useEffect } from "react";
import { AudioLines, Download } from "lucide-react";
import { getTranslation as t } from "@app/i18n/songText";
import { hasMusic, suggestBar, combineBar } from "@app/views/mySong/barGuide";
import type { Phrase } from "@app/views/mySong/songDraft";
import type { Recording } from "@app/views/mySong/useRecording";
interface SongDraftActionsProps {
  bars: Phrase[];
  recording: Recording;
  temporary: boolean;
  onSave: (bars: Phrase[]) => void;
  onDownload: () => void;
}
export function SongDraftActions({
  bars,
  recording,
  temporary,
  onSave,
  onDownload,
}: Readonly<SongDraftActionsProps>) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef(0);
  const video = !recording.study.samples.length;
  const count = bars.filter(hasMusic).length;
  useEffect(() => {
    setStatus("");
    setBusy(false);
    return () => window.clearTimeout(timer.current);
  }, [bars]);
  function cancel() {
    window.clearTimeout(timer.current);
    setStatus("");
    setBusy(false);
  }
  function handleDraft() {
    if (!window.confirm(t("draftConfirm"))) {
      return;
    }
    const draft: Phrase[] = [];
    setBusy(true);
    // Yield between bars so the file controls stay usable for long recordings.
    function next() {
      try {
        const bar = bars[draft.length];
        const complete = bar.changes.some(Boolean) && bar.melody.some(Boolean);
        draft.push(
          complete
            ? bar
            : combineBar(
                bar,
                suggestBar(recording.study, bar, recording.isDemo).suggestion,
              ),
        );
        if (draft.length === bars.length) {
          setBusy(false);
          onSave(draft);
          return;
        }
        setStatus(
          t("drafting") + " " + (draft.length + 1) + " / " + bars.length,
        );
        timer.current = window.setTimeout(next, 0);
      } catch {
        setBusy(false);
        setStatus(t("draftFailed"));
      }
    }
    next();
  }
  return (
    <div className="projectFooter">
      <div>
        <b>
          {t("projectBars")} · {count} / {bars.length}
        </b>
        <small>
          {temporary ? t("temporary") : t(video ? "videoRemember" : "remember")}
        </small>
        {status && <small role="status">{status}</small>}
      </div>
      {!video && (
        <button onClick={busy ? cancel : handleDraft} title={t("draftHelp")}>
          <AudioLines size={16} />
          {t(busy ? "cancel" : "makeDraft")}
        </button>
      )}
      <button
        disabled={count === 0 || busy}
        onClick={onDownload}
        title={t("tabHelp")}
      >
        <Download size={15} />
        {t("download")}
      </button>
    </div>
  );
}
