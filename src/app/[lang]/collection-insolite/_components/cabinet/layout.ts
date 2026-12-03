/**
 * Plan de la pièce du cabinet (en mètres) : sept vitrines posées en cercle
 * autour du centre, et les places de la caméra (vue d'ensemble, devant
 * chaque vitrine).
 */

export type Vec3 = [number, number, number];

export const CABINET = {
  /** Rayon du cercle des vitrines. */
  RING: 3.2,
  /** Rayon de la pièce (le mur rond). */
  ROOM: 9,
  WALL_HEIGHT: 6,
  /** Socle : rayon et hauteur. */
  PLINTH_R: 0.42,
  PLINTH_H: 1,
  /** Hauteur du centre de l'objet, dans la vitrine. */
  OBJECT_Y: 1.42,
  /** Vitrine en verre : rayon, hauteur du cylindre. */
  GLASS_R: 0.48,
  GLASS_H: 0.5,
} as const;

/** La caméra en vue d'ensemble : un peu en hauteur, devant le cercle. */
export const OVERVIEW = {
  position: [0, 4, 8.4] as Vec3,
  target: [0, 0.9, 0] as Vec3,
};

/**
 * L'angle de la vitrine n° i. La première est devant le visiteur ; les
 * suivantes tournent dans le sens de lecture (inversé en arabe).
 */
export function angleOf(i: number, count: number, rtl: boolean) {
  return (rtl ? 1 : -1) * ((i * Math.PI * 2) / count);
}

/** Le pied de la vitrine n° i, au sol. */
export function vitrineBase(i: number, count: number, rtl: boolean): Vec3 {
  const a = angleOf(i, count, rtl);
  return [CABINET.RING * Math.sin(a), 0, CABINET.RING * Math.cos(a)];
}

/** Où se place la caméra pour regarder la vitrine n° i de près (depuis l'extérieur du cercle). */
export function focusPose(i: number, count: number, rtl: boolean) {
  const a = angleOf(i, count, rtl);
  const out = [Math.sin(a), Math.cos(a)];
  const [x, , z] = vitrineBase(i, count, rtl);
  const target: Vec3 = [x, CABINET.OBJECT_Y - 0.05, z];
  const position: Vec3 = [x + out[0] * 2.1, CABINET.OBJECT_Y + 0.45, z + out[1] * 2.1];
  return { position, target };
}
