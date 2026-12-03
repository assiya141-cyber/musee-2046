import { HERO, type HallPiece } from "@/components/hall/corridor-layout";
import { hallIdOf, piecesByHall, type PieceHall } from "@/content/pieces";
import type { Locale } from "@/i18n/config";
import { hallPath } from "@/app/[lang]/collections/_salle/slugs";
import type { HallId } from "@/i18n/types";

/** The pieces' hall for a hall of the site ("future-inventions" → "future"). */
export function pieceHallOf(id: HallId): PieceHall {
  return (Object.keys(hallIdOf) as PieceHall[]).find(
    (h) => hallIdOf[h] === id,
  )!;
}

/** Whether a hall has pieces in the shared list (the humanity hall has its own room only). */
export function hasPieces(id: HallId): boolean {
  return (Object.values(hallIdOf) as HallId[]).includes(id);
}

/** A hall's page: its corridor of pieces (/salle), or its room (/collections) when it has none. */
export function hallHref(locale: Locale, id: HallId): string {
  return hasPieces(id) ? `/${locale}/salle/${id}` : `/${locale}${hallPath(id)}`;
}

/** A hall's six pieces in one language, as its client components get them. */
export function hallPieces(id: HallId, locale: Locale): HallPiece[] {
  if (!hasPieces(id)) return [];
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
