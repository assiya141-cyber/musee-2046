"use client";

import { useEffect, useState } from "react";

import "./avenir.css";

const FROM = 2046;
const TO = 2026;
const DURATION = 2400;
/** Position sur la frise (0 % = 2006, 100 % = 2046), dans le sens de lecture. */
const at = (year: number) => ((year - 2006) / 40) * 100;

type Props = { label: string; text: string; now: string };

/**
 * La frise du temps revient de 2046 à 2026 : le repère glisse et l'année
 * défile. Décorative pour les lecteurs d'écran, qui lisent `text` à la place.
 * Avec « moins de mouvement », la frise est directement sur 2026.
 * Couleurs DESIGN1 : le futur (2026 → 2046) en orange, comme la frise des salles.
 */
export function HeroTimeline({ label, text, now }: Props) {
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
    <figure aria-label={label} className="w-full max-w-[44rem]">
      <p className="sr-only">{text}</p>
      <div aria-hidden>
        <p className={`d1-metric d1-latin text-center ${arrived ? "" : "d1-future"}`}>{year}</p>

        <div className="relative mx-[1.25rem] mt-8 h-12">
          {/* La ligne du temps 2006 → 2046 */}
          <div className="absolute inset-x-0 top-1/2 h-px bg-[var(--d1-graphite)]" />
          {/* Le chemin parcouru en revenant de 2046 : le futur, en orange */}
          <div
            className="absolute top-1/2 end-0 h-px -translate-y-px bg-[var(--d1-orange)]"
            style={{ insetInlineStart: `${at(year)}%` }}
          />
          {[2006, 2026, 2046].map((y) => (
            <span key={y} className="absolute top-1/2 -translate-x-1/2 rtl:translate-x-1/2" style={{ insetInlineStart: `${at(y)}%` }}>
              <span className="block size-2 -translate-y-1/2 rounded-full bg-[var(--d1-steel)]" />
              <span className="d1-caption d1-steel d1-latin mt-2 block">{y}</span>
            </span>
          ))}
          {/* Le repère du voyageur */}
          <span
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2"
            style={{ insetInlineStart: `${at(year)}%` }}
          >
            <span className="block size-4 rounded-full border-2 border-[var(--d1-porcelain)] bg-[var(--d1-black)]" />
          </span>
        </div>

        <p className={`d1-strong mt-8 text-center transition-opacity duration-700 ${arrived ? "opacity-100" : "opacity-0"}`}>{now}</p>
      </div>
    </figure>
  );
}
