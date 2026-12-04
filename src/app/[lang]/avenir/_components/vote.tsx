"use client";

import Image, { type StaticImageData } from "next/image";

import type { Locale } from "@/i18n/config";

import type { SalleId } from "../../salles/data";
import { memories, memoryIdsBySdg, memoryToday, type Source } from "../data";
import type { AvenirText } from "../i18n/types";
import { ListenButton } from "./listen";
import { castVote, useAvenir } from "./store";

type Props = {
  t: AvenirText["vote"];
  locale: Locale;
  /** « Écouter : {title} » */
  listen: string;
  sdgSource: Source;
  /** Image de chaque salle (les photos des salles approuvées par l'équipe). */
  photos: Record<SalleId, StaticImageData>;
  /** Nom et lien de chaque salle. */
  salles: Record<SalleId, { title: string; href: string }>;
};

/** L'encadré « Ton choix » de l'en-tête : annoncé aux lecteurs d'écran dès le vote. */
export function VoteChoice({ t }: { t: AvenirText["vote"] }) {
  const { vote } = useAvenir();
  return (
    <div aria-live="polite" className="avenir-choice d1-tile p-6">
      <p className="d1-strong d1-steel">{t.yourChoice}</p>
      {vote ? (
        <>
          <p className="d1-label mt-2">{t.items[vote].title}</p>
          <p className="d1-strong d1-steel mt-1">
            {t.sdgLabel} <span className="d1-latin">{memories[vote].sdg}</span> · {t.sdgNames[memories[vote].sdg]}
          </p>
        </>
      ) : (
        <p className="d1-body d1-steel mt-2">{t.notChosen}</p>
      )}
    </div>
  );
}

/**
 * « Quel monde veux-tu en 2046 ? » : six souvenirs du futur, un par salle,
 * classés par numéro d'ODD. Chaque carte met côte à côte la vision de 2046
 * et un fait réel d'aujourd'hui, avec sa source (exigences 2, 11, 16).
 * Le vote reste sur l'appareil.
 */
export function Vote({ t, locale, listen, sdgSource, photos, salles }: Props) {
  const { vote } = useAvenir();

  return (
    <>
      {/* Ordre des ODD (1, 3, 7…) ; la grille suit le sens de lecture (de droite à gauche en arabe). */}
      <ul className="mt-14 grid auto-rows-fr grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {memoryIdsBySdg.map((id) => {
          const m = memories[id];
          const today = memoryToday[id];
          const item = t.items[id];
          const mine = vote === id;
          return (
            <li key={id} className="flex">
              <article data-mine={mine} className="avenir-card avenir-vote d1-reveal relative flex w-full flex-col overflow-hidden">
                {/* Bande basse et claire : la salle en petit, puis son nom */}
                <div className="avenir-strip flex items-center gap-3 py-3 ps-5 pe-16">
                  <span className="relative size-11 shrink-0 overflow-hidden rounded-[10px]">
                    <Image src={photos[id]} alt="" fill sizes="44px" className="object-cover" />
                  </span>
                  <a href={salles[id].href} className="d1-link d1-strong min-w-0">
                    {salles[id].title}
                  </a>
                </div>
                <ListenButton
                  locale={locale}
                  label={listen}
                  title={item.title}
                  text={[item.text, `${t.today}. ${item.today}`]}
                  className="avenir-card-listen"
                />

                <div className="flex flex-1 flex-col p-5">
                  <p className="flex flex-wrap gap-2">
                    <span className="d1-badge" data-kind="archive">
                      {t.sdgLabel} <span className="d1-latin">{m.sdg}</span>
                    </span>
                    <span className="d1-badge" data-kind="futur">
                      {t.futureBadge} · <span className="d1-latin">{m.year}</span>
                    </span>
                  </p>

                  <h3 className="d1-label avenir-card-title mt-3">{item.title}</h3>
                  <p className="d1-body d1-steel mt-2">{item.text}</p>

                  {/* Aujourd'hui : le fait réel, avec sa source */}
                  <div className="avenir-today mt-4 p-4">
                    <p>
                      <span className="d1-badge" data-kind="archive">
                        {t.today}
                      </span>
                    </p>
                    <p className="d1-body mt-2">
                      {item.today}{" "}
                      <a href={today.url} target="_blank" rel="noopener noreferrer" className="d1-link d1-strong whitespace-nowrap">
                        {t.source}
                        <span className="sr-only"> : {today.name}</span>
                      </a>
                    </p>
                  </div>

                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      aria-pressed={mine}
                      onClick={() => castVote(id)}
                      className={`${mine ? "d1-btn" : "d1-btn-outline"} d1-btn-sm`}
                    >
                      {mine && (
                        <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-3.5">
                          <path d="M3 8.5l3.2 3L13 4.5" />
                        </svg>
                      )}
                      {mine ? t.chosen : t.choose}
                      <span className="sr-only"> — {item.title}</span>
                    </button>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <p className="d1-body d1-steel mt-10 max-w-[65ch]">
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
