/**
 * Forme commune des textes de la page « Collection insolite ».
 * Chaque fichier de langue (fr, ar, en) est vérifié avec `satisfies InsoliteTexts` :
 * une clé oubliée ou en trop est une erreur au moment du build.
 */

/** Les cartels, dans l'ordre d'affichage (chronologique). */
export const itemIds = ["voorwerp", "foldit", "steak", "lepine", "chenille", "paperfuge", "ingenuity"] as const;
export type ItemId = (typeof itemIds)[number];

/** Les trois types d'œuvres du sujet (exigence 3). */
export type ItemKind = "invention" | "discovery" | "innovation";

/** Qui est derrière la réussite (exigence 4). */
export type ItemOrigin = "chance" | "madScientist" | "collective" | "team" | "lepine";

export type ItemTexts = {
  title: string;
  /** Nom court, pour l'étiquette sous la pièce dans la lumière (« Ingenuity · 2021 »). */
  short: string;
  /** L'essentiel : une phrase courte et simple (style FALC). */
  essential: string;
  /** Lieu, affiché à côté de l'année. */
  place: string;
  /** L'histoire humaine, en paragraphes courts (1 ou 2 phrases chacun). */
  story: readonly string[];
  /** Une phrase : pourquoi c'est surprenant. */
  surprise: string;
  /** Nuance honnête, si besoin. */
  note?: string;
  /** Nom de chaque source, dans le même ordre que les liens de `data.ts`. */
  sources: readonly string[];
};

export type InsoliteTexts = {
  meta: { title: string; description: string };
  /** Nom de cette page dans le menu de l'en-tête. */
  navLabel: string;
  /** Lien depuis la version simplifiée du musée. */
  simpleLink: string;
  eyebrow: string;
  title: string;
  intro: string;
  /** Phrase sur les souvenirs du futur qui s'effacent. */
  memory: string;
  /** Les étiquettes Type et Origine de chaque cartel ; leur explication s'affiche dans une info-bulle. */
  legend: {
    kindLabel: string;
    originLabel: string;
    kinds: Record<ItemKind, string>;
    /** Explication de chaque type (info-bulle). */
    kindHints: Record<ItemKind, string>;
    origins: Record<ItemOrigin, { name: string; hint: string }>;
    /** Étiquette ARCHIVE de DESIGN1 (pièces réelles, 2006–2026). */
    archiveTag: string;
  };
  gallery: {
    heading: string;
    yearLabel: string;
    placeLabel: string;
    surpriseLabel: string;
    noteLabel: string;
    sourceLink: string;
    essentialLabel: string;
    /** Bouton qui déplie l'histoire complète. */
    readMore: string;
    readLess: string;
    /** Lecture à voix haute. */
    listen: string;
    stop: string;
  };
  items: Record<ItemId, ItemTexts>;
  /** Les sept histoires racontées dans le cabinet, au fil du défilement. */
  story: {
    /** Titre de la section des histoires (h2). */
    heading: string;
    /** Nom de la capsule des sept boutons. */
    chaptersLabel: string;
    /** Annonce après le choix d'une histoire : {n}, {title}, {year}. */
    progress: string;
  };
  /** Le cabinet des curiosités en 3D, en haut de la page. */
  cabinet: {
    /** Bouton du haut de page : descend vers les cartels. */
    explore: string;
    /** Petit indicateur en bas du haut de page. */
    scroll: string;
    /** Titre de la zone sous la scène (boutons et petit cartel). */
    heading: string;
    /** Comment choisir un objet. */
    hint: string;
    /** Texte alternatif de toute la scène 3D. */
    sceneLabel: string;
    /** Nom de la liste des sept boutons. */
    listLabel: string;
    /** Sur-titre du petit cartel : l'objet mis en avant. */
    inLight: string;
    /** Lien vers le cartel complet, plus bas dans la page. */
    readCartel: string;
    /** Annonce pour les lecteurs d'écran : {title}, {year}. */
    announce: string;
    /** Ce que montre chaque objet en 3D (texte alternatif). */
    objects: Record<ItemId, string>;
  };
  sources: {
    heading: string;
    intro: string;
    /** Lu par les lecteurs d'écran après chaque lien externe. */
    newTab: string;
    /** Langue de la source, si elle diffère de la page. */
    languages: { fr: string; en: string };
  };
  outro: {
    heading: string;
    text: string;
    /** Bouton principal : étape suivante de la visite. */
    exposition: string;
    collections: string;
    home: string;
  };
};
