import type { PieceHall } from "@/content/pieces";

import { seeded } from "../museum/scene/common";
import type { HallPiece } from "./corridor-layout";

/**
 * The picture of a piece, drawn in code (no stock image, no invented
 * photo), in DESIGN1's dark gallery: the hall's emblem as a line drawing lit
 * by a warm bronze light from one side, its edges melting into the black
 * (no frame); the year in Inter, Porcelain for the archive and Signal Orange
 * for 2026–2046; the tag as on the site (ARCHIVE: a Graphite outline;
 * SOUVENIR DU FUTUR: orange on Burnt Wash). The same drawing fills the 3D
 * vitrine and the card's 16:9 image, so the visitor recognises it.
 *
 * `in2046`: the archive piece as it is in 2046 (the Time Lens and the
 * card's "Voir en 2046"): the same emblem in a cooler Porcelain light, the
 * year 2046 in orange.
 *
 * `photo`: when the piece has its AI-generated picture (piece-photos.ts),
 * the picture replaces the bronze pool and the emblem; the year and the tag
 * stay. The drawing stays the fallback while the picture loads or if it fails.
 */

/** DESIGN1 tokens (§2): surfaces, text, signals and the bronze of the pieces. */
const C = {
  black: "#000000",
  stage: "#111111",
  ink: "#1d1d1f",
  porcelain: "#f5f5f7",
  steel: "#86868b",
  graphite: "#6e6e73",
  orange: "#ff791b",
  burnt: "#311400",
  bronze: "#c99a5b",
};

/** The site's faces, as next/font named them: Inter, and IBM Plex Sans Arabic in Arabic. */
export function fontsOf(rtl: boolean) {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const inter = `${read("--font-inter", "system-ui")}, system-ui, sans-serif`;
  const arabic = `${read("--font-plex-arabic", "sans-serif")}, ${inter}`;
  return {
    /** Years: always Inter, with Latin figures. */
    year: inter,
    display: rtl ? arabic : inter,
    text: rtl ? arabic : inter,
  };
}

type Fonts = ReturnType<typeof fontsOf>;

export type ArtOptions = {
  tag: string;
  rtl: boolean;
  in2046?: boolean;
  fonts: Fonts;
  /** The piece's picture (piece-photos.ts), loaded: drawn instead of the emblem. */
  photo?: HTMLImageElement | null;
};

/* ── Emblems: line drawings lit in bronze, one family per hall ─────────── */

type Pen = { ctx: CanvasRenderingContext2D; cx: number; cy: number; r: number; rand: () => number; future: boolean };

function dot(p: Pen, x: number, y: number, r: number) {
  p.ctx.beginPath();
  p.ctx.arc(x, y, r, 0, Math.PI * 2);
  p.ctx.fill();
}

const emblems: Record<PieceHall, (p: Pen) => void> = {
  // A small neural network: three layers of nodes, every link drawn.
  ai(p) {
    const { ctx, cx, cy, r, rand } = p;
    const layers = [3 + Math.floor(rand() * 2), 4 + Math.floor(rand() * 2), 2 + Math.floor(rand() * 2)];
    if (p.future) layers.splice(1, 0, 5);
    const xs = layers.map((_, i) => cx - r + (2 * r * i) / (layers.length - 1));
    const ys = layers.map((n) => Array.from({ length: n }, (_, j) => cy - r * 0.7 + ((j + 0.5) * 1.4 * r) / n));
    ctx.globalAlpha = 0.55;
    for (let i = 0; i < layers.length - 1; i++)
      for (const y0 of ys[i])
        for (const y1 of ys[i + 1]) {
          ctx.beginPath();
          ctx.moveTo(xs[i], y0);
          ctx.lineTo(xs[i + 1], y1);
          ctx.stroke();
        }
    ctx.globalAlpha = 1;
    for (let i = 0; i < layers.length; i++) for (const y of ys[i]) dot(p, xs[i], y, r * 0.06);
  },
  // Orbits around a world, a moon on one of them.
  space(p) {
    const { ctx, cx, cy, r, rand } = p;
    const tilt = -0.35 + rand() * 0.3;
    const rings = p.future ? 4 : 3;
    for (let i = 0; i < rings; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * (0.55 + i * 0.2), r * (0.18 + i * 0.07), tilt, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    const a = rand() * Math.PI * 2;
    dot(p, cx + Math.cos(a) * r * 0.75 * Math.cos(tilt), cy + Math.sin(a) * r * 0.25 + Math.sin(tilt) * r * 0.2, r * 0.07);
    for (let i = 0; i < 14; i++) dot(p, cx + (rand() - 0.5) * r * 2.6, cy + (rand() - 0.5) * r * 1.8, r * 0.012 + rand() * r * 0.01);
  },
  // A double helix and its rungs.
  medicine(p) {
    const { ctx, cx, cy, r, rand } = p;
    const turns = 1.6 + rand() * 0.6;
    const steps = 60;
    for (const phase of [0, Math.PI]) {
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = cx - r + 2 * r * t;
        const y = cy + Math.sin(t * turns * Math.PI * 2 + phase) * r * 0.42;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 0.6;
    for (let i = 1; i < 16; i++) {
      const t = i / 16;
      const x = cx - r + 2 * r * t;
      const s = Math.sin(t * turns * Math.PI * 2) * r * 0.42;
      ctx.beginPath();
      ctx.moveTo(x, cy + s);
      ctx.lineTo(x, cy - s);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    if (p.future) for (let i = 0; i < 5; i++) dot(p, cx - r + rand() * 2 * r, cy + (rand() - 0.5) * r, r * 0.04);
  },
  // A leaf over the waves, the sun behind.
  environment(p) {
    const { ctx, cx, cy, r, rand } = p;
    ctx.beginPath();
    ctx.arc(cx + r * 0.35, cy - r * 0.25, r * 0.32, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const y = cy + r * (0.35 + i * 0.18);
      for (let k = 0; k <= 40; k++) {
        const x = cx - r + (2 * r * k) / 40;
        const yy = y + Math.sin(k * 0.55 + i + rand() * 0.2) * r * 0.05;
        if (k === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // The leaf.
    const lx = cx - r * 0.3;
    const ly = cy;
    ctx.beginPath();
    ctx.moveTo(lx - r * 0.45, ly + r * 0.2);
    ctx.quadraticCurveTo(lx - r * 0.2, ly - r * 0.65, lx + r * 0.45, ly - r * 0.5);
    ctx.quadraticCurveTo(lx + r * 0.2, ly + r * 0.25, lx - r * 0.45, ly + r * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(lx - r * 0.45, ly + r * 0.2);
    ctx.lineTo(lx + r * 0.3, ly - r * 0.42);
    ctx.stroke();
    if (p.future) {
      ctx.globalAlpha = 0.5;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + r * 0.35 + Math.cos(a) * r * 0.4, cy - r * 0.25 + Math.sin(a) * r * 0.4);
        ctx.lineTo(cx + r * 0.35 + Math.cos(a) * r * 0.52, cy - r * 0.25 + Math.sin(a) * r * 0.52);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  },
  // A light bulb and a gear.
  future(p) {
    const { ctx, cx, cy, r, rand } = p;
    const bx = cx - r * 0.25;
    ctx.beginPath();
    ctx.arc(bx, cy - r * 0.2, r * 0.42, Math.PI * 0.8, Math.PI * 2.2);
    ctx.lineTo(bx + r * 0.16, cy + r * 0.45);
    ctx.lineTo(bx - r * 0.16, cy + r * 0.45);
    ctx.closePath();
    ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(bx - r * 0.16, cy + r * (0.53 + i * 0.08));
      ctx.lineTo(bx + r * 0.16, cy + r * (0.53 + i * 0.08));
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(bx - r * 0.1, cy + r * 0.1);
    ctx.lineTo(bx - r * 0.05, cy - r * 0.25);
    ctx.lineTo(bx + r * 0.05, cy - r * 0.05);
    ctx.lineTo(bx + r * 0.1, cy - r * 0.35);
    ctx.stroke();
    // The gear.
    const gx = cx + r * 0.55;
    const gy = cy + r * 0.2;
    const teeth = 8 + Math.floor(rand() * 3);
    ctx.beginPath();
    for (let i = 0; i <= teeth * 2; i++) {
      const a = (i / (teeth * 2)) * Math.PI * 2;
      const rr = i % 2 ? r * 0.3 : r * 0.36;
      const x = gx + Math.cos(a) * rr;
      const y = gy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gx, gy, r * 0.12, 0, Math.PI * 2);
    ctx.stroke();
    if (p.future) for (let i = 0; i < 6; i++) dot(p, bx + (rand() - 0.5) * r * 1.2, cy - r * 0.7 - rand() * r * 0.2, r * 0.025);
  },
  // A circle of people holding hands around an open book.
  humanity(p) {
    const { ctx, cx, cy, r, rand } = p;
    const n = (p.future ? 9 : 7) + Math.floor(rand() * 2);
    const ring = r * 0.78;
    const heads: [number, number][] = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      heads.push([cx + Math.cos(a) * ring, cy + Math.sin(a) * ring]);
    }
    // The arms: each person joined to the next.
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(cx, cy, ring * 0.82, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    for (const [x, y] of heads) dot(p, x, y, r * 0.075);
    // The open book: two pages and a spine.
    const bw = r * 0.34;
    const bh = r * 0.26;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + bh * 0.5);
      ctx.quadraticCurveTo(cx + side * bw * 0.5, cy + bh * 0.3, cx + side * bw, cy + bh * 0.45);
      ctx.lineTo(cx + side * bw, cy - bh * 0.5);
      ctx.quadraticCurveTo(cx + side * bw * 0.5, cy - bh * 0.7, cx, cy - bh * 0.5);
      ctx.closePath();
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(cx, cy - bh * 0.5);
    ctx.lineTo(cx, cy + bh * 0.5);
    ctx.stroke();
    if (p.future) {
      ctx.globalAlpha = 0.5;
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i - 2) * 0.32;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * bh * 0.8, cy - bh * 0.2 + Math.sin(a) * bh * 0.8);
        ctx.lineTo(cx + Math.cos(a) * bh * 1.3, cy - bh * 0.2 + Math.sin(a) * bh * 1.3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  },
};

function hash(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) % 2147483646 || 1;
}

/** Draws the piece's picture onto the whole of `ctx`'s canvas. */
export function drawPieceArt(ctx: CanvasRenderingContext2D, piece: HallPiece, o: ArtOptions) {
  const { width: w, height: h } = ctx.canvas;
  const future = piece.kind === "futur" || !!o.in2046;
  const s = Math.min(w, h * 1.33);
  // The light comes from the start side, as on the homepage stage.
  const lx = o.rtl ? w * 0.78 : w * 0.22;

  // The ground: Gallery Black, a warm bronze pool behind the piece (cooler Porcelain in 2046).
  ctx.fillStyle = C.black;
  ctx.fillRect(0, 0, w, h);
  if (o.photo) drawPhoto(ctx, o.photo);
  else drawEmblem(ctx, piece, o, future, s, lx);

  // The year (in 2046 view: 2046): Inter 600, orange for everything 2026–2046. Over a picture: smaller, at its foot.
  const year = String(o.in2046 ? 2046 : piece.year);
  const ys = Math.round(s * (o.photo ? 0.085 : 0.12));
  drawYearAndTag(ctx, piece, o, future, year, ys, h * (o.photo ? 0.93 : 0.87), s);
}

/** The picture, cropped to fill the canvas (centred), with a shade at its foot for the year. */
function drawPhoto(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const { width: w, height: h } = ctx.canvas;
  const k = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * k;
  const dh = img.naturalHeight * k;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
  const shade = ctx.createLinearGradient(0, h * 0.62, 0, h);
  shade.addColorStop(0, "rgba(0,0,0,0)");
  shade.addColorStop(1, "rgba(0,0,0,.85)");
  ctx.fillStyle = shade;
  ctx.fillRect(0, h * 0.62, w, h * 0.38);
}

/** The drawing made in code: the bronze pool and the hall's emblem. */
function drawEmblem(ctx: CanvasRenderingContext2D, piece: HallPiece, o: ArtOptions, future: boolean, s: number, lx: number) {
  const { width: w, height: h } = ctx.canvas;
  const pool = ctx.createRadialGradient(lx, h * 0.3, 0, w * 0.5, h * 0.45, Math.max(w, h) * 0.62);
  pool.addColorStop(0, o.in2046 ? "rgba(245,245,247,.16)" : "rgba(201,154,91,.26)");
  pool.addColorStop(0.45, o.in2046 ? "rgba(245,245,247,.05)" : "rgba(201,154,91,.08)");
  pool.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = pool;
  ctx.fillRect(0, 0, w, h);

  // The emblem: Porcelain where the light falls, bronze, then melting into the black.
  const stroke = ctx.createLinearGradient(lx, h * 0.15, w - lx, h * 0.75);
  stroke.addColorStop(0, C.porcelain);
  stroke.addColorStop(0.5, o.in2046 ? "#c8c8cc" : C.bronze);
  stroke.addColorStop(1, o.in2046 ? C.steel : "#6b5030");
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.lineWidth = Math.max(1.5, s * 0.0045);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = o.in2046 ? "rgba(245,245,247,.35)" : "rgba(201,154,91,.45)";
  ctx.shadowBlur = s * 0.02;
  const rand = seeded(hash(piece.id + (o.in2046 ? ":2046" : "")));
  emblems[piece.hall]({ ctx, cx: w * 0.5, cy: h * 0.42, r: s * 0.24, rand, future });
  ctx.restore();
}

function drawYearAndTag(ctx: CanvasRenderingContext2D, piece: HallPiece, o: ArtOptions, future: boolean, year: string, ys: number, yBase: number, s: number) {
  const { width: w } = ctx.canvas;
  ctx.font = `600 ${ys}px ${o.fonts.year}`;
  ctx.direction = "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = future ? C.orange : C.porcelain;
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${-ys * 0.015}px`;
  ctx.fillText(year, w / 2, yBase);
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";

  // The tag, in the top start corner, as the site's badge (§6.13): 5px corners, never uppercase.
  const ts = Math.round(s * 0.034);
  const pad = s * 0.05;
  ctx.font = `600 ${ts}px ${o.fonts.text}`;
  ctx.direction = o.rtl ? "rtl" : "ltr";
  const tw = ctx.measureText(o.tag).width + ts * 1.1;
  const th = ts * 1.9;
  const tx = o.rtl ? w - pad - tw : pad;
  const ty = pad;
  const r = Math.max(2, ts * 0.32);
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, th, r);
  if (piece.kind === "futur") {
    ctx.fillStyle = C.burnt;
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(0,0,0,.6)";
    ctx.fill();
    ctx.strokeStyle = C.graphite;
    ctx.lineWidth = Math.max(1, s * 0.0022);
    ctx.stroke();
  }
  ctx.fillStyle = piece.kind === "futur" ? C.orange : C.porcelain;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(o.tag, tx + tw / 2, ty + th / 2 + ts * 0.04);
}

/** The label under a vitrine (DESIGN1 §6.10 top line): a charcoal plate, the year, then the title in Porcelain. */
export function drawPlate(ctx: CanvasRenderingContext2D, piece: HallPiece, fonts: Fonts, rtl: boolean) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = C.stage;
  ctx.fillRect(0, 0, w, h);
  // The only separator DESIGN1 allows: a hairline at the top.
  ctx.fillStyle = "rgba(245,245,247,.12)";
  ctx.fillRect(0, 0, w, Math.max(2, h * 0.012));

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const yearSize = h * 0.26;
  ctx.direction = "ltr";
  ctx.font = `600 ${yearSize}px ${fonts.year}`;
  ctx.fillStyle = piece.kind === "futur" ? C.orange : C.steel;
  ctx.fillText(String(piece.year), w / 2, h * 0.3);
  ctx.direction = rtl ? "rtl" : "ltr";
  let size = h * 0.3;
  ctx.font = `600 ${size}px ${fonts.display}`;
  while (ctx.measureText(piece.title).width > w * 0.9 && size > 10) {
    size -= 1;
    ctx.font = `600 ${size}px ${fonts.display}`;
  }
  ctx.fillStyle = C.porcelain;
  ctx.fillText(piece.title, w / 2, h * 0.68);
}
