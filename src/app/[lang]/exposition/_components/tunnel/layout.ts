/**
 * Le chemin du visiteur dans le tunnel du temps.
 *
 * `s` va de 0 (l'entrée, avec le titre de la page) à 1 (le portail 2026).
 * Entre les deux, un arrêt par édition (2007 → 2025), à intervalles réguliers.
 * Ce fichier ne charge pas three.js : la page s'en sert aussi.
 */

/** Hauteur de la piste de défilement (avec mouvement) : environ 5 écrans. */
export const TRACK_SVH = 500;

/** Nombre de colonnes : une par édition archivée, de 2007 à 2025. */
export const YEAR_COUNT = 19;
/** L'arrêt « portail » (2026), après la dernière colonne. */
export const PORTAL = YEAR_COUNT;

/** Le premier et le dernier arrêt d'année (le titre a quitté l'écran ; le portail n'est pas encore là). */
const S_FIRST = 0.2;
const S_LAST = 0.82;
const STEP = (S_LAST - S_FIRST) / (YEAR_COUNT - 1);

/** Position sur la piste de l'arrêt `i` (0–18 : les années ; 19 : le portail). */
export function stopS(i: number) {
  if (i >= PORTAL) return 1;
  return S_FIRST + i * STEP;
}

/** L'arrêt le plus proche de `s` : -1 à l'entrée, 0–18 une année, 19 le portail. */
export function indexAt(s: number) {
  if (s < S_FIRST - STEP / 2) return -1;
  if (s > S_LAST + STEP / 2) return PORTAL;
  return Math.round((s - S_FIRST) / STEP);
}

/* ── Le couloir en 3D (en mètres ; +x à droite, on avance vers -z) ─────── */

export type Vec3 = [number, number, number];

export const CORRIDOR = {
  /** Les colonnes sont à x = ±HALF. */
  HALF: 1.5,
  /** Distance entre deux colonnes, et position de la première. */
  SPACING: 2.6,
  FIRST_Z: -2,
  /** La plus haute colonne (6 177 participants, 2025). */
  H_MAX: 3.6,
  /** Le socle, commun à toutes les colonnes : il ne compte pas dans la hauteur. */
  PLINTH_H: 0.1,
  /** Hauteur des yeux, et distance à laquelle on s'arrête devant une colonne. */
  EYE: 1.7,
  STAND: 3.6,
} as const;

/** Le portail 2026, au bout du couloir. */
export const PORTAL_Z = CORRIDOR.FIRST_Z - (YEAR_COUNT - 1) * CORRIDOR.SPACING - 5.5;
/** Le centre du couloir, de l'entrée au portail. */
export const MID_Z = (CORRIDOR.FIRST_Z + PORTAL_Z) / 2;

/**
 * La colonne de l'année `i` : à gauche puis à droite, en commençant du côté
 * du début de lecture (à droite en arabe). Hauteur proportionnelle (échelle
 * linéaire depuis zéro) au nombre de participants.
 */
export function columnOf(i: number, count: number, max: number, rtl: boolean) {
  const side = (i % 2 === 0 ? -1 : 1) * (rtl ? -1 : 1);
  return { x: side * CORRIDOR.HALF, z: CORRIDOR.FIRST_Z - i * CORRIDOR.SPACING, h: (CORRIDOR.H_MAX * count) / max };
}

export type View = { pos: Vec3; look: Vec3 };

/** L'entrée : on voit tout le couloir d'un coup (le graphique entier, en perspective). */
const ENTRANCE: View = { pos: [0, 2.1, 5.5], look: [0, 1.1, -24] };
/** Devant le portail. */
const PORTAL_VIEW: View = { pos: [0, 2.1, PORTAL_Z + 8], look: [0, 2.3, PORTAL_Z] };

/**
 * Devant la colonne `i`. Écran large : la colonne se place du côté du début
 * de lecture, la carte de l'année s'affiche de l'autre côté. Écran étroit
 * (`narrow`, la carte est en bas) : la caméra regarde vers la colonne.
 */
function yearView(i: number, h: number, rtl: boolean, narrow: boolean): View {
  const { x, z } = columnOf(i, 1, 1, rtl);
  const end = rtl ? -1 : 1;
  const camX = x * 0.3;
  const lookX = narrow ? x * 0.75 : camX + end * 1.1;
  // Écran étroit : on regarde plus bas, pour que la colonne monte au-dessus de la carte.
  const lookY = Math.min(1.9, Math.max(1.1, 0.6 + h * 0.35)) - (narrow ? 0.8 : 0);
  return { pos: [camX, CORRIDOR.EYE, z + CORRIDOR.STAND], look: [lookX, lookY, z] };
}

/**
 * La vue fixe du mouvement réduit : depuis l'entrée, un peu plus haut, tout
 * le couloir et le portail d'un coup (aussi sur un téléphone en hauteur).
 */
export const STILL_VIEW: View = { pos: [0, 3.4, 8], look: [0, 0.7, -22] };

const smooth = (k: number) => k * k * (3 - 2 * k);
const mix = (a: Vec3, b: Vec3, k: number): Vec3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Où se tient la caméra et où elle regarde, à la position `s` (0–1) de la piste. */
export function viewAt(s: number, rtl: boolean, heights: number[], narrow: boolean): View {
  const keys: { s: number; v: View }[] = [{ s: 0, v: ENTRANCE }];
  for (let i = 0; i < YEAR_COUNT; i++) keys.push({ s: stopS(i), v: yearView(i, heights[i] ?? 1, rtl, narrow) });
  keys.push({ s: 1, v: PORTAL_VIEW });
  const x = Math.min(1, Math.max(0, s));
  let i = 0;
  while (i < keys.length - 2 && x > keys[i + 1].s) i++;
  const a = keys[i];
  const b = keys[i + 1];
  const k = smooth((x - a.s) / Math.max(1e-6, b.s - a.s));
  return { pos: mix(a.v.pos, b.v.pos, k), look: mix(a.v.look, b.v.look, k) };
}

/** Champ de vision vertical : plus large sur un écran en hauteur (téléphone). */
export function fovFor(aspect: number) {
  if (aspect >= 1) return 50;
  return Math.min(70, 50 + (1 - aspect) * 40);
}
