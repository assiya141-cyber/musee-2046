"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import type { InsoliteTexts, ItemId } from "../../i18n/types";

/** three.js n'est chargé que dans le navigateur, après le texte. */
const CabinetCanvas = dynamic(() => import("./cabinet-canvas").then((m) => m.CabinetCanvas), { ssr: false });

/** Si WebGL manque ou si la scène plante : la scène disparaît, le reste de la section demeure. */
class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const noSubscription = () => () => {};
function subscribeMotion(onChange: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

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
  rtl,
}: {
  pieces: CabinetPiece[];
  t: InsoliteTexts["cabinet"];
  surpriseLabel: string;
  rtl: boolean;
}) {
  const [selected, setSelected] = useState<ItemId | null>(null);
  const [announce, setAnnounce] = useState("");
  const [failed, setFailed] = useState(false);
  const piece = pieces.find((p) => p.id === selected) ?? null;
  const objects = useMemo(() => pieces.map((p) => ({ id: p.id, num: p.num })), [pieces]);

  // Mouvement réduit (vrai sur le serveur : rien ne bouge avant d'en être sûr).
  const still = useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedQuery).matches, () => true);
  // Faux sur le serveur et pendant l'hydratation : la toile ne naît que dans le navigateur.
  const onClient = useSyncExternalStore(noSubscription, () => true, () => false);

  // La scène ne se dessine que lorsqu'elle est à l'écran.
  const frame = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(false);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { rootMargin: "200px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [failed]);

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

      <div className={`mt-8 grid gap-6 ${failed ? "" : "lg:grid-cols-[minmax(0,1fr)_minmax(18rem,24rem)]"}`}>
        {/* La scène 3D : son texte alternatif est sur le cadre, présent avant la scène. */}
        {failed ? null : (
          <div
            ref={frame}
            role="img"
            aria-label={t.sceneLabel}
            className="relative h-[clamp(18rem,55svh,34rem)] overflow-hidden rounded-[1.25rem] border border-gold/25 bg-abyss"
          >
            {onClient && (
              <SceneBoundary onFail={() => setFailed(true)}>
                <CabinetCanvas
                  active={onScreen}
                  still={still}
                  rtl={rtl}
                  objects={objects}
                  selected={selected}
                  onPick={choose}
                />
              </SceneBoundary>
            )}
          </div>
        )}

        {/* Le petit cartel de la vitrine choisie. */}
        <div id="cabinet-cartel" className="glass-panel self-start rounded-[1.25rem] p-[clamp(1.25rem,2.5vw,2rem)]">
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
