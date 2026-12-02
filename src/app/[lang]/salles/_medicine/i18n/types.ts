import type { Locale } from "@/i18n/config";

import type { RoomTextFor } from "../../_room/types";
import type { data } from "../data";

/** Les textes de la salle Médecine : le modèle commun, sans ajout. */
export type MedicineText = RoomTextFor<typeof data>;

const loaders: Record<Locale, () => Promise<MedicineText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getMedicineText(locale: Locale): Promise<MedicineText> {
  return loaders[locale]();
}
