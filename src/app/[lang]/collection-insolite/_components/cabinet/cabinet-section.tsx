"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";

import { ArrowIcon, MouseIcon } from "@/components/icons";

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
  /** L'essentiel : une phrase courte et simple. */
  essential: string;
  /** Ce que montre l'objet en 3D. */
  object: string;
};

/** La pièce mise en avant à l'arrivée. */
const FIRST: ItemId = "ingenuity";

/**
 * Le haut de la page (exigences 8, 15, 18) : à gauche (à droite en arabe)
 * le titre et l'introduction ; de l'autre côté, la scène 3D du cabinet.
 * Juste dessous, les sept boutons et le petit cartel de la pièce mise en
 * avant.
 *
 * Les boutons sont le chemin principal : clavier, lecteur d'écran, et
 * visiteurs sans 3D. Choisir un objet (bouton ou clic dans la scène)
 * l'avance dans la lumière et met le petit cartel à jour.
 */
export function CabinetSection({
  hero,
  pieces,
  t,
  essentialLabel,
}: {
  hero: { eyebrow: string; title: string; intro: string };
  pieces: CabinetPiece[];
  t: InsoliteTexts["cabinet"];
  essentialLabel: string;
}) {
  // L'ordre des places : la première est la place principale, les autres forment l'arc.
  const [order, setOrder] = useState<ItemId[]>(() => [FIRST, ...pieces.map((p) => p.id).filter((id) => id !== FIRST)]);
  const [announce, setAnnounce] = useState("");
  const [failed, setFailed] = useState(false);
  const current = order[0];
  const piece = pieces.find((p) => p.id === current) ?? pieces[0];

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
    // L'objet choisi prend la place principale ; l'ancienne pièce recule à sa place.
    setOrder((prev) => {
      const i = prev.indexOf(id);
      if (i <= 0) return prev;
      const next = [...prev];
      [next[0], next[i]] = [next[i], next[0]];
      return next;
    });
    setAnnounce(t.announce.replace("{title}", p.title).replace("{year}", String(p.year)));
  };

  return (
    <>
      {/* Le haut de la page : le texte d'un côté, la scène de l'autre. */}
      <section aria-labelledby="page-titre" className="wrap">
        <div className="grid items-center gap-x-[clamp(1.5rem,4vw,4rem)] gap-y-6 pt-[clamp(2rem,5vw,4rem)] lg:min-h-[78svh] lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)] lg:pt-0">
          <div className="max-w-[36rem]">
            <p className="type-eyebrow text-gold">{hero.eyebrow}</p>
            <h1 id="page-titre" className="type-section mt-5 text-balance text-ivory-sheen">
              {hero.title}
            </h1>
            <p className="type-lead mt-6 text-ivory-dim">{hero.intro}</p>
            <a href="#vitrine-titre" className="btn-gold mt-8">
              {t.explore}
              <ArrowIcon className="size-[1.1em] rotate-90" />
            </a>
          </div>

          {failed ? null : (
            <div ref={frame} role="img" aria-label={t.sceneLabel} className="relative h-[clamp(20rem,58svh,32rem)] lg:h-[min(76svh,44rem)]">
              {onClient && (
                <SceneBoundary onFail={() => setFailed(true)}>
                  <CabinetCanvas active={onScreen} still={still} order={order} onPick={choose} />
                </SceneBoundary>
              )}
            </div>
          )}
        </div>

        {/* Défiler pour explorer (même indicateur que sur l'accueil). */}
        <div className="flex justify-center pt-2 pb-4">
          <a
            href="#cabinet-titre"
            className="type-small flex flex-col items-center gap-[clamp(0.2rem,0.8svh,0.5rem)] text-ivory-dim transition-colors hover:text-gold-light"
          >
            <MouseIcon className="h-[clamp(1.4rem,3.2svh,1.9rem)] w-auto" />
            {t.scroll}
            <span aria-hidden className="h-[clamp(0.75rem,2.2svh,1.5rem)] w-px bg-ivory/50" />
          </a>
        </div>
      </section>

      {/* Juste dessous : les sept objets et le petit cartel de la pièce mise en avant. */}
      <section aria-labelledby="cabinet-titre" className="wrap scroll-mt-6 pt-[clamp(1.5rem,3vw,2.5rem)]">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,26rem)]">
          <div>
            <h2 id="cabinet-titre" className="type-hall-title text-balance text-ivory">
              {t.heading}
            </h2>
            <p className="type-small mt-3 max-w-[40rem] text-muted">{t.hint}</p>

            {/* Les sept objets, dans l'ordre chronologique : le même choix que dans la scène. */}
            <ul aria-label={t.listLabel} className="mt-6 flex flex-wrap gap-2.5">
              {pieces.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-pressed={current === p.id}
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

          {/* Le petit cartel de la pièce dans la lumière. */}
          <div id="cabinet-cartel" className="glass-panel self-start rounded-[1.25rem] p-[clamp(1.25rem,2.5vw,2rem)]">
            <p className="type-eyebrow text-gold">{t.inLight}</p>
            <p className="type-small mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-muted">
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
              <p className="type-eyebrow text-gold">{essentialLabel}</p>
              <p className="type-body mt-3 max-w-[65ch] text-ivory">{piece.essential}</p>
            </div>
            <a
              href={`#cartel-${piece.id}`}
              className="type-ui mt-6 inline-block text-gold-light underline decoration-gold/50 underline-offset-4 hover:decoration-gold-light"
            >
              {t.readCartel}
              <span className="sr-only"> : {piece.title}</span>
            </a>
          </div>
        </div>

        <p aria-live="polite" className="sr-only">
          {announce}
        </p>
      </section>
    </>
  );
}
