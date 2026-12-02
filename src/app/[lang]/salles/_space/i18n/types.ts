import type { Locale } from "@/i18n/config";

import type { RoomTextFor } from "../../_room/types";
import type { data } from "../data";

/** Les textes de la salle Espace et découvertes (modèle commun). */
export type SpaceText = RoomTextFor<typeof data>;

const loaders: Record<Locale, () => Promise<SpaceText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getSpaceText(locale: Locale): Promise<SpaceText> {
  return loaders[locale]();
}
