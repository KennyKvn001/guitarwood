// Copyright 2026 GuitarWood
import React, { useId, useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import {
  parseVideoLink,
  type VideoLink,
} from "@app/views/mySong/youtube/videoLink";
import { getTranslation as t } from "@app/i18n/songText";
interface VideoImportProps {
  onImport: (link: VideoLink) => void;
}
export function VideoImport({ onImport }: Readonly<VideoImportProps>) {
  const [invalid, setInvalid] = useState(false);
  const [automatic, setAutomatic] = useState(true);
  const help = useId();
  const error = useId();
  function openSong(text: string) {
    const link = parseVideoLink(text);
    setInvalid(!link);
    if (link) {
      onImport({ ...link, autoAnalyze: automatic });
    }
  }
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    openSong(String(new FormData(event.currentTarget).get("video") ?? ""));
  }
  function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
    const value = event.clipboardData.getData("text/plain").trim();
    if (!value) {
      return;
    }
    if (parseVideoLink(value)) {
      event.preventDefault();
      openSong(value);
    } else {
      setInvalid(false);
    }
  }
  return (
    <form className="videoImport" onSubmit={handleSubmit}>
      <div className="videoEntry">
        <span aria-hidden="true">
          <Play size={12} fill="currentColor" />
        </span>
        <input
          type="text"
          name="video"
          aria-label={t("videoInput")}
          placeholder={t("videoHint")}
          autoComplete="off"
          spellCheck="false"
          aria-invalid={invalid}
          aria-describedby={invalid ? error : help}
          onChange={() => setInvalid(false)}
          onPaste={handlePaste}
        />
        <button type="submit" className="chooseTrack">
          {t(automatic ? "importVideo" : "msgOpenVideo")}
          <ArrowRight size={16} />
        </button>
      </div>
      {invalid && (
        <small role="alert" id={error}>
          {t("videoInvalid")}
        </small>
      )}
      <label className="autoChordOption" id={help}>
        <input
          type="checkbox"
          checked={automatic}
          aria-label={t("msgAutoChords")}
          onChange={(event) => setAutomatic(event.target.checked)}
        />
        {t(automatic ? "msgAutoNotice" : "msgManualNotice")}
      </label>
    </form>
  );
}
