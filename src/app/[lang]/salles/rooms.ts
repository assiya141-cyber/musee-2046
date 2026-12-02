import type { Locale } from "@/i18n/config";

import type { LoadedRoom } from "./_room/types";
import type { SalleId } from "./data";

/**
 * Les six salles, toutes construites sur le modèle commun (_room/).
 * Chaque salle n'est chargée que lorsqu'on la visite.
 */
export const rooms: Record<SalleId, () => Promise<(locale: Locale) => Promise<LoadedRoom>>> = {
  ai: () => import("./_ia").then((m) => m.load),
  space: () => import("./_space").then((m) => m.load),
  medicine: () => import("./_medicine").then((m) => m.load),
  environment: () => import("./_environment").then((m) => m.load),
  "future-inventions": () => import("./_future-inventions").then((m) => m.load),
  society: () => import("./_society").then((m) => m.load),
};
