"use client";

import { useState } from "react";

import type { InsoliteTexts, ItemId } from "../../i18n/types";

/** Ce que le cabinet affiche de chaque cartel (préparé par la page, côté serveur). */
export type CabinetPiece = {
  id: ItemId;
  /** Numéro affiché : « 01 » à « 07 ». */
  num: string;
  year: number;
  title: string;
  place: string;
  surprise: string;
  /** Ce que montre l'objet en 3D. */
  object: string;
};

/**
 * Le cabinet des curiosités (exigences 8, 15, 18).
 *
 * La liste de boutons est le chemin principal : clavier, lecteur d'écran,
 * et visiteurs sans 3D. Choisir un bouton ouvre le petit cartel ; le lien
 * « Lire le cartel complet » descend jusqu'au cartel HTML de la page.
 */
export function CabinetSection({
  pieces,
  t,
  surpriseLabel,
}: {
  pieces: CabinetPiece[];
  t: InsoliteTexts["cabinet"];
  surpriseLabel: string;
}) {
  const [selected, setSelected] = useState<ItemId | null>(null);
  const [announce, setAnnounce] = useState("");
  const piece = pieces.find((p) => p.id === selected) ?? null;

  const choose = (id: ItemId) => {
    const p = pieces.find((x) => x.id === id);
    if (!p) return;
    setSelected(id);
    setAnnounce(t.announce.replace("{title}", p.title).replace("{year}", String(p.year)));
  };

  const overview = () => {
    setSelected(null);
    setAnnounce(t.overviewAnnounce);
  };

  return (
    <section aria-labelledby="cabinet-titre" className="mt-[clamp(3rem,6vw,5rem)] border-t border-gold/20 pt-[clamp(2rem,4vw,3.5rem)]">
      <h2 id="cabinet-titre" className="type-hall-title text-balance text-ivory">
        {t.heading}
      </h2>
      <p className="type-body mt-4 max-w-[40rem] text-ivory-dim">{t.intro}</p>
      <p className="type-small mt-3 max-w-[40rem] text-muted">{t.hint}</p>

      <div className="mt-8 grid gap-6">
        {/* Le petit cartel de la vitrine choisie. */}
        <div id="cabinet-cartel" className="glass-panel rounded-[1.25rem] p-[clamp(1.25rem,2.5vw,2rem)]">
          {piece ? (
            <>
              <p className="type-small flex flex-wrap items-baseline gap-x-3 gap-y-1 text-muted">
                <span aria-hidden className="font-latin text-gold">
                  {piece.num}
                </span>
                <span className="font-latin text-gold-light">{piece.year}</span>
                <span aria-hidden>·</span>
                <span>{piece.place}</span>
              </p>
              <h3 className="type-tagline mt-3 text-balance text-ivory">{piece.title}</h3>
              <p className="type-small mt-3 text-muted italic">{piece.object}</p>
              <div className="mt-5 border-s border-gold/50 ps-4">
                <p className="type-eyebrow text-gold">{surpriseLabel}</p>
                <p className="type-body mt-3 text-ivory">{piece.surprise}</p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a
                  href={`#cartel-${piece.id}`}
                  className="type-ui text-gold-light underline decoration-gold/50 underline-offset-4 hover:decoration-gold-light"
                >
                  {t.readCartel}
                  <span className="sr-only"> : {piece.title}</span>
                </a>
                <button type="button" onClick={overview} className="nav-link underline decoration-gold/40 underline-offset-4">
                  {t.overview}
                </button>
              </div>
            </>
          ) : (
            <p className="type-body text-muted">{t.choose}</p>
          )}
        </div>
      </div>

      {/* Les sept vitrines, dans l'ordre chronologique : le même choix que dans la scène. */}
      <ul aria-label={t.listLabel} className="mt-6 flex flex-wrap gap-2.5">
        {pieces.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              aria-pressed={selected === p.id}
              aria-controls="cabinet-cartel"
              onClick={() => choose(p.id)}
              className="type-ui flex items-baseline gap-2 rounded-full border border-gold/45 px-4 py-2 text-start text-ivory transition-colors hover:border-gold-light aria-pressed:border-gold-light aria-pressed:bg-gold/15 aria-pressed:text-gold-light"
            >
              <span aria-hidden className="font-latin text-gold">
                {p.num}
              </span>
              <span>{p.title}</span>
              <span className="font-latin text-muted">{p.year}</span>
            </button>
          </li>
        ))}
      </ul>

      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
    </section>
  );
}
