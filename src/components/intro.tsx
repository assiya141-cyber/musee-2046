"use client";

import { useEffect, useRef, useState } from "react";

import type { Dictionary } from "@/i18n/types";

/**
 * The homepage's intro (reference/DESIGN.md §4.1): six seconds on the
 * abyss. A year counter races down from 2046 to 2026 with a light gold
 * glitch, then: « Vous revenez de 2046. Vos souvenirs s'effacent déjà… ».
 *
 * It plays once per visitor, never with reduced motion, and never without
 * JavaScript: an inline script in the layout sets `html[data-intro]` before
 * the first paint only when it should play (so the hero never flashes
 * first), and the CSS shows it only then. The visible "Passer" button, or
 * any key, ends it at once; it never takes the focus, and the page under it
 * stays in the document for screen readers.
 */

export const INTRO_KEY = "musee2046:intro";

const RACE = 3200;
const TEXT_AT = 3500;
const END = 6000;

export function Intro({ t }: { t: Dictionary["intro"] }) {
  const [year, setYear] = useState(2046);
  const [phase, setPhase] = useState<"race" | "text" | "done">("race");
  const skip = useRef<() => void>(() => {});

  useEffect(() => {
    const html = document.documentElement;
    if (!("intro" in html.dataset)) return;
    let raf = 0;
    let ended = false;
    const start = performance.now();
    const timers: number[] = [];

    const end = () => {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      try {
        localStorage.setItem(INTRO_KEY, "1");
      } catch {
        // Private mode: it may play again next time.
      }
      setPhase("done");
      window.setTimeout(() => delete html.dataset.intro, 650);
      window.removeEventListener("keydown", end);
    };

    // The years race down, faster and faster.
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / RACE);
      setYear(Math.round(2046 - 20 * k * k));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    timers.push(window.setTimeout(() => setPhase("text"), TEXT_AT));
    timers.push(window.setTimeout(end, END));
    window.addEventListener("keydown", end);
    skip.current = end;
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener("keydown", end);
    };
  }, []);

  return (
    <div className="intro" role="region" aria-label={t.label} data-done={phase === "done" ? "" : undefined}>
      <p aria-hidden className="intro-year" data-glitch={phase === "race" ? "" : undefined}>
        {year}
      </p>
      {phase !== "race" ? <p className="intro-text">{t.text}</p> : <p className="sr-only">{t.text}</p>}
      <button type="button" onClick={() => skip.current()} className="hall-corner intro-skip">
        {t.skip}
      </button>
    </div>
  );
}
