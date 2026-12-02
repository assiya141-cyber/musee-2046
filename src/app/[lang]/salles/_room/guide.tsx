"use client";

import { useState } from "react";

import type { RoomText } from "./types";
import { s } from "./classes";

/** Le robot de Lumen, au trait fin doré (même style que les icônes des salles). */
function Robot() {
  return (
    <svg
      viewBox="0 0 48 48"
      aria-hidden
      focusable="false"
      fill="none"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${s.float} size-14 shrink-0 text-gold`}
      stroke="currentColor"
    >
      <path d="M24 6v5" />
      <circle cx="24" cy="5" r="1.5" className="text-gold-light" />
      <rect x="11" y="11" width="26" height="19" rx="7" />
      <circle cx="19" cy="20.5" r="2" className="text-gold-light" />
      <circle cx="29" cy="20.5" r="2" className="text-gold-light" />
      <path d="M20 25.5c2.6 1.8 5.4 1.8 8 0" />
      <path d="M7 19v4M41 19v4" />
      <path d="M16 30l-2.5 11h21L32 30" />
      <path d="M20 41v2.5M28 41v2.5" />
    </svg>
  );
}

/** Lumen, voyageur revenu de 2046 : des questions prêtes à choisir, une réponse lue par les lecteurs d'écran. */
export function Guide({ heading, t }: { heading: string; t: RoomText["guide"] }) {
  const [current, setCurrent] = useState<number | null>(null);

  return (
    <section aria-labelledby="guide-titre" className="glass-panel flex flex-col gap-5 rounded-[1.25rem] p-[clamp(1.25rem,2vw,2rem)]">
      <div className="flex items-start gap-4">
        <Robot />
        <div>
          <h2 id="guide-titre" className="type-tagline text-balance text-ivory">
            {heading}
          </h2>
          <p className="type-body mt-2 text-ivory-dim">{t.intro}</p>
        </div>
      </div>

      <ul className="flex flex-wrap gap-2">
        {t.questions.map((item, i) => (
          <li key={item.q}>
            <button
              type="button"
              aria-pressed={current === i}
              onClick={() => setCurrent(i)}
              className="type-ui min-h-11 rounded-full border border-gold/50 px-4 py-2 text-start text-ivory transition-colors hover:border-gold hover:text-gold-light aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-abyss"
            >
              {item.q}
            </button>
          </li>
        ))}
      </ul>

      {/* Bulle de parole : la réponse du voyageur. */}
      <p aria-live="polite" className="type-body min-h-[5.5em] rounded-[0.9rem] rounded-ss-none border border-gold/30 bg-abyss/50 p-4 italic text-ivory">
        {current !== null && t.questions[current].a}
      </p>
    </section>
  );
}
