"use client";

import type { ReactNode } from "react";

import type { SalleId } from "../../salles/data";
import { memories, memoryIds, type Source } from "../data";
import type { AvenirText } from "../i18n/types";
import { castVote, useAvenir } from "./store";

type Props = {
  t: AvenirText["vote"];
  sdgSource: Source;
  /** Icône de chaque salle (rendue côté serveur). */
  icons: Record<SalleId, ReactNode>;
  /** Nom et lien de chaque salle. */
  salles: Record<SalleId, { title: string; href: string }>;
};

/**
 * « Quel monde voulons-nous en 2046 ? » : six souvenirs du futur, un par salle.
 * Le visiteur vote ; le résultat (son monde de 2046 et l'ODD de l'ONU
 * correspondant) s'affiche tout de suite. Le vote reste sur l'appareil.
 * Cartes noires DESIGN1 (d1-media) sur la bande anthracite.
 */
export function Vote({ t, sdgSource, icons, salles }: Props) {
  const { vote } = useAvenir();
  const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

  return (
    <>
      <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {memoryIds.map((id) => {
          const m = memories[id];
          const item = t.items[id];
          const mine = vote === id;
          return (
            <li key={id}>
              <article
                className={`d1-media d1-reveal flex h-full flex-col p-7 ${mine ? "shadow-[inset_0_0_0_1px_var(--d1-porcelain)]!" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span>{icons[id]}</span>
                  <span className="d1-strong d1-steel">
                    {t.sdgLabel} <span className="d1-latin">{m.sdg}</span>
                  </span>
                </div>
                <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
                  <span className="d1-badge" data-kind="futur">
                    {t.futureBadge} <span className="d1-latin">{m.year}</span>
                  </span>
                  <a href={salles[id].href} className="d1-link d1-strong">
                    {salles[id].title}
                  </a>
                </p>
                <h3 className="d1-card-title mt-4">{item.title}</h3>
                <p className="d1-body d1-steel mt-3">{item.text}</p>
                <p className="d1-strong d1-steel mt-3">
                  {t.according}{" "}
                  <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="d1-link break-words">
                    {m.source.name}
                  </a>
                </p>
                <div className="mt-auto pt-6">
                  <button type="button" aria-pressed={mine} onClick={() => castVote(id)} className={`${mine ? "d1-btn" : "d1-btn-outline"} w-full`}>
                    {mine ? t.chosen : t.choose}
                    <span className="sr-only"> — {item.title}</span>
                  </button>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {/* Le résultat, annoncé aux lecteurs d'écran dès le vote */}
      <div aria-live="polite" className="mt-6">
        {vote && (
          <div className="d1-tile p-7">
            <h3 className="d1-label">{t.resultHeading}</h3>
            <p className="d1-body mt-2">
              {fill(t.result, { title: t.items[vote].title, sdg: memories[vote].sdg, name: t.sdgNames[memories[vote].sdg] })}
            </p>
          </div>
        )}
      </div>

      <p className="d1-body d1-steel mt-6 max-w-[65ch]">
        {t.sdgNote}{" "}
        <a href={sdgSource.url} target="_blank" rel="noopener noreferrer" className="d1-link">
          {sdgSource.name}
        </a>
        {" — "}
        {t.privacy}
      </p>
    </>
  );
}
