"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { SceneBoundary, useOnClient, useReducedMotion } from "@/app/[lang]/collection-insolite/_components/cabinet/scene-boundary";
import { ArrowIcon, MouseIcon } from "@/components/icons";

import type { ExpoTexts } from "../../i18n/types";
import { columnOf, indexAt, PORTAL, stopS, TRACK_SVH } from "./layout";
import type { TunnelBridge } from "./tunnel-scene";

/** three.js n'est chargé que dans le navigateur, après le texte. */
const TunnelCanvas = dynamic(() => import("./tunnel-canvas").then((m) => m.TunnelCanvas), { ssr: false });

/** Ce que la carte affiche d'une édition (préparé par la page, côté serveur). */
export type TunnelYear = {
  year: number;
  /** Nombre de participants : la hauteur de la colonne. */
  count: number;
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
  rtl,
  t,
}: {
  hero: { eyebrow: string; title: string; intro: string; banner: ReactNode };
  years: TunnelYear[];
  portal: { title: string; text: string; cta: string; href: string };
  /** Arabe : les colonnes commencent à droite. */
  rtl: boolean;
  t: ExpoTexts["tunnel"];
}) {
  const still = useReducedMotion();
  const onClient = useOnClient();
  const [failed, setFailed] = useState(false);
  /** Partagé avec la scène : où en est le visiteur (lu à chaque image, sans nouveau rendu). */
  const bridge = useRef<TunnelBridge>({ s: 0 });
  /** Hauteur de chaque colonne (échelle linéaire depuis zéro ; la plus haute = le maximum). */
  const heights = useMemo(() => {
    const max = Math.max(...years.map((y) => y.count));
    return years.map((y, i) => columnOf(i, y.count, max, rtl).h);
  }, [years, rtl]);
  // -1 : l'entrée ; 0–18 : une année ; 19 : le portail 2026.
  const [index, setIndex] = useState(-1);
  const [announce, setAnnounce] = useState("");
  const track = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const band = useRef<HTMLDivElement>(null);
  const [tight, setTight] = useState(false);

  // La place à l'arrivée : le bas du texte d'entrée (sans compter sa réserve) doit rester au-dessus
  // de la bande des années, collée en bas. Sinon (écran agrandi par Windows, fenêtre basse…),
  // les petites lignes montent juste après le titre. Déplacer ces lignes ne change pas la hauteur
  // totale : la mesure est stable (avec une petite marge pour ne pas osciller).
  useEffect(() => {
    const el = intro.current;
    if (!el || still) return;
    const check = () => {
      const bottom = Math.max(...Array.from(el.children, (c) => c.getBoundingClientRect().bottom)) + window.scrollY;
      const limit = window.innerHeight - (band.current?.offsetHeight ?? 0) - 8;
      setTight((was) => (was ? bottom > limit - 24 : bottom > limit));
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    window.addEventListener("resize", check);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", check);
    };
  }, [still]);

  // Le bouton de l'année en cours reste visible dans la bande (qui défile horizontalement).
  useEffect(() => {
    const ul = list.current;
    const button = index >= 0 ? ul?.children[index] : null;
    if (!ul || !button) return;
    const b = button.getBoundingClientRect();
    const u = ul.getBoundingClientRect();
    if (b.left >= u.left && b.right <= u.right) return;
    ul.scrollBy({ left: b.left + b.width / 2 - (u.left + u.width / 2), behavior: still ? "instant" : "smooth" });
  }, [index, still]);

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
    const onScroll = () => {
      const s = progress();
      bridge.current.s = s;
      setIndex(indexAt(s));
    };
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

  const current = index >= 0 && index < PORTAL ? years[index] : null;

  return (
    <section aria-labelledby="page-titre" className="relative">
      <div ref={track} className="relative" style={{ ["--track" as string]: `${TRACK_SVH}svh`, ["--band" as string]: "4.25rem" }}>
        {/*
          Ordinateur : deux colonnes, comme le cabinet. À gauche (à droite en arabe), le texte
          puis la carte de l'année ; à droite, la scène, collée en haut pendant le défilement.
          Téléphone : le texte en haut ; dessous, l'écran du tunnel (la carte, puis la scène).
        */}
        <div className="wrap grid gap-x-[clamp(1.5rem,4vw,4rem)] motion-safe:min-h-(--track) grid-rows-[auto_minmax(0,1fr)] lg:grid-cols-[minmax(0,40fr)_minmax(0,60fr)]">
          {/*
            L'entrée : le titre, l'introduction, le bandeau, puis les petites lignes.
            Elle réserve sous elle la hauteur de la bande des années (padding-bottom).
            Si la place manque à l'arrivée (`tight`, mesuré), les petites lignes passent
            juste après le titre : elles ne sont jamais sous la bande.
          */}
          <div
            ref={intro}
            className="flex flex-col pt-[clamp(1rem,3svh,3rem)] pb-[calc(var(--band)+1rem)] lg:col-start-1 lg:row-start-1"
          >
            <p className="type-eyebrow text-porcelain">{hero.eyebrow}</p>
            <h1 id="page-titre" className="type-section mt-[clamp(0.75rem,2svh,1.25rem)] text-balance text-porcelain">
              {hero.title}
            </h1>
            {/* Écran peu haut (portable 1280×720) : l'introduction passe à la taille « body ». */}
            <div className={tight ? "order-2" : undefined}>
              <p className="type-lead mt-[clamp(0.75rem,2.5svh,1.5rem)] text-steel [@media(max-height:800px)]:text-[1.0625rem] [@media(max-height:800px)]:leading-[1.47]">{hero.intro}</p>
              {hero.banner}
            </div>
            <div
              className={`flex flex-col items-start gap-[clamp(0.5rem,1.6svh,1rem)] ${tight ? "order-1 mt-[clamp(0.75rem,2svh,1.25rem)]" : "mt-[clamp(1rem,3svh,1.75rem)]"}`}
            >
              <p className="type-small text-steel">{t.legend}</p>
              <span className="type-small hidden items-center gap-2 text-steel motion-safe:flex">
                <MouseIcon className="h-[1.4rem] w-auto shrink-0" />
                {t.scroll}
              </span>
              <a href="#frise-titre" className="nav-link type-small">
                {t.skip}
              </a>
            </div>
          </div>

          {/* L'écran du tunnel. Téléphone : un seul bloc collé en haut. Ordinateur : ses deux parties vont dans les colonnes. */}
          <div className="flex flex-col gap-4 motion-safe:sticky motion-safe:top-0 motion-safe:h-[calc(100svh-var(--band))] lg:contents">
            {/* La carte de l'année, puis le portail 2026. */}
            <div className="grid content-center pt-4 lg:col-start-1 lg:row-start-2 lg:pt-0 lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-[calc(100svh-var(--band))] lg:motion-safe:self-start">
              {current && (
                <article
                  id="tunnel-carte"
                  aria-labelledby="tunnel-carte-titre"
                  className="bg-charcoal-stage shadow-[inset_0_1px_0_var(--hairline)] col-start-1 row-start-1 w-full max-w-[28rem] self-center rounded-[28px] p-[clamp(1rem,2.5vw,2rem)]"
                >
                  <h2 id="tunnel-carte-titre" className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-latin type-tagline text-porcelain">{current.year}</span>
                    <span className="type-small text-steel">{current.edition}</span>
                  </h2>
                  <div className="mt-3">{current.body}</div>
                  <p className="type-small mt-3 font-latin text-porcelain">{current.participants}</p>
                  {current.note}
                  <a
                    href={`#edition-${current.year}`}
                    className="type-ui mt-4 inline-block text-sky-link underline-offset-4 hover:underline"
                  >
                    {t.seeInTimeline}
                    <span className="sr-only"> : {current.year}</span>
                  </a>
                </article>
              )}

              {/* Le portail 2026 : avec mouvement, il s'affiche au bout du couloir ; sinon, toujours. */}
              <div
                ref={portalRef}
                className={`bg-charcoal-stage shadow-[inset_0_1px_0_var(--hairline)] w-full max-w-[28rem] self-center rounded-[28px] p-[clamp(1.25rem,2.5vw,2.25rem)] motion-safe:col-start-1 motion-safe:row-start-1 motion-reduce:mt-4 ${index === PORTAL ? "" : "motion-safe:hidden"}`}
              >
                <p className="type-eyebrow text-porcelain">{t.portalEyebrow}</p>
                <h2 className="type-hall-title mt-4 text-balance text-porcelain">{portal.title}</h2>
                <p className="type-body mt-3 text-steel">{portal.text}</p>
                <Link href={portal.href} className="btn-gold mt-6">
                  {portal.cta}
                  <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
                </Link>
              </div>
            </div>

            {/* La scène : seulement dans sa colonne, fondue sur ses bords (aucun dessin derrière le texte). */}
            <div className="relative min-h-[14rem] flex-1 motion-reduce:h-[clamp(20rem,60svh,36rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-[calc(100svh-var(--band))]">
              {!failed && (
                <div
                  ref={frame}
                  role="img"
                  aria-label={t.sceneLabel}
                  className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_88%,transparent)] lg:[mask-composite:intersect] lg:[mask-image:linear-gradient(to_right,transparent,black_18%,black_94%,transparent),linear-gradient(to_bottom,transparent,black_8%,black_86%,transparent)] lg:rtl:[mask-image:linear-gradient(to_left,transparent,black_18%,black_94%,transparent),linear-gradient(to_bottom,transparent,black_8%,black_86%,transparent)]"
                >
                  {onClient && (
                    <SceneBoundary onFail={() => setFailed(true)}>
                      <TunnelCanvas active={onScreen} still={still} bridge={bridge} heights={heights} index={index} rtl={rtl} />
                    </SceneBoundary>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/*
          La bande des années, seule, collée en bas de l'écran pendant tout le tunnel : une ligne
          défilable. C'est la frise de DESIGN1 (§6.16) : une capsule de verre (36 px) sur un voile
          sombre ; opaque si le visiteur demande moins de transparence ou plus de contraste.
        */}
        <div ref={band} className="z-10 pb-2 motion-safe:sticky motion-safe:bottom-0">
          <div className="wrap">
            <div className="glass rounded-[36px] [@media(prefers-contrast:more)]:[backdrop-filter:none] [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none]">
            <div className="flex h-[calc(var(--band)-0.5rem)] items-center rounded-[36px] bg-charcoal-stage/[0.86] px-3 [@media(prefers-contrast:more)]:border [@media(prefers-contrast:more)]:border-steel [@media(prefers-contrast:more)]:bg-ink-surface [@media(prefers-reduced-transparency:reduce)]:bg-ink-surface">
            <ul
              ref={list}
              aria-label={t.listLabel}
              className="flex min-w-0 flex-nowrap gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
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
      className="font-latin rounded-full border border-graphite bg-white/[0.04] px-3 py-1.5 text-[0.875rem] leading-[1.29] font-semibold tracking-normal normal-case text-porcelain lining-nums tabular-nums transition-colors hover:border-porcelain aria-pressed:border-porcelain aria-pressed:bg-porcelain aria-pressed:text-gallery-black"
    >
      {label}
    </button>
  );
}
