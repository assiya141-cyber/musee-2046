"use client";

import { useEffect, useState } from "react";

import "./avenir.css";

const FROM = 2046;
const TO = 2026;
const DURATION = 2400;
/** Position sur la frise : 0 % = 2046 (le futur aperçu), 100 % = 2026 (aujourd'hui), dans le sens de lecture. */
const at = (year: number) => ((FROM - year) / (FROM - TO)) * 100;

type Props = { label: string; text: string; now: string; seen: string };

/**
 * La frise du retour : de 2046 (le futur aperçu) à 2026 (« Tu es ici »).
 * Le repère glisse et l'année défile ; l'arrivée est marquée « Tu es ici ».
 * Décorative pour les lecteurs d'écran, qui lisent `text` à la place.
 * Avec « moins de mouvement », la frise est directement sur 2026.
 * Couleurs DESIGN1 : 2046 et le chemin parcouru depuis le futur en orange.
 */
export function HeroTimeline({ label, text, now, seen }: Props) {
  const [year, setYear] = useState(FROM);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = reduced ? 1 : Math.min(1, (t - start) / DURATION);
      const eased = 1 - Math.pow(1 - p, 3);
      setYear(Math.round(FROM - (FROM - TO) * eased));
      if (p < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const arrived = year === TO;

  return (
    <figure aria-label={label} className="w-full max-w-[34rem]">
      <p className="sr-only">{text}</p>
      <div aria-hidden>
        <p className={`d1-metric d1-latin text-center ${arrived ? "" : "d1-future"}`}>{year}</p>

        <div className="relative mx-6 mt-6 h-16">
          {/* La ligne du retour, 2046 → 2026 */}
          <div className="absolute inset-x-0 top-2 h-px bg-[var(--d1-graphite)]" />
          {/* Le chemin déjà parcouru depuis le futur */}
          <div className="absolute start-0 top-2 h-px -translate-y-px bg-[var(--d1-orange)]" style={{ width: `${at(year)}%` }} />

          {/* Départ : 2046, le futur aperçu */}
          <span className="absolute start-0 top-2 flex -translate-y-1/2 flex-col items-center ltr:-translate-x-1/2 rtl:translate-x-1/2">
            <span className="block size-2 rounded-full bg-[var(--d1-orange)]" />
          </span>
          <span className="d1-caption absolute start-0 top-6 text-start">
            <span className="d1-future d1-latin block font-semibold">{FROM}</span>
            <span className="d1-steel block">{seen}</span>
          </span>

          {/* Arrivée : 2026, « Tu es ici » */}
          <span className="absolute end-0 top-2 -translate-y-1/2 ltr:translate-x-1/2 rtl:-translate-x-1/2">
            <span className="block size-2 rounded-full bg-[var(--d1-steel)]" />
          </span>
          <span className="d1-caption absolute end-0 top-6 text-end">
            <span className="d1-latin block font-semibold">{TO}</span>
            <span className={`block transition-opacity duration-700 ${arrived ? "opacity-100" : "opacity-0"}`}>{now}</span>
          </span>

          {/* Le repère du voyageur */}
          <span
            className="absolute top-2 -translate-y-1/2 ltr:-translate-x-1/2 rtl:translate-x-1/2"
            style={{ insetInlineStart: `${at(year)}%` }}
          >
            <span className="block size-4 rounded-full border-2 border-[var(--d1-porcelain)] bg-[var(--d1-black)]" />
          </span>
        </div>
      </div>
    </figure>
  );
}
