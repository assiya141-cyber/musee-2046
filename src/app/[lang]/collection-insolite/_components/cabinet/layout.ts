/**
 * Plan de la pièce du cabinet (en mètres) : sept vitrines posées en cercle
 * autour du centre, et les places de la caméra (entrée, vue d'ensemble,
 * devant chaque vitrine).
 */

export type Vec3 = [number, number, number];
export type Pose = { position: Vec3; target: Vec3 };

export const CABINET = {
  /** Rayon du cercle des vitrines. */
  RING: 3.2,
  /** Rayon de la pièce (le mur rond, perdu dans la pénombre). */
  ROOM: 24,
  WALL_HEIGHT: 9,
  /** Socle : rayon et hauteur. */
  PLINTH_R: 0.42,
  PLINTH_H: 1,
  /** Hauteur du centre de l'objet, dans la vitrine. */
  OBJECT_Y: 1.42,
  /** Vitrine en verre : rayon, hauteur du cylindre. */
  GLASS_R: 0.48,
  GLASS_H: 0.5,
} as const;

/** Champ de vision vertical : plus large sur un écran en hauteur (téléphone). */
export function fovFor(aspect: number) {
  return aspect < 1 ? 55 : 42;
}

/**
 * Décalage de l'image : le titre occupe le côté de début (ordinateur) ou le
 * bas (téléphone) ; le cercle des vitrines se place dans l'espace libre.
 * Fractions de la largeur et de la hauteur de l'écran.
 */
export function viewShift(aspect: number, rtl: boolean) {
  if (aspect >= 1.2) return { x: rtl ? 0.17 : -0.17, y: 0 };
  return { x: 0, y: 0.14 };
}

const ELEVATION = (27 * Math.PI) / 180;
const LOOK_AT: Vec3 = [0, 1, 0];

/**
 * La distance de la caméra au centre pour voir les sept vitrines en entier,
 * dans la partie de l'écran laissée libre par le titre.
 */
export function overviewDistance(aspect: number) {
  const half = Math.tan(((fovFor(aspect) / 2) * Math.PI) / 180);
  // Part de l'écran utilisable (le reste est sous le texte).
  const free = aspect >= 1.2 ? { w: 0.6, h: 0.92 } : { w: 0.94, h: 0.62 };
  const width = CABINET.RING + CABINET.GLASS_R + 0.5;
  const height = CABINET.RING * Math.sin(ELEVATION) + 1.6;
  const byWidth = width / (half * aspect * free.w);
  const byHeight = height / (half * free.h);
  return Math.max(byWidth, byHeight) * 1.12;
}

/** La vue d'ensemble : un peu en hauteur, devant le cercle. */
export function overviewPose(aspect: number): Pose {
  const d = overviewDistance(aspect);
  return {
    position: [0, LOOK_AT[1] + d * Math.sin(ELEVATION), d * Math.cos(ELEVATION)],
    target: LOOK_AT,
  };
}

/** L'arrivée : plus loin, à hauteur d'yeux et un peu de côté ; la caméra entre ensuite dans la pièce. */
export function entryPose(aspect: number, rtl: boolean): Pose {
  const d = Math.min(overviewDistance(aspect) + 6, CABINET.ROOM - 2);
  const a = rtl ? -0.55 : 0.55;
  return { position: [d * Math.sin(a), 2.3, d * Math.cos(a)], target: [0, 1.5, 0] };
}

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
export function focusPose(i: number, count: number, rtl: boolean, aspect: number): Pose {
  const a = angleOf(i, count, rtl);
  const [x, , z] = vitrineBase(i, count, rtl);
  // Plus de recul sur un écran étroit, pour que toute la vitrine tienne.
  const back = aspect < 1 ? 2.9 : 2.1;
  const target: Vec3 = [x, CABINET.OBJECT_Y - 0.05, z];
  const position: Vec3 = [x + Math.sin(a) * back, CABINET.OBJECT_Y + 0.45, z + Math.cos(a) * back];
  return { position, target };
}
