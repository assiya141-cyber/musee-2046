"use client";

import { useEffect, useRef, useState } from "react";

import type { CommonText } from "./i18n/types";
import type { GameItem } from "./types";

type Answer = GameItem["answer"];

/**
 * Jeu « Réel ou futur ? » : une carte à la fois, le visiteur devine, une
 * courte explication suit chaque réponse, puis le score s'affiche.
 * Le focus suit la partie (explication → carte suivante → score).
 */
export function Game({ t, items }: { t: CommonText["game"]; items: readonly GameItem[] }) {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const focusTarget = useRef<HTMLElement | null>(null);
  const [moved, setMoved] = useState(0);

  // Après chaque étape, le focus va sur le nouvel élément (et pas au début de la page).
  useEffect(() => {
    if (moved) focusTarget.current?.focus({ preventScroll: false });
  }, [moved]);

  const item = items[index];
  const last = index === items.length - 1;

  const choose = (a: Answer) => {
    if (answer) return;
    setAnswer(a);
    if (a === item.answer) setScore((v) => v + 1);
    setMoved((v) => v + 1);
  };
  const next = () => {
    if (last) setDone(true);
    else {
      setIndex((v) => v + 1);
      setAnswer(null);
    }
    setMoved((v) => v + 1);
  };
  const replay = () => {
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setDone(false);
    setMoved((v) => v + 1);
  };

  const verdict = score === items.length ? t.verdicts[2] : score >= 3 ? t.verdicts[1] : t.verdicts[0];
  const choice = (a: Answer) =>
    `type-ui min-h-12 flex-1 rounded-full border px-5 py-2.5 transition-colors disabled:cursor-default ${
      a === "real" ? "border-ice/70 text-ice hover:bg-ice/10" : "border-dashed border-gold/80 text-gold-light hover:bg-gold/10"
    } ${answer === a ? (a === "real" ? "bg-ice/15" : "bg-gold/15") : ""}`;
  const ref = (el: HTMLElement | null) => {
    focusTarget.current = el;
  };

  return (
    <section aria-labelledby="jeu-titre" className="glass-panel mx-auto max-w-[46rem] rounded-[1.25rem] p-[clamp(1.25rem,2.4vw,2.5rem)]">
      <h2 id="jeu-titre" className="type-hall-title text-balance text-ivory-sheen">
        {t.heading}
      </h2>
      <p className="type-body mt-3 text-muted">{t.intro}</p>

      {done ? (
        <div className="mt-6 grid gap-4">
          <p ref={ref} tabIndex={-1} className="type-lead text-ivory outline-none">
            {t.score}{" "}
            <strong className="font-latin text-gold-light">
              {score} / {items.length}
            </strong>
          </p>
          <p className="type-body text-ivory-dim">{verdict}</p>
          <button type="button" onClick={replay} className="btn-gold w-fit">
            {t.replay}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-5">
          {/* Progression : cinq petits points, et le texte pour les lecteurs d'écran. */}
          <div className="flex items-center gap-3">
            <p className="type-small text-muted">
              {t.card} <span className="font-latin">{index + 1}</span> {t.of} <span className="font-latin">{items.length}</span>
            </p>
            <ol aria-hidden className="flex gap-1.5">
              {items.map((_, i) => (
                <li key={i} className={`size-2 rounded-full ${i < index || (i === index && answer) ? "bg-gold" : i === index ? "bg-gold-light/60" : "bg-ivory/15"}`} />
              ))}
            </ol>
          </div>

          <blockquote
            ref={answer ? undefined : ref}
            tabIndex={-1}
            className="type-tagline rounded-[0.9rem] border border-gold/30 bg-abyss/40 p-[clamp(1rem,2vw,1.5rem)] text-balance text-ivory outline-none"
          >
            {item.statement}
          </blockquote>

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={() => choose("real")} disabled={answer !== null} aria-pressed={answer === "real"} className={choice("real")}>
              {t.real}
            </button>
            <button type="button" onClick={() => choose("future")} disabled={answer !== null} aria-pressed={answer === "future"} className={choice("future")}>
              {t.future}
            </button>
          </div>

          <div aria-live="polite">
            {answer && (
              <div className="grid gap-4">
                <p className="type-body text-ivory">
                  <strong className={answer === item.answer ? "text-gold-light" : "text-ice"}>{answer === item.answer ? t.right : t.wrong}</strong>{" "}
                  {item.explain}
                </p>
                <button ref={ref} type="button" onClick={next} className="btn-gold w-fit">
                  {last ? t.finish : t.next}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
