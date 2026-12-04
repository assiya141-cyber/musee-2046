import type { HallMakers } from "./corridor-layout";
import type { fontsOf } from "./piece-art";

/**
 * What the Time Lens shows over an archive piece whose people are known
 * (content/makers.ts): their portraits in the gallery's black, under the
 * bronze light of the pieces, each with their name and role. Drawn in a
 * canvas the size of a vitrine's picture (1024 × 768); the corridor shows
 * it inside the lens in place of the piece (corridor-scene.tsx).
 */

const loaded = new Map<string, HTMLImageElement>();
const pending = new Map<string, Promise<HTMLImageElement | null>>();

/** Loads a portrait once for the whole page; null if it fails. */
export function loadPortrait(src: string): Promise<HTMLImageElement | null> {
  let p = pending.get(src);
  if (!p) {
    p = new Promise((resolve) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        loaded.set(src, img);
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = src;
    });
    pending.set(src, p);
  }
  return p;
}

const BRONZE = "201, 154, 91";
const PORCELAIN = "#f5f5f7";
const STEEL = "#86868b";

/** Shrinks a line's font until it fits `max` px. */
function fit(ctx: CanvasRenderingContext2D, text: string, weight: number, size: number, family: string, max: number) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${family}`;
    s -= 2;
  } while (ctx.measureText(text).width > max && s > 18);
}

export function drawMakersArt(ctx: CanvasRenderingContext2D, makers: HallMakers, fonts: ReturnType<typeof fontsOf>, rtl: boolean) {
  const { width: W, height: H } = ctx.canvas;
  ctx.save();
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);

  const people = makers.people;
  const n = Math.max(1, people.length);
  const r = n === 1 ? 175 : 150;
  const cy = 320;
  // In Arabic the first person stands on the right, as the text reads.
  const xs = n === 1 ? [W / 2] : [W * 0.29, W * 0.71];
  if (rtl) xs.reverse();

  people.forEach((p, i) => {
    const cx = xs[i];
    // Warm light from one side, melting into the black (DESIGN1 §8).
    const glow = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.45, r * 0.2, cx, cy, r * 1.9);
    glow.addColorStop(0, `rgba(${BRONZE}, 0.28)`);
    glow.addColorStop(1, `rgba(${BRONZE}, 0)`);
    ctx.fillStyle = glow;
    ctx.fillRect(cx - r * 2, cy - r * 2, r * 4, r * 4);

    // The portrait, in a round bronze frame.
    const img = loaded.get(p.portrait.src);
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = "#1d1d1f";
    ctx.fill();
    if (img) {
      ctx.clip();
      ctx.drawImage(img, cx - r, cy - r, r * 2, r * 2);
    }
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 7, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${BRONZE}, 0.8)`;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Name and role under it.
    const max = W / n - 48;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.direction = rtl ? "rtl" : "ltr";
    ctx.fillStyle = PORCELAIN;
    fit(ctx, p.name, 600, 44, fonts.display, max);
    ctx.fillText(p.name, cx, cy + r + 78);
    ctx.fillStyle = STEEL;
    fit(ctx, p.role, 400, 30, fonts.text, max);
    ctx.fillText(p.role, cx, cy + r + 122);
  });
  ctx.restore();
}
