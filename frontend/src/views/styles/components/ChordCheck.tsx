// Copyright 2026 Earwood
import React, { useCallback, useMemo, useState } from "react";
import { Volume2 } from "lucide-react";
import { Listener } from "@app/components/Listener";
import { pitch, placeLabel } from "@app/common/music/arrangements";
import { getTranslation as t } from "@app/i18n/styleText";
interface ChordCheckProps {
  places: string[];
  playing: boolean;
  onPick: (place: string) => void;
}
export function ChordCheck({
  places,
  playing,
  onPick,
}: Readonly<ChordCheckProps>) {
  const sounds = useMemo(() => places.map((place) => [pitch(place)]), [places]);
  const [matched, setMatched] = useState(false);
  const [role, setRole] = useState(0);
  const handleMatch = useCallback(() => setMatched(true), []);
  return (
    <div className="chordCheck">
      <h3>{t("chordRole")}</h3>
      <div className="gripNotes">
        {places.map((place) => {
          const degree = (pitch(place) - pitch(places[0])) % 12;
          return (
            <button
              key={place}
              aria-pressed={degree === role}
              onClick={() => {
                setRole(degree);
                onPick(place);
              }}
            >
              <Volume2 size={13} />
              <div>
                <b>{t("noteRoles")[degree]}</b>
                <small>{placeLabel(place)}</small>
              </div>
            </button>
          );
        })}
      </div>
      <p className="degreeHelp">{t("noteTips")[role]}</p>
      <h3>{t("chordCheck")}</h3>
      <p>{t("check")}</p>
      <Listener
        solo
        sounds={sounds}
        playing={playing}
        finished={matched}
        onMatch={handleMatch}
      />
      {matched && (
        <div className="between">
          <b>{t("matched")}</b>
          <button onClick={() => setMatched(false)}>{t("retry")}</button>
        </div>
      )}
    </div>
  );
}
