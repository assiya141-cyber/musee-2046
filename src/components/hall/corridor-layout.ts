import type { MakerKind, Portrait } from "@/content/makers";
import { FIRST_YEAR, LAST_YEAR, type PieceHall } from "@/content/pieces";

/**
 * The plan of a hall (/[lang]/salle/[id], reference/DESIGN.md §4.3): a
 * long gallery corridor, walked along -z. The six pieces stand in year
 * order, one "station" each: the three archive pieces (2006–2026) on the
 * left wall, then the three memories of the future (2027–2046) on the
 * right wall. In every language: years run left to right on the timeline,
 * and the past stays on the left here too.
 *
 * The visit is a track `s` from 0 (the entrance, 2006) to 1 (the far end,
 * 2046) with one stop per piece, evenly spaced: scrolling moves along it
 * at an even pace, and the year shown is read from it (and back, when the
 * timeline moves).
 */

/** A piece as the hall's client components get it: one language only. */
export type HallPiece = {
  id: string;
  hall: PieceHall;
  year: number;
  kind: "archive" | "futur";
  title: string;
  place: string;
  text: string;
  why: string;
  /** Archive pieces: what it became in 2046 (the Time Lens). */
  future2046?: string;
  source?: { label: string; url: string };
  /** The hall's centrepiece: also a 3D object under a glass dome. */
  hero: boolean;
  /** Who is behind it (content/makers.ts), when known. */
  makers?: HallMakers;
};

/** content/makers.ts in one language. */
export type HallMakers = {
  kind: MakerKind;
  how: string;
  people: { name: string; role: string; portrait: Portrait }[];
};

/** One centrepiece per hall (reference/DESIGN.md §7.1). */
export const HERO: Record<PieceHall, string> = {
  ai: "alphafold",
  space: "trou-noir-m87",
  medicine: "crispr",
  environment: "perovskite",
  future: "raspberry-pi",
  humanity: "manuscrits-tombouctou",
};

export const CORRIDOR = {
  /** Half the corridor's width: the walls are at x = ±HALF. */
  HALF: 3.6,
  HEIGHT: 5.4,
  /** The entrance wall, and the end wall. */
  START_Z: 5,
  END_Z: -52,
  /** The first station, and the distance between two. */
  FIRST_Z: -6,
  SPACING: 7,
  EYE: 1.6,
  /** A vitrine: picture size and the height of its centre. */
  PICTURE_W: 2.3,
  PICTURE_H: 1.72,
  PICTURE_Y: 2.15,
  /** How far in front of a piece the visitor stops. */
  STAND_OFF: 4.6,
} as const;

export type Station = {
  piece: HallPiece;
  index: number;
  /** -1: left wall (archive), 1: right wall (futur). */
  side: -1 | 1;
  z: number;
  /** Where on the track the visitor stops in front of it. */
  s: number;
};

export function stationsOf(pieces: HallPiece[]): Station[] {
  const sorted = [...pieces].sort((a, b) => a.year - b.year || (a.kind === "archive" ? -1 : 1));
  const count = sorted.length;
  return sorted.map((piece, index) => ({
    piece,
    index,
    side: piece.kind === "archive" ? -1 : 1,
    z: CORRIDOR.FIRST_Z - index * CORRIDOR.SPACING,
    s: (index + 1) / (count + 1),
  }));
}

/* ── The track ────────────────────────────────────────────────────────── */

type Key = { s: number; year: number; z: number; yaw: number };

/** Turned towards a piece on the wall, from where the visitor stops. */
const LOOK = Math.atan2(CORRIDOR.HALF, CORRIDOR.STAND_OFF) * 0.78;

/** The track's key points: the entrance, one stop per piece, the far end. */
export function trackKeys(stations: Station[]): Key[] {
  const keys: Key[] = [{ s: 0, year: FIRST_YEAR, z: CORRIDOR.START_Z - 2.5, yaw: 0 }];
  for (const st of stations) {
    // yaw > 0 turns left (three.js): towards the left wall for the archive.
    keys.push({ s: st.s, year: st.piece.year, z: st.z + CORRIDOR.STAND_OFF, yaw: -st.side * LOOK });
  }
  keys.push({ s: 1, year: LAST_YEAR, z: CORRIDOR.END_Z + 9, yaw: 0 });
  return keys;
}

const smooth = (k: number) => k * k * (3 - 2 * k);

/** Where the visitor stands and looks at track position `s` (0–1), and the year there. */
export function viewAt(keys: Key[], s: number) {
  const x = Math.min(1, Math.max(0, s));
  let i = 0;
  while (i < keys.length - 2 && x > keys[i + 1].s) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const k = (x - a.s) / Math.max(1e-6, b.s - a.s);
  const e = smooth(k);
  return {
    z: a.z + (b.z - a.z) * k,
    yaw: a.yaw + (b.yaw - a.yaw) * e,
    year: a.year + (b.year - a.year) * k,
  };
}

/** The first track position whose year is `year` (the timeline moving the visitor). */
export function sForYear(keys: Key[], year: number) {
  if (year <= keys[0].year) return 0;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (year >= a.year && year <= b.year) {
      if (b.year === a.year) return a.s;
      return a.s + ((year - a.year) / (b.year - a.year)) * (b.s - a.s);
    }
  }
  return 1;
}

/** A vitrine's picture corners in the world (top-left, top-right, bottom-right, bottom-left, as seen facing it). */
export function pictureCorners(st: Station): [number, number, number][] {
  const { HALF, PICTURE_W, PICTURE_H, PICTURE_Y } = CORRIDOR;
  const x = st.side * (HALF - 0.12);
  const top = PICTURE_Y + PICTURE_H / 2;
  const bottom = PICTURE_Y - PICTURE_H / 2;
  // Facing the left wall (looking towards -x), "right" is towards -z; facing the right wall, towards +z.
  const near = st.z + (st.side === -1 ? PICTURE_W / 2 : -PICTURE_W / 2);
  const far = st.z + (st.side === -1 ? -PICTURE_W / 2 : PICTURE_W / 2);
  return [
    [x, top, near],
    [x, top, far],
    [x, bottom, far],
    [x, bottom, near],
  ];
}

/** The whole vitrine (frame and brass plate), for its DOM twin. */
export function vitrineCorners(st: Station): [number, number, number][] {
  const { HALF, PICTURE_W, PICTURE_H, PICTURE_Y } = CORRIDOR;
  const x = st.side * (HALF - 0.1);
  const pad = 0.2;
  const top = PICTURE_Y + PICTURE_H / 2 + pad;
  const bottom = PICTURE_Y - PICTURE_H / 2 - 0.62;
  const half = PICTURE_W / 2 + pad;
  const near = st.z + (st.side === -1 ? half : -half);
  const far = st.z + (st.side === -1 ? -half : half);
  return [
    [x, top, near],
    [x, top, far],
    [x, bottom, far],
    [x, bottom, near],
  ];
}
