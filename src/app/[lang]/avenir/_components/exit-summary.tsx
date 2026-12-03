"use client";

import { useState } from "react";

import type { AvenirText } from "../i18n/types";
import { useAvenir } from "./store";

type Props = {
  t: AvenirText["exit"];
  title: string;
  missionTitles: AvenirText["missions"]["items"];
  voteTitles: AvenirText["vote"]["items"];
};

/**
 * Récapitulatif de la visite (mission choisie, vote) lu sur l'appareil,
 * et bouton de partage. Les salles visitées ne sont pas enregistrées
 * ailleurs sur le site : elles ne sont donc pas affichées.
 */
export function ExitSummary({ t, title, missionTitles, voteTitles }: Props) {
  const { mission, vote } = useAvenir();
  const [message, setMessage] = useState("");

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, text: t.shareText, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setMessage(t.copied);
    } catch (e) {
      // Partage annulé par le visiteur : rien à signaler.
      if (e instanceof DOMException && e.name === "AbortError") return;
      setMessage(t.shareFailed);
    }
  };

  return (
    <div>
      <h3 className="type-eyebrow text-gold">{t.summaryHeading}</h3>
      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="glass-panel rounded-[1.1rem] p-5">
          <dt className="type-small text-muted">{t.mission}</dt>
          <dd className="type-card-title mt-1 text-ivory">{mission ? missionTitles[mission].title : t.none}</dd>
        </div>
        <div className="glass-panel rounded-[1.1rem] p-5">
          <dt className="type-small text-muted">{t.vote}</dt>
          <dd className="type-card-title mt-1 text-ivory">{vote ? voteTitles[vote].title : t.none}</dd>
        </div>
      </dl>
      <div className="mt-6 flex flex-wrap items-center gap-4">
        <button type="button" onClick={share} className="type-ui rounded-full border border-gold/60 px-5 py-3 text-gold-light transition-colors hover:border-gold-light hover:text-ivory">
          {t.share}
        </button>
        <p aria-live="polite" className="type-small text-muted">
          {message}
        </p>
      </div>
    </div>
  );
}
