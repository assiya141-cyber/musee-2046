"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import type { InsoliteTexts, ItemId } from "../../i18n/types";

/** three.js n'est chargé que dans le navigateur, après le texte. */
const CabinetCanvas = dynamic(() => import("./cabinet-canvas").then((m) => m.CabinetCanvas), { ssr: false });

/** Si WebGL manque ou si la scène plante : la scène disparaît, le reste de la page demeure. */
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
 * Le haut de la page : le cabinet des curiosités en 3D, plein écran, avec le
 * titre de la page posé dessus ; juste dessous, les sept boutons et le
 * petit cartel (exigences 8, 15, 18).
 *
 * La liste de boutons est le chemin principal : clavier, lecteur d'écran,
 * et visiteurs sans 3D. Choisir un bouton ou un objet ouvre le petit
 * cartel ; « Lire le cartel complet » descend jusqu'au cartel HTML.
 */
export function CabinetSection({
  hero,
  pieces,
  t,
  surpriseLabel,
  rtl,
}: {
  hero: { eyebrow: string; title: string; intro: string };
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
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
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
    <>
      {/* La scène plein écran, et le titre de la page par-dessus. */}
      <section aria-labelledby="page-titre" className={`relative w-full overflow-hidden ${failed ? "" : "h-[85svh] min-h-[32rem]"}`}>
        {failed ? null : (
          <>
            <div ref={frame} role="img" aria-label={t.sceneLabel} className="absolute inset-0 bg-abyss">
              {onClient && (
                <SceneBoundary onFail={() => setFailed(true)}>
                  <CabinetCanvas active={onScreen} still={still} rtl={rtl} objects={objects} selected={selected} onPick={choose} />
                </SceneBoundary>
              )}
            </div>
            {/* La nuit tombe côté texte et en bas, comme sur l'accueil : le titre reste lisible. */}
            <div aria-hidden className="hero-shade pointer-events-none absolute inset-0" />
          </>
        )}
        {/* Le texte laisse passer la souris et le doigt vers la scène. */}
        <div className="pointer-events-none relative flex h-full flex-col justify-end">
          <header className="wrap pt-[clamp(3rem,7vw,6rem)] pb-[clamp(2rem,7svh,4.5rem)] max-lg:bg-linear-to-t max-lg:from-abyss/85 max-lg:via-abyss/60 max-lg:to-transparent">
            <div className="max-w-[36rem]">
              <p className="type-eyebrow text-gold">{hero.eyebrow}</p>
              <h1 id="page-titre" className="type-section mt-5 text-balance text-ivory-sheen">
                {hero.title}
              </h1>
              <p className="type-lead mt-6 text-ivory">{hero.intro}</p>
            </div>
          </header>
        </div>
      </section>

      {/* Juste sous la scène : les sept vitrines et le petit cartel. */}
      <section aria-labelledby="cabinet-titre" className="wrap pt-[clamp(1.75rem,3.5vw,3rem)]">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,26rem)]">
          <div>
            <h2 id="cabinet-titre" className="type-hall-title text-balance text-ivory">
              {t.heading}
            </h2>
            <p className="type-small mt-3 max-w-[40rem] text-muted">{t.hint}</p>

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
          </div>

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

        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
      </section>
    </>
  );
}
