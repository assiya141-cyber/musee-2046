import type { HallText } from "@/components/exhibition/hall-text-version";
import type { NovaExhibit, NovaHall, NovaPlace } from "@/components/nova/types";
import type { Locale } from "@/i18n/config";
import { hallIds, type Dictionary, type HallId } from "@/i18n/types";

import { hallPath } from "./slugs";

/** The six halls as NOVA presents them: their approved names, descriptions and highlights. */
export function novaHalls(dict: Dictionary, locale: Locale): NovaHall[] {
  return hallIds.map((id) => {
    const hall = dict.halls.items[id];
    return { id, title: hall.title, description: hall.description, highlights: hall.highlights, href: `/${locale}${hallPath(id)}` };
  });
}

/** A title without its inline marks (*italic*, **bold**): NOVA shows and reads it as plain text. */
const plain = (text: string) => text.replace(/\*+/g, "");

/** Where NOVA stands in a hall's room, and what its text version holds in this language. */
export function novaHallPlace(id: HallId, text: HallText): NovaPlace {
  const exhibits: NovaExhibit[] =
    text.kind === "document" || text.kind === "structured"
      ? text.data.exhibits.map((ex) => ({ id: ex.id, number: ex.number, title: plain(ex.title) }))
      : [];
  return {
    kind: "hall",
    id,
    exhibits,
    text: exhibits.length > 0 ? "ready" : text.kind === "pending" ? "translating" : "preparing",
  };
}
