"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { ArrowIcon, MouseIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";

import type { InsoliteTexts, ItemId } from "../../i18n/types";
import { SceneBoundary, useOnClient, useReducedMotion } from "../cabinet/scene-boundary";
import { StoryStep, type StoryPiece, type StoryStepLabels } from "./story-step";

/** three.js n'est chargé que dans le navigateur, après le texte. */
const CabinetCanvas = dynamic(() => import("../cabinet/cabinet-canvas").then((m) => m.CabinetCanvas), { ssr: false });

/** La pièce dans la lumière à l'arrivée, avant la première histoire. */
const FIRST: ItemId = "ingenuity";

/** La pièce `id` passe sur le socle principal ; l'ancienne reprend sa place dans l'arc. */
function bringToLight(order: ItemId[], id: ItemId) {
  const i = order.indexOf(id);
  if (i <= 0) return order;
  const next = [...order];
  [next[0], next[i]] = [next[i], next[0]];
  return next;
}

/** Ordinateur : deux colonnes (la même règle que `lg:` de Tailwind). */
const wideQuery = "(min-width: 64rem)";

/**
 * « Les histoires se racontent dans le cabinet » (exigences 5, 8, 15, 18).
 *
 * Ordinateur : à gauche (à droite en arabe), le titre puis les sept cartels courts ;
 * à droite, la scène 3D reste collée à l'écran. Quand un cartel passe au milieu de
 * l'écran, sa pièce monte sur le socle principal, dans la lumière, et l'ancienne
 * glisse dans la pénombre. Sous la pièce : son nom et son année.
 * Téléphone : la scène collée en haut, les cartels défilent dessous.
 *
 * La capsule des chapitres (en bas de l'écran, seulement pendant les histoires) suit le défilement ; un bouton fait
 * défiler jusqu'à son histoire et place le focus sur son titre.
 *
 * Mouvement réduit (media query CSS, sans saut au chargement) : rien n'est collé,
 * rien ne bouge seul ; la scène est en haut avec les chapitres, les cartels en liste.
 *
 * L'ordre du document reste l'ordre de lecture : un lecteur d'écran lit le titre,
 * puis les sept cartels, sans jamais dépendre de la 3D.
 */
export function StorySection({
  hero,
  pieces,
  labels,
  t,
  locale,
}: {
  hero: { eyebrow: string; title: string; intro: string };
  pieces: StoryPiece[];
  labels: StoryStepLabels;
  t: { cabinet: InsoliteTexts["cabinet"]; story: InsoliteTexts["story"] };
  locale: Locale;
}) {
  const still = useReducedMotion();
  const onClient = useOnClient();
  const [failed, setFailed] = useState(false);
  // -1 : l'arrivée (le titre) ; 0–6 : une histoire.
  const [active, setActive] = useState(-1);
  const activeRef = useRef(-1);
  const [order, setOrder] = useState<ItemId[]>(() => [FIRST, ...pieces.map((p) => p.id).filter((id) => id !== FIRST)]);
  const [announce, setAnnounce] = useState("");
  const steps = useRef<(HTMLLIElement | null)[]>([]);
  const bandRef = useRef<HTMLDivElement>(null);
  // La capsule n'apparaît que pendant les histoires (de la première à la dernière).
  const [inStory, setInStory] = useState(false);
  /** Hauteur de la capsule : le haut de l'écran qui reste libre au-dessus d'elle. */
  const bandHeight = () => bandRef.current?.offsetHeight ?? 0;

  const activate = (i: number) => {
    if (i === activeRef.current) return;
    activeRef.current = i;
    setActive(i);
    setOrder((prev) => bringToLight(prev, i >= 0 ? pieces[i].id : FIRST));
  };

  // Avec mouvement : l'histoire dont le cartel a passé la ligne de lecture devient l'histoire active.
  // Ligne : le milieu de l'écran (ordinateur), ou le milieu de la place sous la scène (téléphone).
  useEffect(() => {
    if (still) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      // La ligne de lecture : au milieu de la place libre au-dessus de la capsule.
      const free = window.innerHeight - bandHeight();
      const line = window.matchMedia(wideQuery).matches ? free * 0.5 : window.innerHeight * 0.42 + (free - window.innerHeight * 0.42) * 0.5;
      let index = -1;
      steps.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) index = i;
      });
      activate(index);
      // Hors des histoires (avant la première, après la dernière) : pas de capsule.
      // La capsule disparaît dès que le dernier cartel a passé la ligne de lecture.
      const last = steps.current[steps.current.length - 1]?.getBoundingClientRect();
      setInStory(index >= 0 && !!last && last.bottom > line);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
    // `activate` ne lit que des refs et des setters stables.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  /** Un chapitre (bouton ou clic sur une pièce) : défiler jusqu'à l'histoire, focus sur son titre, annonce. */
  const go = (i: number) => {
    const p = pieces[i];
    const el = steps.current[i];
    setAnnounce(t.story.progress.replace("{n}", String(i + 1)).replace("{title}", p.title).replace("{year}", String(p.year)));
    if (still) activate(i);
    if (el) {
      const wide = window.matchMedia(wideQuery).matches;
      const r = el.getBoundingClientRect();
      // Ordinateur : le cartel au milieu de l'écran ; téléphone : juste sous la scène collée.
      // Le cartel centré dans la place libre au-dessus de la capsule (ordinateur), ou juste sous la scène (téléphone).
      const free = window.innerHeight - bandHeight();
      const offset = still ? 16 : wide ? Math.max(16, (free - r.height) / 2) : window.innerHeight * 0.45;
      window.scrollTo({ top: window.scrollY + r.top - offset, behavior: still ? "instant" : "smooth" });
    }
    document.getElementById(`cartel-${p.id}-titre`)?.focus({ preventScroll: true });
  };

  // La scène ne se dessine que lorsqu'elle est à l'écran.
  const frameRef = useRef<HTMLDivElement>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [failed]);

  const light = active >= 0 ? pieces[active] : (pieces.find((p) => p.id === FIRST) ?? pieces[0]);

  const chapters = (variant: "band" | "inline") => (
    <ul aria-label={t.story.chaptersLabel} className="flex min-w-0 flex-nowrap gap-1.5 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {pieces.map((p, i) => (
        <li key={`${variant}-${p.id}`} className="shrink-0">
          <button
            type="button"
            aria-current={active === i ? "step" : undefined}
            aria-label={`${p.title}, ${p.year}`}
            onClick={() => go(i)}
            className="font-latin flex items-baseline gap-1.5 rounded-full border border-graphite bg-white/[0.04] px-3 py-1.5 text-[0.875rem] leading-[1.29] font-semibold tracking-normal tabular-nums text-porcelain transition-colors hover:border-porcelain aria-[current=step]:border-porcelain aria-[current=step]:bg-porcelain aria-[current=step]:text-gallery-black"
          >
            {p.num}
            <span aria-hidden className="font-normal opacity-70">
              {p.year}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-labelledby="page-titre" className="relative" style={{ ["--band" as string]: "4.25rem" }}>
      <div className="wrap grid gap-x-[clamp(1.5rem,4vw,4rem)] lg:grid-cols-[minmax(0,42fr)_minmax(0,58fr)] lg:grid-rows-[auto_minmax(0,1fr)]">
        {/* L'arrivée : le titre, l'introduction, le bouton bleu. */}
        <div className="pt-[clamp(1rem,4svh,3.5rem)] pb-8 lg:col-start-1 lg:row-start-1 lg:pb-8">
          <p className="type-eyebrow text-porcelain">{hero.eyebrow}</p>
          <h1 id="page-titre" className="type-section mt-4 text-balance text-porcelain">
            {hero.title}
          </h1>
          <p className="type-lead mt-5 max-w-[36rem] text-steel">{hero.intro}</p>
          <div className="mt-7 flex flex-col items-start gap-4">
            <a
              href={`#cartel-${pieces[0].id}`}
              className="btn-gold"
              onClick={(e) => {
                e.preventDefault();
                go(0);
              }}
            >
              {t.cabinet.explore}
              <ArrowIcon className="size-[1.1em] rotate-90" />
            </a>
            <span className="type-small hidden items-center gap-2 text-steel motion-safe:lg:flex">
              <MouseIcon className="h-[1.4rem] w-auto shrink-0" />
              {t.cabinet.scroll}
            </span>
          </div>
        </div>

        {/* La scène : collée à l'écran pendant les histoires (fond noir sur téléphone : les cartels passent dessous). */}
        <div className="relative z-10 h-[42svh] bg-gallery-black motion-safe:sticky motion-safe:top-0 motion-reduce:h-[clamp(18rem,50svh,30rem)] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start lg:bg-transparent lg:motion-safe:h-[calc(100svh-var(--band))]">
          {!failed && (
            <div
              ref={frameRef}
              role="img"
              aria-label={`${t.cabinet.sceneLabel} ${t.cabinet.objects[light.id]}`}
              className="absolute inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_8%,black_90%,transparent)]"
            >
              {onClient && (
                <SceneBoundary onFail={() => setFailed(true)}>
                  <CabinetCanvas
                    active={onScreen}
                    still={still}
                    order={order}
                    onPick={(id) => {
                      const i = pieces.findIndex((p) => p.id === id);
                      if (i >= 0) go(i);
                    }}
                  />
                </SceneBoundary>
              )}
            </div>
          )}
          {/* Sous la pièce dans la lumière : son nom et son année (déjà lus dans le cartel). */}
          <p aria-hidden className="glass absolute inset-x-0 top-[74%] mx-auto w-max max-w-[90%] rounded-[36px]">
            <span className="type-small block rounded-[36px] bg-charcoal-stage/70 px-4 py-1.5 text-porcelain">
              {light.short} · <span className="font-latin">{light.year}</span>
            </span>
          </p>
        </div>

        {/* Les sept histoires, dans l'ordre chronologique. */}
        <div className="pt-6 lg:col-start-1 lg:row-start-2 lg:pt-0">
          {/* Mouvement réduit : les chapitres en haut de la liste (rien n'est collé). */}
          <div className="mb-6 hidden motion-reduce:block">{chapters("inline")}</div>
          <h2 className="type-hall-title text-balance text-porcelain">{t.story.heading}</h2>
          <ol
            className="mt-5 grid gap-[clamp(0.75rem,2.5svh,1.5rem)] pb-8 motion-safe:pb-[calc(var(--band)+20svh)] motion-safe:lg:pb-[calc(var(--band)+1rem)]"
          >
            {pieces.map((p, i) => (
              <li
                key={p.id}
                id={`cartel-${p.id}`}
                ref={(el) => {
                  steps.current[i] = el;
                }}
                className="scroll-mt-6"
              >
                <StoryStep piece={p} labels={labels} locale={locale} active={active === i} />
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/*
        La capsule des chapitres (DESIGN1 §6.16) : fixée en bas de l'écran, visible seulement
        pendant les histoires. Cachée, elle ne reçoit pas le focus (inert). La colonne des
        cartels réserve sa hauteur : elle ne recouvre jamais le cartel lu.
      */}
      <div
        ref={bandRef}
        inert={!inStory}
        className={`fixed inset-x-0 bottom-0 z-20 pb-2 transition-[opacity,translate] duration-300 motion-reduce:hidden ${inStory ? "" : "pointer-events-none translate-y-full opacity-0"}`}
      >
        {/* Un fondu vers le noir, juste au-dessus : les cartels qui passent dessous s'effacent proprement. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-full h-16 bg-linear-to-t from-gallery-black to-transparent" />
        <div className="wrap">
          <div className="glass rounded-[36px] [@media(prefers-contrast:more)]:[backdrop-filter:none] [@media(prefers-reduced-transparency:reduce)]:[backdrop-filter:none]">
            <div className="flex h-[calc(var(--band)-0.5rem)] items-center rounded-[36px] bg-charcoal-stage/[0.86] px-3 [@media(prefers-contrast:more)]:border [@media(prefers-contrast:more)]:border-steel [@media(prefers-contrast:more)]:bg-ink-surface [@media(prefers-reduced-transparency:reduce)]:bg-ink-surface">
              {chapters("band")}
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
