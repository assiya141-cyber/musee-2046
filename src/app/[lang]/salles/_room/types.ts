import type { StaticImageData } from "next/image";
import type { ReactNode } from "react";

/**
 * Le modèle commun des six salles. Chaque salle fournit, dans son dossier
 * `_<salle>/` :
 *   - data.ts : ce qui ne dépend pas de la langue (années, sources, photos, formes 3D) ;
 *   - i18n/fr.ts, ar.ts, en.ts : ses textes, vérifiés par `RoomTextFor<typeof data>` ;
 *   - index.tsx : `load(locale)`, qui renvoie un `LoadedRoom` (voir en bas).
 * Les composants de ce dossier affichent n'importe quelle salle.
 * Règles de contenu : ../CLAUDE.md (sources vérifiées, faits ≠ prévisions).
 */

/** Formes de l'unique composant 3D (object-canvas.tsx). */
export const shapes = ["network", "orbit", "helix", "globe", "knot", "rings", "crystal"] as const;
export type Shape3D = (typeof shapes)[number];

/** Degré de certitude d'une prévision, montré par une jauge. */
export type Certainty = "probable" | "possible" | "speculative";

export type Source = { name: string; url: string };

/** Photo libre de Wikimedia Commons : auteur et licence vérifiés sur la page du fichier. */
export type CommonsPhoto = {
  src: StaticImageData;
  author: string;
  license: string;
  licenseUrl: string;
  /** Page du fichier sur Wikimedia Commons. */
  page: string;
  /** Cadrage (object-position CSS), ex. "50% 30%". */
  position: string;
};

/** Histoire réelle (2006–2026) : une photo de personnes, une source. */
export type RealWork = { id: string; year: number; era: "real"; source: Source; photo: CommonsPhoto };

/** Souvenir du futur (2026–2046) : un objet 3D, une source qui fait la prévision, une certitude. */
export type FutureWork = { id: string; year: number; era: "future"; source: Source; shape: Shape3D; certainty: Certainty };

export type RoomWork = RealWork | FutureWork;

export type RoomData = {
  /** Dans l'ordre de la frise : 4 histoires réelles puis 2 souvenirs du futur. */
  works: readonly RoomWork[];
  /** L'œuvre réelle ouverte dans la vitrine à l'arrivée. */
  featured: string;
  /** Forme de la grande scène 3D en haut de la salle. */
  shape: Shape3D;
};

export type RealWorkText = {
  title: string;
  /** Une phrase (vignette et vitrine). */
  line: string;
  /** Deux phrases de plus, dans la vitrine. */
  detail: string;
  /** Texte alternatif de la photo : qui, où, quand. */
  photoAlt: string;
};

export type FutureWorkText = {
  title: string;
  /** Une phrase, commençant par « Vu de 2046 : ». */
  line: string;
  /** « Comment on y est arrivé » : deux étapes courtes. */
  steps: readonly [string, string];
  /** « Qui le prévoit » : une phrase qui nomme l'auteur de la prévision. */
  who: string;
};

/** Une carte du jeu « Réel ou futur ? ». */
export type GameItem = { statement: string; answer: "real" | "future"; explain: string };

export type RoomText = {
  intro: string;
  /** Description de la grande scène 3D, pour les lecteurs d'écran. */
  sceneLabel: string;
  /** Les questions posées à Lumen, voyageur revenu de 2046 (il répond à la première personne). */
  guide: { intro: string; questions: readonly { q: string; a: string }[] };
  /** Cinq cartes. */
  game: readonly GameItem[];
  works: Record<string, RealWorkText | FutureWorkText>;
};

/** Les textes d'une salle, avec exactement une entrée par œuvre de son data.ts. */
export type RoomTextFor<D extends RoomData> = Omit<RoomText, "works"> & {
  works: { [W in D["works"][number] as W["id"]]: W extends { era: "real" } ? RealWorkText : FutureWorkText };
};

/**
 * Ce que renvoie la fonction `load(locale)` de l'index.tsx de chaque salle.
 * `extras` : contenu en plus dans la vitrine pour certaines œuvres (optionnel).
 */
export type LoadedRoom = {
  data: RoomData;
  text: RoomText;
  extras?: Partial<Record<string, ReactNode>>;
};
