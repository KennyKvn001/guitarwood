// Copyright 2026 Earwood
import React from "react";
import type { Genre } from "@app/i18n/styleText";

const colors: Record<Genre, string[]> = {
  blues: ["#1b3547", "#618a91", "#e38a4a", "#ffc676"],
  jazz: ["#33203b", "#b64231", "#e77436", "#ffce76"],
  "neo-soul": ["#492432", "#b35c54", "#df8a5b", "#ffce85"],
  funk: ["#3f2520", "#c36127", "#f0b737", "#fff0ba"],
  bossa: ["#103c41", "#427d74", "#e69a4f", "#ffda91"],
  reggae: ["#1e4434", "#627b3d", "#c95631", "#ffca5f"],
};
interface StyleCoverProps {
  genre: Genre;
}
export function StyleCover({ genre }: Readonly<StyleCoverProps>) {
  const [dark, mid, light, sun] = colors[genre];
  return (
    <div className="styleCover" aria-hidden="true">
      <svg viewBox="0 0 100 100">
        <path fill={dark} d="M0 0H100V100H0Z" />
        <circle cx="53" cy="45" r="35" fill={light} />
        <circle cx="53" cy="45" r="24" fill={sun} />
        {genre === "jazz" ? (
          <g fill={mid}>
            <path d="M0 42H12V35H17V24H19V35H24V68H30V57H46V79H58V43H72V59H81V23H95V47H100V100H0Z" />
            <path
              fill={dark}
              d="M0 63H24V84H31V72H55V87H71V53H81V66H100V100H0Z"
            />
            {Array.from({ length: 5 }, (_, i) => (
              <path
                key={i}
                d={
                  "M12 " + (43 + i * 5) + "h5m48 " + (8 + i * 2) + "h3m18 -12h4"
                }
                stroke={sun}
                strokeWidth="2"
              />
            ))}
          </g>
        ) : genre === "funk" || genre === "neo-soul" ? (
          <g
            transform={
              genre === "funk" ? "rotate(-34 50 50)" : "rotate(24 50 50)"
            }
          >
            <path
              d="M-15 125V70Q-15 42 27 42H129"
              fill="none"
              stroke={dark}
              strokeWidth="46"
            />
            {[mid, light, sun, light, mid].map((color, i) => (
              <path
                key={i}
                d={
                  "M" +
                  (i * 7 - 13) +
                  " 125V78Q" +
                  (i * 7 - 13) +
                  " " +
                  (30 + i * 7) +
                  " 37 " +
                  (30 + i * 7) +
                  "H124"
                }
                strokeWidth="5"
                stroke={color}
                fill="none"
              />
            ))}
            <circle cx="58" cy="74" r="14" fill={dark} />
            <circle cx="58" cy="74" r="8" fill={mid} />
          </g>
        ) : (
          <g>
            <path d="M0 42Q22 35 51 60Q70 39 100 46V100H0Z" fill={mid} />
            <path d="M0 72Q27 45 61 69L100 55V100H0Z" fill={dark} />
            {genre === "blues" ? (
              <>
                <path
                  fill={dark}
                  d="M17 69V48L28 40L35 46V70ZM24 42V26H26V42ZM59 75V55H77V72Z"
                />
                <path
                  d="M73 105Q20 91 60 79Q75 74 51 72Q61 76 45 79Q2 90 15 105"
                  fill={sun}
                />
              </>
            ) : (
              <>
                <path
                  d="M-2 78Q25 67 52 78T103 77M0 86Q24 77 52 86T103 85"
                  stroke={sun}
                  strokeWidth="2.2"
                  fill="none"
                />
                <path
                  d="M18 75Q34 49 28 27Q32 56 10 79M28 30Q1 17 0 40Q13 27 28 30Q47 7 63 34Q45 25 28 30Q41 30 41 53Q35 38 28 30Q24 6 4 14Q18 15 28 30"
                  fill={dark}
                />
              </>
            )}
          </g>
        )}
        <path d="M5 5H95V95H5Z" stroke={sun} fill="none" opacity=".44" />
      </svg>
    </div>
  );
}
