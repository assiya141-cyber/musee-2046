import type { Locale } from "@/i18n/config";

import type { Certainty } from "../types";

/** Les textes communs aux six salles (étiquettes, boutons, titres de sections). */
export type CommonText = {
  languageLabel: string;
  badges: { real: string; future: string };
  scene: { heading: string; hint: string; rotateLeft: string; rotateRight: string };
  exhibition: {
    heading: string;
    intro: string;
    timelineLabel: string;
    today: string;
    showcase: string;
    source: string;
    photo: string;
    /** Bouton du recto d'un souvenir du futur. */
    flip: string;
    flipBack: string;
    steps: string;
    who: string;
    certainty: string;
    levels: Record<Certainty, string>;
  };
  guide: { heading: string };
  game: {
    heading: string;
    intro: string;
    /** « Carte 2 sur 5 » : le numéro et le total sont ajoutés autour. */
    card: string;
    of: string;
    real: string;
    future: string;
    right: string;
    wrong: string;
    next: string;
    finish: string;
    score: string;
    /** Message selon le score : 0–2, 3–4, 5. */
    verdicts: readonly [string, string, string];
    replay: string;
  };
  sources: { heading: string; intro: string; works: string; photos: string; illustrations: string };
};

const loaders: Record<Locale, () => Promise<CommonText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getCommonText(locale: Locale): Promise<CommonText> {
  return loaders[locale]();
}
