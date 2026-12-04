/**
 * The pieces' pictures (public/images/pieces/), generated with an AI image
 * model by scripts/images/generate-piece-images.mjs: the piece alone on
 * black under a bronze light (DESIGN1 §8), no text, no faces. They are
 * illustrations, and the page says so ("Illustration générée par IA").
 *
 * `<id>.webp` is the piece; `<id>-2046.webp` is an archive piece as it is
 * in 2046 ("Voir en 2046"). A piece missing from this list keeps the
 * drawing made in code (piece-art.ts), which is also the fallback while a
 * picture loads or if it fails.
 */

/** File names (without .webp) present in public/images/pieces/. Add one here when its picture is made. */
const FILES: ReadonlySet<string> = new Set([
  // AI
  "imagenet", "imagenet-2046", "alexnet", "alexnet-2046", "alphafold", "alphafold-2046",
  "ia-sobres", "sceau-verite", "interface-neuronale",
  // Space
  "philae", "philae-2046", "ondes-gravitationnelles", "ondes-gravitationnelles-2046",
  "trou-noir-m87", "trou-noir-m87-2046", "nettoyage-orbital", "village-lunaire", "voile-proxima",
  // Medicine
  "cellules-ips", "cellules-ips-2046", "crispr", "crispr-2046", "vaccins-arnm", "vaccins-arnm-2046",
  "vaccin-grippe-universel", "antibiotiques-ia", "organes-imprimes",
  // Environment
  "perovskite", "perovskite-2046", "accord-paris", "accord-paris-2046",
  "bacterie-plastique", "bacterie-plastique-2046", "villes-eponges", "beton-respire", "mediterranee-propre",
  // Future inventions
  "nuit-de-l-info", "nuit-de-l-info-2046", "raspberry-pi", "raspberry-pi-2046", "e-nable", "e-nable-2046",
  "ateliers-reparation", "maisons-terre", "nuit-de-l-info-40",
  // Humanity and society
  "khan-academy", "khan-academy-2046", "manuscrits-tombouctou", "manuscrits-tombouctou-2046",
  "be-my-eyes", "be-my-eyes-2046", "archive-des-voix", "ecole-partout", "assemblees-citoyennes",
]);

/** The pictures' size in pixels (16:9). */
export const PHOTO_WIDTH = 1376;
export const PHOTO_HEIGHT = 768;

const stem = (id: string, in2046: boolean) => (in2046 ? `${id}-2046` : id);

/** The picture's URL, or null if the piece has none (it keeps its drawing). */
export function piecePhotoSrc(id: string, in2046 = false): string | null {
  const name = stem(id, in2046);
  return FILES.has(name) ? `/images/pieces/${name}.webp` : null;
}

const loaded = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement | null>>();

/** The picture if it is already loaded (to draw at once), else null. */
export function cachedPiecePhoto(id: string, in2046 = false): HTMLImageElement | null {
  return loaded.get(stem(id, in2046)) ?? null;
}

/** Loads the picture once for the whole page; resolves to null if there is none or it fails. */
export function loadPiecePhoto(id: string, in2046 = false): Promise<HTMLImageElement | null> {
  const name = stem(id, in2046);
  const src = piecePhotoSrc(id, in2046);
  if (!src) return Promise.resolve(null);
  let p = pending.get(name);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        loaded.set(name, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    pending.set(name, p);
  }
  return p;
}
