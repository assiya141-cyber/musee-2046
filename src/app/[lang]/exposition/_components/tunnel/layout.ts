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
