"use client";

import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import * as THREE from "three";

import { HallVisual } from "@/components/hall-visuals";
import type { HallId } from "@/i18n/types";

/**
 * The rotunda's displays show each hall's emblem: the same line drawing as
 * on the homepage (hall-visuals.tsx), lit in bronze on black (DESIGN1:
 * the piece is the star, bronze is light falling on it).
 *
 * The 3D hall can be built before the rotunda page is on screen
 * (room-runtime builds it ahead), so the emblem is drawn from its own small
 * React render, never read from the page.
 */

/** The texture: 4:3, like every display's picture panel (exhibits.tsx). */
const W = 1600;
const H = 1200;
/** The drawing's width in the panel, as on the homepage's hall cards (72%). */
const DRAWING = 0.72;
/** Lines a little bolder than on the homepage: the display is seen smaller and from afar. */
const STROKE_BOOST = 1.5;
/**
 * The drawing's line gradient, lit in Bronze Light (#c99a5b) from above
 * (DESIGN1 §2.4: bronze is the light on the pieces of the 3D scenes; the
 * homepage draws the same lines in porcelain with a bronze glow).
 */
const BRONZE_STOPS = ["#e2c49a", "#c99a5b", "#9c7443"];
/** Read from the page's CSS (variables, color-mix) and written onto the copy, which leaves the page. */
const PROPS = ["stroke", "fill", "stop-color", "stop-opacity", "stroke-opacity", "fill-opacity", "opacity"] as const;

function paintBackground(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  // A soft bronze light behind the drawing (Bronze Light #c99a5b).
  const glow = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.42);
  glow.addColorStop(0, "rgba(201, 154, 91, 0.16)");
  glow.addColorStop(1, "rgba(201, 154, 91, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
}

/** The hall's emblem as a standalone SVG document, its colours resolved. Null if it cannot be drawn. */
function emblemMarkup(id: HallId): string | null {
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = "position:fixed;left:-10000px;top:0;width:160px;height:120px;overflow:hidden;pointer-events:none;";
  document.body.append(host);
  const root = createRoot(host);
  try {
    flushSync(() => root.render(<HallVisual id={id} uid={`rotonde-${id}`} />));
    const live = host.querySelector("svg");
    if (!live) return null;
    const copy = live.cloneNode(true) as SVGSVGElement;
    const liveNodes = [live, ...live.querySelectorAll("*")];
    const copyNodes = [copy, ...copy.querySelectorAll("*")] as (SVGElement | Element)[];
    liveNodes.forEach((node, i) => {
      const style = getComputedStyle(node);
      const target = copyNodes[i] as SVGElement;
      for (const prop of PROPS) {
        const value = style.getPropertyValue(prop);
        if (value) target.style.setProperty(prop, value);
      }
      const width = parseFloat(style.getPropertyValue("stroke-width"));
      if (Number.isFinite(width)) target.style.setProperty("stroke-width", String(width * STROKE_BOOST));
    });
    // Bronze light on the lines, and on the soft halo behind the drawing.
    copy.querySelectorAll(`#rotonde-${id}-stroke stop`).forEach((stop, i) => (stop as SVGElement).style.setProperty("stop-color", BRONZE_STOPS[i] ?? BRONZE_STOPS[1]));
    copy.querySelectorAll(`#rotonde-${id}-glow stop`).forEach((stop) => (stop as SVGElement).style.setProperty("stop-color", BRONZE_STOPS[1]));
    copy.removeAttribute("class");
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", String(Math.round(W * DRAWING)));
    copy.setAttribute("height", String(Math.round(W * DRAWING * 0.75)));
    return new XMLSerializer().serializeToString(copy);
  } finally {
    root.unmount();
    host.remove();
  }
}

/**
 * A black 4:3 texture at once; the emblem is drawn into it a moment later,
 * outside React's render, then `onReady` is called. On any failure the
 * texture stays black and `onReady` is still called: the hall's loading
 * screen must never wait forever.
 */
export function emblemTexture(id: HallId, onReady: () => void): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (ctx) paintBackground(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    onReady();
  };

  window.setTimeout(() => {
    let markup: string | null = null;
    try {
      markup = emblemMarkup(id);
    } catch {
      markup = null;
    }
    if (!markup || !ctx) {
      finish();
      return;
    }
    const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
    const image = new Image();
    image.onload = () => {
      const w = W * DRAWING;
      const h = w * 0.75;
      const x = (W - w) / 2;
      const y = (H - h) / 2;
      // A soft glow first (the homepage's drop-shadow), then the sharp lines.
      ctx.save();
      ctx.filter = "blur(14px)";
      ctx.globalAlpha = 0.6;
      ctx.drawImage(image, x, y, w, h);
      ctx.restore();
      ctx.drawImage(image, x, y, w, h);
      URL.revokeObjectURL(url);
      texture.needsUpdate = true;
      finish();
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      finish();
    };
    image.src = url;
  }, 0);

  return texture;
}
