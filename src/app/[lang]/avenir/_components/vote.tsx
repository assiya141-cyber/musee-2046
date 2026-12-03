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

const link = "break-words text-gold-light underline underline-offset-4 hover:text-ivory";

/**
 * « Quel monde voulons-nous en 2046 ? » : six souvenirs du futur, un par salle.
 * Le visiteur vote ; le résultat (son monde de 2046 et l'ODD de l'ONU
 * correspondant) s'affiche tout de suite. Le vote reste sur l'appareil.
 */
export function Vote({ t, sdgSource, icons, salles }: Props) {
  const { vote } = useAvenir();
  const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));

  return (
    <>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {memoryIds.map((id) => {
          const m = memories[id];
          const item = t.items[id];
          const mine = vote === id;
          return (
            <li key={id}>
              <article
                className={`glass-card flex h-full flex-col rounded-[1.1rem] p-5 ${mine ? "border-gold-light! bg-teal-soft/60" : ""}`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="text-gold">{icons[id]}</span>
                  <span className="type-small rounded-full border border-gold/40 px-2.5 py-0.5 text-gold-light">
                    {t.sdgLabel} <span className="font-latin">{m.sdg}</span>
                  </span>
                </div>
                <p className="type-small mt-3 text-muted">
                  <a href={salles[id].href} className="underline-offset-4 hover:text-gold-light hover:underline">
                    {salles[id].title}
                  </a>
                  {" · "}
                  <span className="italic">{t.futureBadge}</span> <span className="font-latin">{m.year}</span>
                </p>
                <h3 className="type-card-title mt-2 text-ivory">{item.title}</h3>
                <p className="type-small mt-2 text-ivory-dim">{item.text}</p>
                <p className="type-small mt-2 text-muted">
                  {t.according}{" "}
                  <a href={m.source.url} target="_blank" rel="noopener noreferrer" className={link}>
                    {m.source.name}
                  </a>
                </p>
                <div className="mt-auto pt-4">
                  <button
                    type="button"
                    aria-pressed={mine}
                    onClick={() => castVote(id)}
                    className={
                      mine
                        ? "btn-gold w-full justify-center"
                        : "type-ui w-full rounded-full border border-gold/60 px-4 py-2.5 text-gold-light transition-colors hover:border-gold-light hover:text-ivory"
                    }
                  >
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
          <div className="glass-panel rounded-[1.1rem] p-5">
            <h3 className="type-eyebrow text-gold">{t.resultHeading}</h3>
            <p className="type-body mt-2 text-ivory">
              {fill(t.result, { title: t.items[vote].title, sdg: memories[vote].sdg, name: t.sdgNames[memories[vote].sdg] })}
            </p>
          </div>
        )}
      </div>

      <p className="type-small mt-5 max-w-[52rem] text-muted">
        {t.sdgNote}{" "}
        <a href={sdgSource.url} target="_blank" rel="noopener noreferrer" className={link}>
          {sdgSource.name}
        </a>
        {" — "}
        {t.privacy}
      </p>
    </>
  );
}
