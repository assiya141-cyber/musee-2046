import { HERO, type HallPiece } from "@/components/hall/corridor-layout";
import { hallIdOf, piecesByHall, type PieceHall } from "@/content/pieces";
import type { Locale } from "@/i18n/config";
import type { HallId } from "@/i18n/types";

/** The pieces' hall for a hall of the site ("future-inventions" → "future"). */
export function pieceHallOf(id: HallId): PieceHall {
  return (Object.keys(hallIdOf) as PieceHall[]).find((h) => hallIdOf[h] === id)!;
}

/** A hall's six pieces in one language, as its client components get them. */
export function hallPieces(id: HallId, locale: Locale): HallPiece[] {
  const hall = pieceHallOf(id);
  return piecesByHall(hall).map((p) => ({
    id: p.id,
    hall: p.hall,
    year: p.year,
    kind: p.kind,
    title: p.title[locale],
    place: p.place[locale],
    text: p.text[locale],
    why: p.why[locale],
    future2046: p.future2046?.[locale],
    source: p.source,
    hero: HERO[hall] === p.id,
  }));
}
