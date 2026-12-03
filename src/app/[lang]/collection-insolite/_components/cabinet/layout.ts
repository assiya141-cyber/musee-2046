/**
 * Plan de la scène du cabinet (en mètres) : une place principale au centre,
 * dans la lumière, et six places plus petites en arc derrière, dans la
 * pénombre. La caméra ne bouge pas : ce sont les objets qui changent de place.
 */

export type Vec3 = [number, number, number];

/** La pièce principale : son socle, sa taille. */
export const MAIN = {
  PLINTH_R: 0.78,
  PLINTH_H: 1,
  /** Les objets mesurent environ 60 cm ; la pièce principale est agrandie. */
  SCALE: 2.8,
};

/** Les petites pièces : leur socle bas, leur taille. */
export const SMALL = {
  PLINTH_R: 0.34,
  PLINTH_H: 0.22,
  SCALE: 0.85,
};

/** Dans le repère d'un objet, le dessus du socle est à y = -0.41 (voir curiosities.tsx). */
const OBJECT_FLOOR = 0.41;

/** Le pied de chaque place : 0 = la place principale, 1 à 6 = l'arc. */
export const SLOTS: Vec3[] = (() => {
  const out: Vec3[] = [[0, 0, 0]];
  // Trois places de chaque côté, en laissant libre le centre de l'arc (caché par la pièce principale).
  const angles = [-82, -58, -34, 34, 58, 82].map((d) => (d * Math.PI) / 180);
  const R = 3.3;
  for (const a of angles) out.push([R * Math.sin(a), 0, -0.7 - R * Math.cos(a) * 0.85]);
  return out;
})();

/** Où se tient l'objet posé sur la place `slot`, et à quelle taille. */
export function placeOf(slot: number): { position: Vec3; scale: number } {
  const [x, , z] = SLOTS[slot];
  if (slot === 0) return { position: [x, MAIN.PLINTH_H + OBJECT_FLOOR * MAIN.SCALE, z], scale: MAIN.SCALE };
  return { position: [x, SMALL.PLINTH_H + OBJECT_FLOOR * SMALL.SCALE, z], scale: SMALL.SCALE };
}

/** La caméra : fixe, un peu au-dessus, face à la pièce principale. */
export const CAMERA = {
  position: [0, 2.7, 7.2] as Vec3,
  target: [0, 1.25, -1] as Vec3,
};

/**
 * Le champ de vision vertical pour que l'arc entier tienne dans la toile,
 * quelle que soit sa forme (large sur ordinateur, plus haute sur téléphone).
 */
export function fovFor(aspect: number) {
  // Demi-angle horizontal nécessaire pour voir les places du bord de l'arc.
  const half = (25 * Math.PI) / 180;
  const v = 2 * Math.atan(Math.tan(half) / Math.max(0.4, aspect));
  return Math.min(68, Math.max(34, (v * 180) / Math.PI));
}
