import type { Locale } from "@/i18n/config";

import type { RoomTextFor } from "../../_room/types";
import type { data } from "../data";

/** Les textes de la salle IA : le modèle commun, plus l'infographie ChatGPT de la vitrine. */
export type IaText = RoomTextFor<typeof data> & {
  /** Mois pour atteindre 100 millions d'utilisateurs (Similarweb, via TIME). */
  chatgptBars: { title: string; chatgpt: string; tiktok: string; instagram: string };
};

const loaders: Record<Locale, () => Promise<IaText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getIaText(locale: Locale): Promise<IaText> {
  return loaders[locale]();
}
