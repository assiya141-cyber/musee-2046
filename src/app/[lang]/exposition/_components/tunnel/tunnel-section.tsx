"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { useReducedMotion } from "@/app/[lang]/collection-insolite/_components/cabinet/scene-boundary";
import { ArrowIcon, MouseIcon } from "@/components/icons";

import type { ExpoTexts } from "../../i18n/types";
import { indexAt, PORTAL, stopS, TRACK_SVH } from "./layout";

/** Ce que la carte affiche d'une édition (préparé par la page, côté serveur). */
export type TunnelYear = {
  year: number;
  /** « 14e édition » (avec exposant), pour l'affichage. */
  edition: ReactNode;
  /** Le résumé du thème, ou le slogan officiel (2007, 2008). */
  body: ReactNode;
  /** « 1 308 participants ». */
  participants: string;
  /** Note sourcée (2020 : édition à distance). */
  note?: ReactNode;
  /** Phrase lue par les lecteurs d'écran après le choix de cette année. */
  announce: string;
};

/**
 * Le haut de la page (exigences 9, 15, 16, 17, 18) : le tunnel du temps.
 *
 * Avec mouvement : une piste de défilement d'environ cinq écrans. L'écran
 * reste collé en haut pendant que le visiteur défile ; la caméra avance
 * d'une colonne à l'autre et la carte de l'année s'affiche. Le titre (h1)
 * part avec le premier écran ; le portail 2026 arrive avec le dernier.
 *
 * Mouvement réduit : pas de piste. Le titre, la scène (vue fixe) et le
 * portail se suivent normalement ; les boutons choisissent l'année.
 *
 * La disposition dépend de la media query CSS (`motion-safe:`), pas de
 * JavaScript : la page ne saute pas à l'hydratation.
 *
 * Les boutons des années sont le chemin principal : clavier, lecteur
 * d'écran, et visiteurs sans 3D. La frise HTML, plus bas, reste la référence.
 */
export function TunnelSection({
  hero,
  years,
  portal,
  t,
}: {
  hero: { eyebrow: string; title: string; intro: string; banner: ReactNode };
  years: TunnelYear[];
  portal: { title: string; text: string; cta: string; href: string };
  t: ExpoTexts["tunnel"];
}) {
  const still = useReducedMotion();
  // -1 : l'entrée ; 0–18 : une année ; 19 : le portail 2026.
  const [index, setIndex] = useState(-1);
  const [announce, setAnnounce] = useState("");
  const track = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  /** Où en est le visiteur sur la piste (0 → 1). */
  const progress = () => {
    const el = track.current;
    if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
  };

  // Avec mouvement : c'est le défilement qui choisit l'année.
  useEffect(() => {
    if (still) return;
    const onScroll = () => setIndex(indexAt(progress()));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [still]);

  const choose = (i: number) => {
    setAnnounce(i === PORTAL ? portal.title : years[i].announce);
    if (still) {
      setIndex(i);
      if (i === PORTAL) portalRef.current?.scrollIntoView({ behavior: "instant", block: "center" });
      return;
    }
    // Avec mouvement : on défile jusqu'à l'arrêt de cette année ; la caméra suit.
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + stopS(i) * run, behavior: "smooth" });
  };

  const current = index >= 0 && index < PORTAL ? years[index] : null;

  return (
    <section aria-labelledby="page-titre" className="relative">
      <div ref={track} className="relative motion-safe:h-(--track)" style={{ ["--track" as string]: `${TRACK_SVH}svh` }}>
        {/* L'entrée : le titre et l'introduction (avec mouvement, ils partent avec le premier écran). */}
        <div className="wrap pointer-events-none relative z-10 motion-safe:absolute motion-safe:inset-x-0 motion-safe:top-0 motion-safe:flex motion-safe:h-svh motion-safe:flex-col motion-safe:justify-center motion-safe:pb-[clamp(5rem,14svh,9rem)]">
          <div className="pointer-events-auto max-w-[36rem] pt-[clamp(2rem,5vw,4rem)] motion-safe:pt-0">
            <p className="type-eyebrow text-gold">{hero.eyebrow}</p>
            <h1 id="page-titre" className="type-section mt-5 text-balance text-ivory-sheen">
              {hero.title}
            </h1>
            <p className="type-lead mt-6 text-ivory-dim">{hero.intro}</p>
            {hero.banner}
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-3">
              <span className="type-small hidden items-center gap-2 text-ivory-dim motion-safe:flex">
                <MouseIcon className="h-[1.5rem] w-auto" />
                {t.scroll}
              </span>
              <a href="#frise-titre" className="nav-link type-small">
                {t.skip}
              </a>
            </div>
          </div>
        </div>

        {/* L'écran du tunnel : la scène, la carte de l'année, les boutons. */}
        <div className="relative h-[clamp(28rem,85svh,46rem)] overflow-hidden motion-safe:sticky motion-safe:top-0 motion-safe:h-svh">
          <div className="wrap pointer-events-none relative flex h-full flex-col pb-[clamp(0.75rem,2svh,1.5rem)]">
            {/* La carte de l'année, côté fin de lecture. */}
            <div className="flex flex-1 items-end justify-end py-4 lg:items-center">
              {current && (
                <article
                  id="tunnel-carte"
                  aria-labelledby="tunnel-carte-titre"
                  className="glass-panel pointer-events-auto w-full max-w-[26rem] rounded-[1.25rem] p-[clamp(1rem,2.5vw,2rem)]"
                >
                  <h2 id="tunnel-carte-titre" className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-latin type-tagline text-gold-light">{current.year}</span>
                    <span className="type-small text-muted">{current.edition}</span>
                  </h2>
                  <div className="mt-3">{current.body}</div>
                  <p className="type-small mt-3 font-latin text-gold-light">{current.participants}</p>
                  {current.note}
                  <a
                    href={`#edition-${current.year}`}
                    className="type-ui mt-4 inline-block text-gold-light underline decoration-gold/50 underline-offset-4 hover:decoration-gold-light"
                  >
                    {t.seeInTimeline}
                    <span className="sr-only"> : {current.year}</span>
                  </a>
                </article>
              )}
            </div>

            {/* La légende du graphique et les boutons des années (même choix que le défilement). */}
            <div className="pointer-events-auto">
              <p className="type-small text-muted">{t.legend}</p>
              <ul aria-label={t.listLabel} className="mt-2 flex gap-1.5 overflow-x-auto pb-1 lg:flex-wrap lg:overflow-visible">
                {years.map((y, i) => (
                  <li key={y.year} className="shrink-0">
                    <YearButton label={y.year} pressed={index === i} onClick={() => choose(i)} />
                  </li>
                ))}
                <li className="shrink-0">
                  <YearButton label={2026} pressed={index === PORTAL} onClick={() => choose(PORTAL)} />
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Le portail 2026 (avec mouvement, il arrive avec le dernier écran). */}
        <div
          ref={portalRef}
          className="wrap pointer-events-none relative z-10 py-[clamp(2rem,5vw,4rem)] motion-safe:absolute motion-safe:inset-x-0 motion-safe:bottom-0 motion-safe:flex motion-safe:h-svh motion-safe:items-center motion-safe:justify-center motion-safe:pb-[clamp(6rem,16svh,10rem)]"
        >
          <div className="glass-panel pointer-events-auto max-w-[36rem] rounded-[1.25rem] p-[clamp(1.25rem,2.5vw,2.25rem)] text-center">
            <p className="type-eyebrow text-gold">{t.portalEyebrow}</p>
            <h2 className="type-hall-title mt-4 text-balance text-ivory">{portal.title}</h2>
            <p className="type-body mt-3 text-ivory-dim">{portal.text}</p>
            <Link href={portal.href} className="btn-gold mt-6">
              {portal.cta}
              <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
            </Link>
          </div>
        </div>
      </div>

      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
    </section>
  );
}

function YearButton({ label, pressed, onClick }: { label: number; pressed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-controls="tunnel-carte"
      onClick={onClick}
      className="type-ui font-latin rounded-full border border-gold/45 bg-night/70 px-3 py-1.5 text-ivory transition-colors hover:border-gold-light aria-pressed:border-gold-light aria-pressed:bg-gold/20 aria-pressed:text-gold-light"
    >
      {label}
    </button>
  );
}
