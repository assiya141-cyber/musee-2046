"use client";

import type { ReactNode } from "react";

import type { SalleId } from "../../salles/data";
import { memories, memoryIdsBySdg, type Source } from "../data";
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
      {/* Ordre des ODD (1, 3, 7…) ; la grille suit le sens de lecture (de droite à gauche en arabe). */}
      <ul className="mt-12 grid auto-rows-fr grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {memoryIdsBySdg.map((id) => {
          const m = memories[id];
          const item = t.items[id];
          const mine = vote === id;
          return (
            <li key={id} className="flex">
              <article
                className={`d1-media d1-reveal flex w-full flex-col p-5 ${mine ? "shadow-[inset_0_0_0_1px_var(--d1-porcelain)]!" : ""}`}
              >
                <div className="flex items-center gap-3">
                  <span>{icons[id]}</span>
                  <span className="d1-badge" data-kind="futur">
                    {t.futureBadge} <span className="d1-latin">{m.year}</span>
                  </span>
                  <span className="d1-strong d1-steel ms-auto">
                    {t.sdgLabel} <span className="d1-latin">{m.sdg}</span>
                  </span>
                </div>
                <h3 className="d1-label mt-4">{item.title}</h3>
                {/* Deux lignes d'information, pas plus : le souvenir, puis sa salle et sa source. */}
                <p className="d1-body d1-steel mt-2">{item.text}</p>
                <p className="d1-strong d1-steel mt-2">
                  <a href={salles[id].href} className="d1-link">
                    {salles[id].title}
                  </a>
                  {" · "}
                  <a href={m.source.url} target="_blank" rel="noopener noreferrer" className="d1-link">
                    {t.source}
                    <span className="sr-only"> : {m.source.name}</span>
                  </a>
                </p>
                <div className="mt-auto pt-5">
                  <button type="button" aria-pressed={mine} onClick={() => castVote(id)} className={`${mine ? "d1-btn" : "d1-btn-outline"} d1-btn-sm`}>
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
