import { d1Text } from "@/components/d1/text";
import { hallIdOf, piecesByHall, type PieceHall } from "@/content/pieces";
import type { Locale } from "@/i18n/config";
import type { HallId } from "@/i18n/types";

/** One hall's memories of the future, as the header's memories panel lists them. */
export type MemoryHall = { hall: HallId; name: string; pieces: { id: string; title: string; year: number }[] };

/**
 * The eighteen memories of the future, hall by hall, in one language
 * (server side: only ids and titles go to the browser, not the stories).
 */
export function memoryIndex(locale: Locale): MemoryHall[] {
  const names = d1Text(locale).quick.halls;
  return (Object.keys(hallIdOf) as PieceHall[]).map((h) => ({
    hall: hallIdOf[h],
    name: names[hallIdOf[h]],
    pieces: piecesByHall(h)
      .filter((p) => p.kind === "futur")
      .map((p) => ({ id: p.id, title: p.title[locale], year: p.year })),
  }));
}
