import type { Locale } from "@/i18n/config";

import type { SalleId } from "../data";

/**
 * Forme commune des textes des pages de salles. Chaque langue (fr, ar, en)
 * est vérifiée avec `satisfies SallesText` : un texte oublié est une erreur au build.
 */
export type SallesText = {
  /** Nom accessible des six cartes de salles sur la page d'accueil. */
  cardsLabel: string;
  /** Mot devant le numéro : « Salle 03 / 06 ». */
  hallLabel: string;
  /** Nom accessible de la navigation entre les salles. */
  navLabel: string;
  previous: string;
  next: string;
  backHome: string;
  /** Titre et description de chaque salle (en-tête, menu, métadonnées). Le contenu est dans _<salle>/. */
  salles: Record<SalleId, { title: string; intro: string }>;
};

const loaders: Record<Locale, () => Promise<SallesText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getSallesText(locale: Locale): Promise<SallesText> {
  return loaders[locale]();
}
