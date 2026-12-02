import type { Locale } from "@/i18n/config";

import type { RoomTextFor } from "../../_room/types";
import type { data } from "../data";

/** Les textes de la salle Humanité et Société : le modèle commun. */
export type SocietyText = RoomTextFor<typeof data>;

const loaders: Record<Locale, () => Promise<SocietyText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getSocietyText(locale: Locale): Promise<SocietyText> {
  return loaders[locale]();
}
