"use client";

import { useRef, useState, type ReactNode } from "react";

import type { Locale } from "@/i18n/config";

import { missionIds, type MissionId } from "../data";
import type { AvenirText } from "../i18n/types";
import "./avenir.css";
import { ListenButton } from "./listen";
import { chooseMission, useAvenir } from "./store";

type Props = {
  t: AvenirText["missions"];
  links: Record<MissionId, string>;
  icons: Record<MissionId, ReactNode>;
  locale: Locale;
  /** « Écouter : {title} » */
  listen: string;
};

/** Boutons et liens DESIGN1, comme sur l'accueil. */
const outline = "d1-btn-outline d1-btn-sm";

/** Une carte de mission : au clic, elle se retourne et montre 3 étapes et un lien. */
type CardProps = { id: MissionId; t: AvenirText["missions"]; href: string; icon: ReactNode; locale: Locale; listen: string };

function MissionCard({ id, t, href, icon, locale, listen }: CardProps) {
  const [flipped, setFlipped] = useState(false);
  const { mission } = useAvenir();
  const front = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const item = t.items[id];
  const mine = mission === id;

  // Le focus suit la face visible : le clavier ne se perd jamais sur la face cachée.
  const turn = (next: boolean) => {
    setFlipped(next);
    requestAnimationFrame(() => (next ? back : front).current?.focus());
  };

  return (
    <li className="avenir-flip d1-reveal min-h-[21rem]">
      <div className="avenir-flip-inner" data-flipped={flipped}>
        <article
          inert={flipped}
          data-mine={mine}
          className="avenir-face avenir-front avenir-card flex flex-col p-7"
        >
          <span>{icon}</span>
          <div className="mt-5 flex items-start gap-3">
            <h3 className="d1-label avenir-card-title flex-1">{item.title}</h3>
            <ListenButton locale={locale} label={listen} title={item.title} text={[item.teaser]} />
          </div>
          <p className="d1-body d1-steel mt-3">{item.teaser}</p>
          {mine && <p className="d1-label mt-4">{t.chosen}</p>}
          <div className="mt-auto pt-6">
            <button ref={front} type="button" aria-expanded={flipped} onClick={() => turn(true)} className={outline}>
              {t.flip}
              <span className="sr-only"> — {item.title}</span>
            </button>
          </div>
        </article>

        <article inert={!flipped} className="avenir-face avenir-back avenir-card flex flex-col p-7">
          <h3 className="d1-label avenir-card-title">{item.title}</h3>
          <p className="sr-only">{t.stepsLabel}</p>
          <ol className="d1-body d1-steel mt-4 grid gap-2">
            {item.steps.map((step, i) => (
              <li key={i} className="flex gap-2.5">
                <span aria-hidden className="d1-latin text-[var(--d1-porcelain)]">
                  {i + 1}.
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="d1-strong d1-steel mt-4">
            {t.linkLabel}{" "}
            <a href={href} target="_blank" rel="noopener noreferrer" className="d1-link break-words">
              {item.link}
            </a>
            {item.language && <span> ({item.language})</span>}
          </p>
          <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
            <button type="button" aria-pressed={mine} onClick={() => chooseMission(id)} className={mine ? "d1-btn d1-btn-sm" : outline}>
              {mine ? t.chosen : t.choose}
            </button>
            <button ref={back} type="button" onClick={() => turn(false)} className="d1-link d1-strong px-1 py-2">
              {t.back}
            </button>
          </div>
        </article>
      </div>
    </li>
  );
}

/** « Choisissez votre mission » : des actions faisables aujourd'hui. */
export function Missions({ t, links, icons, locale, listen }: Props) {
  return (
    <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {missionIds.map((id) => (
        <MissionCard key={id} id={id} t={t} href={links[id]} icon={icons[id]} locale={locale} listen={listen} />
      ))}
    </ul>
  );
}
