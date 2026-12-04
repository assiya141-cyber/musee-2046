import { hallHref, hallPieces, hasPieces, pieceHallOf } from "@/app/[lang]/salle/hall-data";
import { salleText } from "@/app/[lang]/salle/i18n";
import type { HallText } from "@/components/exhibition/hall-text-version";
import { stationsOf } from "@/components/hall/corridor-layout";
import type { NovaExhibit, NovaHall, NovaPlace } from "@/components/nova/types";
import { piecesByHall } from "@/content/pieces";
import type { Locale } from "@/i18n/config";
import { hallIds, type Dictionary, type HallId } from "@/i18n/types";

import { hallPath } from "./slugs";

/**
 * The six halls as NOVA presents them: their approved names, descriptions
 * and highlights, the team's own addresses (hallHref, and the room behind
 * each display), and the ids of their memories of the future.
 */
export function novaHalls(dict: Dictionary, locale: Locale): NovaHall[] {
  return hallIds.map((id) => {
    const hall = dict.halls.items[id];
    return {
      id,
      title: hall.title,
      description: hall.description,
      highlights: hall.highlights,
      href: hallHref(locale, id),
      roomHref: `/${locale}${hallPath(id)}`,
      memoryIds: hasPieces(id) ? piecesByHall(pieceHallOf(id)).filter((p) => p.kind === "futur").map((p) => p.id) : [],
    };
  });
}

/** A title without its inline marks (*italic*, **bold**): NOVA shows and reads it as plain text. */
const plain = (text: string) => text.replace(/\*+/g, "");

/** NOVA in a hall's room (/collections/<slug>): what its text version holds in this language. */
export function novaRoomPlace(id: HallId, text: HallText): NovaPlace {
  const exhibits: NovaExhibit[] =
    text.kind === "document" || text.kind === "structured"
      ? text.data.exhibits.map((ex) => ({ id: ex.id, number: ex.number, title: plain(ex.title), href: `#${ex.id}` }))
      : [];
  return {
    kind: "hall",
    id,
    route: "room",
    exhibits,
    text: exhibits.length > 0 ? "ready" : text.kind === "pending" ? "translating" : "preparing",
  };
}

/** NOVA in a hall's corridor (/salle/<id>): its pieces, in the corridor's own order (by year). */
export function novaCorridorPlace(id: HallId, locale: Locale): NovaPlace {
  const exhibits: NovaExhibit[] = stationsOf(hallPieces(id, locale)).map(({ piece }) => ({
    id: piece.id,
    number: String(piece.year),
    title: piece.title,
    kind: piece.kind,
  }));
  return {
    kind: "hall",
    id,
    route: "corridor",
    exhibits,
    text: exhibits.length > 0 ? "ready" : "preparing",
    tags: salleText(locale).tags,
  };
}
