import type { ActionId, GroupId } from "../data";

/** Textes de la lettre à 2046 (passés au composant client). */
export type LetterTexts = {
  heading: string;
  intro: string;
  promptsLabel: string;
  prompts: readonly [string, string, string];
  ideaLabel: string;
  ideaHint: string;
  /** Compteur : « {count} » et « {max} » sont remplacés (pas de fonction : ces textes vont au composant client). */
  counter: string;
  signatureLabel: string;
  signatureHint: string;
  download: string;
  print: string;
  privacy: string;
  emptyError: string;
  downloaded: string;
  /** Nom du fichier téléchargé (sans accents ni espaces). */
  fileName: string;
  /** Titre en haut de la lettre (fichier et impression). */
  letterTitle: string;
  writtenOn: string;
};

/** Forme commune des textes de la page « Construire l'avenir », vérifiée avec `satisfies`. */
export type AvenirTexts = {
  meta: { title: string; description: string };
  navLabel: string;
  eyebrow: string;
  title: string;
  /** Le texte de fin de la grande histoire, en paragraphes. */
  story: readonly string[];
  future: { label: string; text: string };
  actions: {
    heading: string;
    intro: string;
    groups: Record<GroupId, string>;
    items: Record<ActionId, { title: string; text: string; link: string; language: string; museum?: string }>;
    /** Avant le lien vers la salle du musée. */
    inMuseum: string;
    newTab: string;
  };
  letter: LetterTexts;
  outro: {
    heading: string;
    text: string;
    restart: string;
    collections: string;
    insolite: string;
    exposition: string;
  };
};
