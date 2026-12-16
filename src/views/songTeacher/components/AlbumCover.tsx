// Copyright 2026 Earwood
import React from "react";
import { Piece } from "@app/common/music/repertoire";

interface AlbumCoverProps {
  piece: Piece;
}
export function AlbumCover({ piece }: Readonly<AlbumCoverProps>) {
  const landscape = [
    Piece.Romance,
    Piece.Recuerdos,
    Piece.Asturias,
    Piece.RisingSun,
  ].includes(piece);
  return (
    <svg
      aria-hidden="true"
      className={"sleeve cover" + piece}
      viewBox="0 0 100 100"
    >
      <path className="sky" d="M0 0H100V100H0Z" />
      {landscape ? (
        <>
          <circle className="sun" cx="68" cy="30" r="19" />
          <path className="hill" d="M0 56Q37 24 100 67V100H0Z" />
          <path className="shadow" d="M0 87Q28 41 100 39V100H0Z" />
          <path
            className="building"
            d="M0 100V45L37 15L74 45V100H61V68A24 24 0 0 0 13 68V100Z"
            fillRule="evenodd"
          />
          <path className="sun" d="M0 42 37 12 77 44H71L37 18 0 48Z" />
          <path
            className="shadow"
            d="M12 100V69a25 25 0 0 1 40-21Q25 47 25 74V100M33 39V29Q37 23 41 29V39Z"
          />
          <path
            className="sky"
            d="M76 100V60Q80 52 84 60V100ZM90 100V60Q94 52 98 60V100Z"
          />
          <path className="sun" d="M4 95H64V98H4Z" />
        </>
      ) : (
        <g transform="rotate(-28 50 50)">
          <circle cx="55" cy="68" r="45" className="hill" />
          <circle cx="41" cy="87" r="43" className="shadow" />
          <circle cx="53" cy="64" r="25" className="sun" />
          <circle cx="53" cy="64" r="18" className="sky" />
          <path className="shadow" d="M39 -15H67V45H39Z" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path
              key={i}
              d={"M" + (43 + 4 * i) + " -10V102"}
              stroke="white"
              strokeWidth="1.2"
            />
          ))}
          <circle cx="20" cy="17" r="12" className="sun" />
        </g>
      )}
    </svg>
  );
}
