import type { MakerKind } from "@/content/makers";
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
  /** The hall's entrance screen: where the visitor is, its story, how to visit. */
  entrance: {
    /** "Salle {n} sur {total}". */
    rank: string;
    /** Each hall's story in two sentences: what is real, then the memories of 2046. */
    story: Record<PieceHall, string>;
    /** "{n}" of the hall's "{total}" memories of the future restored. */
    memories: string;
    start: string;
    howLabel: string;
    /** Scroll; the two walls; the Time Lens. */
    how: readonly [string, string, string];
    /** The third step when the lens is not shown (reduced motion, weak device). */
    howNoLens: string;
    /** The third step in a hall whose lens shows the people behind the pieces (content/makers.ts). */
    howLensMakers: string;
    keyboard: string;
    simple: string;
    /** Link to the hall's written exhibitions (AI and medicine). */
    texts: string;
  };
  /** At the far end of the hall, in 2046. */
  exit: {
    eyebrow: string;
    title: string;
    /** "{n}" of "{total}" memories still faded in this hall. */
    left: string;
    done: string;
    /** "{hall}": the next hall's name. */
    next: string;
    future: string;
  };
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
    /** Under the picture when it is AI-generated (piece-photos.ts). */
    aiImage: string;
  };
  /** Who is behind a piece (content/makers.ts): at its stop in the hall, in its card, in /simple. */
  makers: {
    /** The block's heading. */
    label: string;
    /** The kinds of people the subject names (SUJET.md B4). */
    kinds: Record<MakerKind, string>;
    /** A portrait's alternative text: "{name}". */
    portrait: string;
    /** Under a photograph: "{author}" (the licence and Wikimedia Commons follow, as links). */
    photo: string;
    /** Memories of the future: why there is no face. */
    imagined: string;
  };
  /** The Time Lens (reference/DESIGN.md §6). */
  lens: {
    label: string;
    /** How to use it (also its accessible description). */
    hint: string;
    /** What it shows over an archive piece: "{title}", "{text}". */
    seen: string;
    /** How to use it, in a hall where it shows the people behind the pieces. */
    hintMakers: string;
    /** What it shows over a piece whose people are known: "{title}", "{names}", "{how}". */
    seenMakers: string;
  };
};
