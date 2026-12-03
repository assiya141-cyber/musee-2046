import type { PieceHall } from "@/content/pieces";

/**
 * Texts of the halls (/[lang]/salle/[id]), also used by the guided tour
 * (/[lang]/visite) and the accessible version (/[lang]/simple). Each
 * language file is checked against this type with `satisfies`.
 *
 * Placeholders in braces ({hall}, {year}…) are replaced in the code.
 */
export type SalleText = {
  meta: {
    /** "{hall}": the hall's name. */
    title: string;
    description: string;
  };
  /** The field of each hall, in a piece's overline: "2012 · Médecine · Berkeley". */
  fields: Record<PieceHall, string>;
  /** On every piece: real (archive) or imagined (memory of the future). */
  tags: { archive: string; futur: string };
  /** Text alternative of the 3D corridor. */
  sceneLabel: string;
  /** Under the hall's name. */
  intro: string;
  /** Accessible name of the list of the six pieces. */
  piecesLabel: string;
  /** Accessible name of a piece's button: "{year}", "{title}", "{tag}". */
  pieceAction: string;
  /** Announced when the year changes: "{hall}, {year}". */
  live: string;
  back: string;
  otherHalls: string;
  card: {
    why: string;
    listen: string;
    stop: string;
    see2046: string;
    seeToday: string;
    close: string;
    source: string;
    /** Overline of the 2046 version of an archive piece. */
    future: string;
    /** Announced when a memory is restored: "{title}", "{n}", "{total}". */
    restored: string;
    /** Alternative text of the card's picture: "{title}", "{year}". */
    image: string;
  };
  /** The Time Lens (reference/DESIGN.md §6). */
  lens: {
    label: string;
    /** How to use it (also its accessible description). */
    hint: string;
    /** What it shows over an archive piece: "{title}", "{text}". */
    seen: string;
  };
};
