/**
 * Les six salles thématiques, dans l'ordre de visite. Le contenu de chaque
 * salle (œuvres, sources, photos, textes) est dans son dossier _<salle>/,
 * sur le modèle commun de _room/ (voir rooms.ts).
 */

/** Ordre de visite des salles. Les cinq premiers identifiants sont ceux de la page d'accueil (#hall-<id>). */
export const salleIds = ["ai", "space", "medicine", "environment", "future-inventions", "society"] as const;

export type SalleId = (typeof salleIds)[number];

export function isSalleId(value: string): value is SalleId {
  return (salleIds as readonly string[]).includes(value);
}
