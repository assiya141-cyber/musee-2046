"use client";

import { useEffect, type RefObject } from "react";

import { globeMotion } from "@/components/globe/globe-motion";

import { landingCircle } from "./room-frame";

/**
 * The journey's landing in the hall (Option A), driven from this page only:
 * the journey's files are not touched.
 *
 * While the tunnel opens ("arrive"), this reports a moving target to the
 * journey (globeMotion.screens.dome) so its Earth rises out of the tunnel,
 * passes up through the dome and shrinks into a point of light above the
 * central pier, where the scene keeps a star. Reporting it after the
 * landing is also what lets the journey end on time.
 */

const T = { ARRIVE: 7400, LAND: 8600 } as const;
const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;
const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/**
 * Where the travelling Earth should be at the journey's landing progress
 * `k` (0 → 1, the journey's own easing): out of the tunnel's light in the
 * middle, growing as it comes towards us and rises; then up past the dome,
 * shrinking into the point of light.
 */
function earthPath(k: number, w: number, h: number) {
  const star = landingCircle(w, h);
  const big = Math.min(h * 0.1, w * 0.16);
  // In time (u), not in the journey's eased progress, which runs ahead early:
  // the rise and the fade into the sky take the whole landing.
  const u = 1 - Math.cbrt(1 - Math.min(1, Math.max(0, k)));
  const rise = smooth(0, 0.3, u);
  const away = smooth(0.25, 1, u);
  const y1 = h * 0.5 + (h * 0.34 - h * 0.5) * rise;
  const r1 = 2 * (big / 2) ** rise;
  return {
    x: w / 2,
    y: y1 + (star.y - y1) * away,
    r: r1 * (star.r / r1) ** away,
  };
}

/**
 * The target to report so that the journey, which draws its Earth from the
 * middle of the screen (2 px) towards the target by `k`, draws it on
 * earthPath: the inverse of its interpolation.
 */
function targetFor(k: number, w: number, h: number) {
  const want = earthPath(k, w, h);
  if (k >= 0.999) return want;
  const kk = Math.max(k, 0.04);
  const r = 2 * Math.max(want.r / 2, 1) ** (1 / kk);
  return {
    x: w / 2 + (want.x - w / 2) / kk,
    y: h / 2 + (want.y - h / 2) / kk,
    r: Math.min(r, 1e7),
  };
}

export function useJourneyLanding(host: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const html = document.documentElement;
    let raf = 0;
    let arriveAt = -1;
    const report = () => {
      raf = 0;
      const phase = html.dataset.journey;
      if (!phase) {
        arriveAt = -1;
        return;
      }
      if (phase === "arrive") {
        const now = performance.now();
        if (arriveAt < 0) arriveAt = now;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const landed = !("journeyDome" in html.dataset);
        const k = landed ? 1 : easeOutCubic(Math.min(1, (now - arriveAt) / (T.LAND - T.ARRIVE)));
        // Landed: exactly on the scene's star, wherever the hall sits.
        const box = host.current?.getBoundingClientRect();
        let target = targetFor(k, w, h);
        if (k >= 1 && box) {
          const star = landingCircle(box.width, box.height);
          target = { x: box.left + star.x, y: box.top + star.y, r: star.r };
        }
        globeMotion.screens.dome = { ...target, at: now };
      }
      raf = requestAnimationFrame(report);
    };
    const watch = () => {
      if (html.dataset.journey === "arrive" && arriveAt < 0) arriveAt = performance.now();
      if (html.dataset.journey && !raf) raf = requestAnimationFrame(report);
    };
    watch();
    const observer = new MutationObserver(watch);
    observer.observe(html, { attributes: true, attributeFilter: ["data-journey"] });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [host]);
}
