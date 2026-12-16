// Copyright 2026 Earwood
import React, { useState } from "react";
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
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const link = parseVideoLink(
      String(new FormData(event.currentTarget).get("video") ?? ""),
    );
    if (!link) {
      setInvalid(true);
      return;
    }
    onImport(link);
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
          aria-describedby={invalid ? "videoError" : undefined}
          onChange={() => setInvalid(false)}
        />
        <button type="submit" className="chooseTrack">
          {t("importVideo")}
          <ArrowRight size={16} />
        </button>
      </div>
      {invalid && (
        <small role="alert" id="videoError">
          {t("videoInvalid")}
        </small>
      )}
    </form>
  );
}
