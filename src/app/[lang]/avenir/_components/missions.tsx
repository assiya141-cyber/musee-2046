"use client";

import { useRef, useState, type ReactNode } from "react";

import { missionIds, type MissionId } from "../data";
import type { AvenirText } from "../i18n/types";
import "./avenir.css";
import { chooseMission, useAvenir } from "./store";

type Props = {
  t: AvenirText["missions"];
  links: Record<MissionId, string>;
  icons: Record<MissionId, ReactNode>;
};

const link = "break-words text-gold-light underline underline-offset-4 hover:text-ivory";
const ghost = "type-ui rounded-full border border-gold/60 px-4 py-2 text-gold-light transition-colors hover:border-gold-light hover:text-ivory";

/** Une carte de mission : au clic, elle se retourne et montre 3 étapes et un lien. */
function MissionCard({ id, t, href, icon }: { id: MissionId; t: AvenirText["missions"]; href: string; icon: ReactNode }) {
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
    <li className="avenir-flip min-h-[19rem]">
      <div className="avenir-flip-inner" data-flipped={flipped}>
        <article inert={flipped} className="avenir-face avenir-front glass-card flex flex-col rounded-[1.1rem] p-5">
          <span className="text-gold">{icon}</span>
          <h3 className="type-card-title mt-4 text-ivory">{item.title}</h3>
          <p className="type-small mt-2 text-ivory-dim">{item.teaser}</p>
          {mine && <p className="type-eyebrow mt-3 text-gold">{t.chosen}</p>}
          <div className="mt-auto pt-4">
            <button ref={front} type="button" aria-expanded={flipped} onClick={() => turn(true)} className={ghost}>
              {t.flip}
              <span className="sr-only"> — {item.title}</span>
            </button>
          </div>
        </article>

        <article inert={!flipped} className="avenir-face avenir-back glass-panel flex flex-col rounded-[1.1rem] p-5">
          <h3 className="type-card-title text-ivory">{item.title}</h3>
          <p className="sr-only">{t.stepsLabel}</p>
          <ol className="type-small mt-3 grid gap-2 text-ivory-dim">
            {item.steps.map((step, i) => (
              <li key={i} className="flex gap-2.5">
                <span aria-hidden className="font-latin text-gold">
                  {i + 1}.
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="type-small mt-3">
            {t.linkLabel}{" "}
            <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
              {item.link}
            </a>
            {item.language && <span className="text-muted"> ({item.language})</span>}
          </p>
          <div className="mt-auto flex flex-wrap gap-2 pt-4">
            <button
              type="button"
              aria-pressed={mine}
              onClick={() => chooseMission(id)}
              className={mine ? "btn-gold" : ghost}
            >
              {mine ? t.chosen : t.choose}
            </button>
            <button ref={back} type="button" onClick={() => turn(false)} className="type-ui px-2 py-2 text-muted underline underline-offset-4 hover:text-ivory">
              {t.back}
            </button>
          </div>
        </article>
      </div>
    </li>
  );
}

/** « Choisissez votre mission » : des actions faisables aujourd'hui. */
export function Missions({ t, links, icons }: Props) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {missionIds.map((id) => (
        <MissionCard key={id} id={id} t={t} href={links[id]} icon={icons[id]} />
      ))}
    </ul>
  );
}
