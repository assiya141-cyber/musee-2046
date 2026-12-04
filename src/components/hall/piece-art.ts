import type { PieceHall } from "@/content/pieces";

import { seeded } from "../museum/scene/common";
import type { HallPiece } from "./corridor-layout";

/**
 * The picture of a piece, drawn in code (no stock image, no invented
 * photo): the hall's emblem in gold lines, varied per piece, its year in
 * the display serif and its tag (ARCHIVE, or SOUVENIR DU FUTUR in a dashed
 * frame). The same drawing fills the 3D vitrine and the card's 16:9 image,
 * so the visitor recognises it.
 *
 * `in2046`: the archive piece as it is in 2046 (the Time Lens and the
 * card's "Voir en 2046"): the same emblem under the Aurore sky.
 *
 * `photo`: when the piece has its AI-generated picture (piece-photos.ts),
 * the picture replaces the ground and the emblem; the year and the tag stay.
 * The drawing stays the fallback while the picture loads or if it fails.
 */

const C = {
  abyss: "#060f11",
  night: "#0a1a1d",
  teal: "#12292b",
  tealSoft: "#1d3b3d",
  space: "#060b17",
  gold: "#d4a35a",
  goldSoft: "#e9c98f",
  goldDeep: "#8a6a35",
  ivory: "#f4ede1",
  ice: "#d7e6f2",
  aurora: "#1c8c7a",
};

/** The site's faces, as next/font named them (read from the page's CSS variables). */
export function fontsOf(rtl: boolean) {
  const css = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  const serif = read("--font-cormorant", "Georgia, serif");
  return {
    /** Years and Latin display text: always Cormorant (as the wordmark). */
    year: serif,
    display: rtl ? `${read("--font-amiri", "serif")}, ${serif}` : serif,
    text: rtl ? `${read("--font-naskh", "serif")}, ${serif}` : serif,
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

/* ── Emblems: gold line drawings, one family per hall ─────────────────── */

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
  const inset = s * 0.035;

  if (o.photo) {
    drawPhoto(ctx, o.photo);
  } else {
    drawEmblem(ctx, piece, o, future, s, inset);
  }

  // The year (in 2046 view: 2046). Over a picture: smaller, at its foot, on a shade.
  const year = String(o.in2046 ? 2046 : piece.year);
  const ys = Math.round(s * (o.photo ? 0.085 : 0.13));
  const yBase = h * (o.photo ? 0.93 : 0.86);
  drawYearAndTag(ctx, piece, o, year, ys, yBase, s, inset);
}

/** The drawing made in code: the hall's night (or the Aurore sky of 2046), a thin gold rule, the emblem. */
function drawEmblem(ctx: CanvasRenderingContext2D, piece: HallPiece, o: ArtOptions, future: boolean, s: number, inset: number) {
  const { width: w, height: h } = ctx.canvas;

  // The ground: the hall's night, or the Aurore sky of 2046.
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.42, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
  if (o.in2046) {
    bg.addColorStop(0, "#0f4a44");
    bg.addColorStop(0.55, "#06201f");
    bg.addColorStop(1, C.space);
  } else if (piece.kind === "futur") {
    bg.addColorStop(0, "#14263a");
    bg.addColorStop(1, C.space);
  } else {
    bg.addColorStop(0, C.tealSoft);
    bg.addColorStop(1, C.abyss);
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // A thin inner gold rule.
  ctx.strokeStyle = `${C.gold}66`;
  ctx.lineWidth = Math.max(1, s * 0.002);
  ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);

  // The emblem.
  const stroke = ctx.createLinearGradient(0, h * 0.15, 0, h * 0.75);
  stroke.addColorStop(0, o.in2046 ? C.ice : C.goldSoft);
  stroke.addColorStop(0.6, o.in2046 ? "#7fe0c8" : C.gold);
  stroke.addColorStop(1, o.in2046 ? C.aurora : C.goldDeep);
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;
  ctx.lineWidth = Math.max(1.5, s * 0.0045);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = o.in2046 ? "rgba(154,242,204,.55)" : "rgba(233,201,143,.45)";
  ctx.shadowBlur = s * 0.02;
  const rand = seeded(hash(piece.id + (o.in2046 ? ":2046" : "")));
  emblems[piece.hall]({ ctx, cx: w * 0.5, cy: h * 0.42, r: s * 0.24, rand, future });
  ctx.restore();
}

/** The picture, cropped to fill the canvas (centred), with a shade at its foot for the year. */
function drawPhoto(ctx: CanvasRenderingContext2D, img: HTMLImageElement) {
  const { width: w, height: h } = ctx.canvas;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, w, h);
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

function drawYearAndTag(ctx: CanvasRenderingContext2D, piece: HallPiece, o: ArtOptions, year: string, ys: number, yBase: number, s: number, inset: number) {
  const { width: w, height: h } = ctx.canvas;
  ctx.font = `600 ${ys}px ${o.fonts.year}`;
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  const yg = o.photo ? ctx.createLinearGradient(0, yBase - ys, 0, yBase) : ctx.createLinearGradient(0, h * 0.78 - ys, 0, h * 0.8);
  yg.addColorStop(0, o.in2046 ? C.ice : C.goldSoft);
  yg.addColorStop(1, o.in2046 ? "#7fe0c8" : C.gold);
  ctx.fillStyle = yg;
  ctx.fillText(year, w / 2, yBase);

  // The tag, in the top start corner: solid for archive, dashed for a memory of the future.
  const ts = Math.round(s * 0.032);
  ctx.font = `600 ${ts}px ${o.fonts.text}`;
  ctx.direction = o.rtl ? "rtl" : "ltr";
  const label = o.rtl ? o.tag : o.tag.toUpperCase();
  const tw = ctx.measureText(label).width + ts * (o.rtl ? 1.4 : 1.6);
  const th = ts * 2;
  const tx = o.rtl ? w - inset * 2 - tw : inset * 2;
  const ty = inset * 2;
  ctx.save();
  ctx.strokeStyle = piece.kind === "futur" ? C.goldSoft : C.gold;
  ctx.lineWidth = Math.max(1, s * 0.0025);
  if (piece.kind === "futur") ctx.setLineDash([ts * 0.45, ts * 0.3]);
  ctx.fillStyle = "rgba(6,15,17,.55)";
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, th, th / 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = C.ivory;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Letter spacing for the Latin capitals only (never in Arabic).
  if (!o.rtl && "letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${ts * 0.14}px`;
  ctx.fillText(label, tx + tw / 2, ty + th / 2 + ts * 0.05);
  if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = "0px";
}

/** The brass plate under a vitrine: the year and the title, engraved. */
export function drawPlate(ctx: CanvasRenderingContext2D, piece: HallPiece, fonts: Fonts, rtl: boolean) {
  const { width: w, height: h } = ctx.canvas;
  const brass = ctx.createLinearGradient(0, 0, 0, h);
  brass.addColorStop(0, C.goldSoft);
  brass.addColorStop(0.45, C.gold);
  brass.addColorStop(1, C.goldDeep);
  ctx.fillStyle = brass;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = "rgba(6,15,17,.35)";
  ctx.lineWidth = 3;
  ctx.strokeRect(6, 6, w - 12, h - 12);

  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#1c1206";
  const yearSize = h * 0.36;
  ctx.font = `600 ${yearSize}px ${fonts.year}`;
  ctx.fillText(String(piece.year), w / 2, h * 0.33);
  let size = h * 0.3;
  ctx.font = `600 ${size}px ${fonts.display}`;
  while (ctx.measureText(piece.title).width > w * 0.9 && size > 10) {
    size -= 1;
    ctx.font = `600 ${size}px ${fonts.display}`;
  }
  ctx.fillText(piece.title, w / 2, h * 0.7);
}
