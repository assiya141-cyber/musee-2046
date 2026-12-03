import type { Locale } from "@/i18n/config";

/**
 * Les actions de fin de visite et leurs ressources officielles.
 * Liens vérifiés le 2 décembre 2026 (voir les commentaires).
 */
export const actionIds = ["ai", "accessibility", "edraak", "galaxy", "nuit", "osm", "repair"] as const;
export type ActionId = (typeof actionIds)[number];

export const groupIds = ["learn", "participate", "create", "local"] as const;
export type GroupId = (typeof groupIds)[number];

export const groups: Record<GroupId, readonly ActionId[]> = {
  learn: ["ai", "accessibility", "edraak"],
  participate: ["galaxy"],
  create: ["nuit"],
  local: ["osm", "repair"],
};

export type Action = {
  url: string;
  /** Lien vers la salle ou le cartel du musée qui raconte la même histoire. */
  museum?: (locale: Locale) => string;
};

export const actions: Record<ActionId, Action> = {
  // Cours gratuit de l'université d'Helsinki ; version française (Sorbonne Université). Pas de version arabe trouvée.
  ai: { url: "https://www.elementsofai.com", museum: (l) => `/${l}#hall-ai` },
  // W3C, page officielle en français.
  accessibility: { url: "https://www.w3.org/WAI/fundamentals/fr" },
  // Plateforme arabe de cours en ligne gratuits (Fondation Reine Rania) : https://www.edraak.org/about-us/
  edraak: { url: "https://www.edraak.org" },
  // Galaxy Zoo (Zooniverse), ouvert à tous, sans expérience requise.
  galaxy: { url: "https://www.zooniverse.org/projects/zookeeper/galaxy-zoo", museum: (l) => `/${l}/collection-insolite#cartel-voorwerp` },
  nuit: { url: "https://www.nuitdelinfo.com", museum: (l) => `/${l}/exposition` },
  // Guide officiel du débutant, en français.
  osm: { url: "https://wiki.openstreetmap.org/wiki/FR:Beginners_Guide" },
  // Carte officielle « Visit a Repair Café Near You ».
  repair: { url: "https://www.repaircafe.org/en/visit/", museum: (l) => `/${l}/collection-insolite#cartel-chenille` },
};

/** Carte « éditoriale » de fin de section (2 colonnes, illustration). C'est la dernière de la grille. */
export const featuredAction: ActionId = "repair";

/** Longueur maximale de la lettre à 2046. */
export const LETTER_MAX = 1000;
