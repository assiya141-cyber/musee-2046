import type { Locale } from "@/i18n/config";

import type { RoomTextFor } from "../../_room/types";
import type { data } from "../data";

/** Les textes de la salle des inventions du futur (modèle commun). */
export type FutureInventionsText = RoomTextFor<typeof data>;

const loaders: Record<Locale, () => Promise<FutureInventionsText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getFutureInventionsText(locale: Locale): Promise<FutureInventionsText> {
  return loaders[locale]();
}
