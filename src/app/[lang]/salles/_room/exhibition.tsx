"use client";

import Image from "next/image";
import { Fragment, useRef, useState, type MouseEvent, type ReactNode } from "react";

import type { CommonText } from "./i18n/types";
import { s } from "./classes";
import { SceneFrame } from "./scene-frame";
import type { Certainty, FutureWork, FutureWorkText, RealWork, RealWorkText, RoomData, RoomText } from "./types";

const TIMELINE = { from: 2006, to: 2046, today: 2026 } as const;
const link = "text-gold-light underline underline-offset-4 hover:text-ivory";

type Labels = CommonText;

/** Pastille « Histoire réelle » (glacée, trait plein) ou « Souvenir du futur » (or, pointillé). */
export function EraBadge({ era, children }: { era: "real" | "future"; children: ReactNode }) {
  return (
    <span
      className={
        era === "real"
          ? "type-small inline-block w-fit rounded-full border border-ice/70 bg-abyss/70 px-3 py-0.5 text-ice"
          : "type-small inline-block w-fit rounded-full border border-dashed border-gold/80 bg-abyss/70 px-3 py-0.5 text-gold-light"
      }
    >
      {children}
    </span>
  );
}

/* ── Histoire réelle ───────────────────────────────────────────────── */

/** La grande vitrine : l'œuvre réelle choisie, son histoire, sa source et le crédit de la photo. */
function Showcase({ work, text, c, extra }: { work: RealWork; text: RealWorkText; c: Labels; extra?: ReactNode }) {
  return (
    <article key={work.id} aria-labelledby="vitrine-titre" className={`${s.appear} flex h-full flex-col overflow-hidden rounded-[clamp(1rem,1.4vw,1.5rem)] border border-gold/40 bg-night`}>
      <div className="relative aspect-[16/10] w-full overflow-hidden">
        <Image
          src={work.photo.src}
          alt={text.photoAlt}
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          placeholder="blur"
          className="object-cover"
          style={{ objectPosition: work.photo.position }}
        />
        <div className="absolute start-4 top-4">
          <EraBadge era="real">{c.badges.real}</EraBadge>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-[clamp(1.25rem,2.2vw,2.25rem)]">
        <p className="type-eyebrow font-latin text-gold">{work.year}</p>
        <h3 id="vitrine-titre" className="type-hall-title text-balance text-ivory-sheen">
          {text.title}
        </h3>
        <p className="type-lead text-ivory">{text.line}</p>
        <p className="type-body text-ivory-dim">{text.detail}</p>
        {extra && <div className="mt-1 max-w-md">{extra}</div>}

        <div className="type-small mt-auto grid gap-1 border-t border-gold/20 pt-4 text-muted">
          <p>
            {c.exhibition.source}{" "}
            <a href={work.source.url} target="_blank" rel="noopener noreferrer" className={link}>
              {work.source.name}
            </a>
          </p>
          <p>
            {c.exhibition.photo}{" "}
            <a href={work.photo.page} target="_blank" rel="noopener noreferrer" className={link}>
              {work.photo.author}
            </a>
            {" · "}
            <a href={work.photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className={link}>
              {work.photo.license}
            </a>
            {" · Wikimedia Commons"}
          </p>
        </div>
      </div>
    </article>
  );
}

/** Vignette compacte d'une histoire réelle : photo, année, titre. */
function Tile({ work, title, current, onSelect }: { work: RealWork; title: string; current: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={current}
      aria-controls="vitrine"
      onClick={onSelect}
      className={`group flex h-full w-full flex-col overflow-hidden rounded-[clamp(0.9rem,1.1vw,1.25rem)] border bg-night text-start transition-colors ${
        current ? "border-gold ring-1 ring-gold" : "border-gold/30 hover:border-gold/70"
      }`}
    >
      <span className="relative block aspect-[4/3] w-full shrink-0 overflow-hidden lg:aspect-auto lg:min-h-36 lg:flex-1">
        <Image
          src={work.photo.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          style={{ objectPosition: work.photo.position }}
        />
      </span>
      <span className="flex flex-col gap-1 p-[clamp(0.85rem,1.2vw,1.15rem)]">
        <span className="type-small font-latin text-gold">{work.year}</span>
        <span className="type-ui text-balance text-ivory">{title}</span>
      </span>
    </button>
  );
}

/* ── Souvenir du futur ─────────────────────────────────────────────── */

/** Jauge de certitude : trois barres, et le mot écrit pour tout le monde. */
function CertaintyGauge({ level, c }: { level: Certainty; c: Labels }) {
  const filled = level === "probable" ? 3 : level === "possible" ? 2 : 1;
  return (
    <p className="type-small flex flex-wrap items-center gap-2 text-ivory-dim">
      {c.exhibition.certainty}
      <span aria-hidden className="flex gap-1">
        {[1, 2, 3].map((k) => (
          <span key={k} className={`h-1.5 w-6 rounded-full ${k <= filled ? "bg-gold-light" : "border border-dashed border-gold/50"}`} />
        ))}
      </span>
      <strong className="font-semibold text-gold-light">{c.exhibition.levels[level]}</strong>
    </p>
  );
}

/**
 * Un souvenir du futur, de la taille d'une vignette. Recto : objet 3D, année,
 * titre, une phrase. Verso : « Comment on y est arrivé », « Qui le prévoit »
 * avec la source, et la jauge de certitude. La face cachée est `inert`.
 */
function FutureCard({
  work,
  text,
  c,
  flipped,
  onFlip,
}: {
  work: FutureWork;
  text: FutureWorkText;
  c: Labels;
  flipped: boolean;
  onFlip: (next: boolean) => void;
}) {
  const frontButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const backId = `souvenir-${work.id}-verso`;

  const turn = (next: boolean) => {
    onFlip(next);
    // Le focus suit la face visible, après le rendu.
    requestAnimationFrame(() => (next ? backButton : frontButton).current?.focus({ preventScroll: true }));
  };
  // Clic n'importe où sur la carte ; les liens et boutons gardent leur propre rôle.
  const onFrontClick = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("a, button")) turn(true);
  };
  const onBackClick = (e: MouseEvent) => {
    if (!(e.target as HTMLElement).closest("a, button")) turn(false);
  };

  const face = `${s.face} flex cursor-pointer gap-[clamp(0.85rem,1.4vw,1.25rem)] rounded-[clamp(0.9rem,1.1vw,1.25rem)] border border-dashed border-gold/60 bg-space p-[clamp(0.9rem,1.4vw,1.25rem)]`;
  const button =
    "type-ui mt-auto inline-flex min-h-11 w-fit items-center rounded-full border border-gold/60 px-4 py-2 text-gold-light transition-colors hover:bg-gold hover:text-abyss";

  return (
    <article id={`souvenir-${work.id}`} aria-labelledby={`souvenir-${work.id}-titre`} className={`${s.faded} h-full scroll-mt-28`}>
      <div className={`${s.flip} h-full`}>
        <div className={s.flipInner} data-flipped={flipped}>
          <div className={`${face} ${s.front} items-stretch`} inert={flipped} onClick={onFrontClick}>
            <div className="card-niche w-[38%] shrink-0 self-stretch rounded-[0.75rem]">
              <SceneFrame shape={work.shape} size="card" />
            </div>
            <div className="flex min-w-0 flex-col gap-2">
              <EraBadge era="future">{c.badges.future}</EraBadge>
              <p className="type-small font-latin text-gold">{work.year}</p>
              <h3 id={`souvenir-${work.id}-titre`} className="type-ui text-balance text-ivory">
                {text.title}
              </h3>
              <p className="type-small text-ivory-dim">{text.line}</p>
              <button ref={frontButton} type="button" aria-expanded={flipped} aria-controls={backId} onClick={() => turn(true)} className={button}>
                {c.exhibition.flip}
                <span className="sr-only"> — {text.title}</span>
              </button>
            </div>
          </div>

          <div id={backId} className={`${face} ${s.back} flex-col`} inert={!flipped} onClick={onBackClick}>
            <p className="type-small text-gold">
              <span className="font-latin">{work.year}</span> · {text.title}
            </p>
            <div>
              <h4 className="type-small font-semibold text-gold-light">{c.exhibition.steps}</h4>
              <ol className="type-small mt-1 grid list-decimal gap-1 ps-5 text-ivory marker:text-gold">
                {text.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
            <div>
              <h4 className="type-small font-semibold text-gold-light">{c.exhibition.who}</h4>
              <p className="type-small mt-1 text-ivory">
                {text.who}{" "}
                <a href={work.source.url} target="_blank" rel="noopener noreferrer" className={link}>
                  {work.source.name}
                </a>
              </p>
            </div>
            <CertaintyGauge level={work.certainty} c={c} />
            <button ref={backButton} type="button" onClick={() => turn(false)} className={button}>
              {c.exhibition.flipBack}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ── Frise + vitrine + vignettes ───────────────────────────────────── */

/**
 * Choisir une année réelle (frise ou vignette) l'affiche dans la grande
 * vitrine ; choisir une année du futur retourne le souvenir correspondant.
 */
export function Exhibition({
  data,
  text,
  c,
  extras,
}: {
  data: RoomData;
  text: RoomText;
  c: Labels;
  /** Contenu en plus dans la vitrine pour certaines œuvres (ex. infographie). */
  extras?: Partial<Record<string, ReactNode>>;
}) {
  const real = data.works.filter((w): w is RealWork => w.era === "real");
  const future = data.works.filter((w): w is FutureWork => w.era === "future");

  const [current, setCurrent] = useState(data.featured);
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const showcase = useRef<HTMLDivElement>(null);
  const work = real.find((w) => w.id === current) ?? real[0];

  const span = TIMELINE.to - TIMELINE.from;
  const at = (year: number) => `${((year - TIMELINE.from) / span) * 100}%`;
  const smooth = () => (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

  const select = (id: string) => {
    setCurrent(id);
    // Sur petit écran la vitrine peut être hors de vue : on la ramène, sans bouger si elle est visible.
    showcase.current?.scrollIntoView({ block: "nearest", behavior: smooth() });
  };
  const flip = (id: string, next: boolean) => setFlipped((f) => ({ ...f, [id]: next }));
  const openMemory = (id: string) => {
    flip(id, true);
    document.getElementById(`souvenir-${id}`)?.scrollIntoView({ block: "nearest", behavior: smooth() });
  };

  return (
    <>
      {/* ── Frise 2006 → 2046 ── */}
      <div className="mt-8">
        {/* Ligne proportionnelle : décorative, les boutons ci-dessous portent le contenu. */}
        <div aria-hidden className="relative h-12">
          <div className="absolute inset-x-0 top-4 h-px bg-gold/30" />
          <div className="absolute top-4 h-px bg-ice/70" style={{ insetInlineStart: 0, width: at(TIMELINE.today) }} />
          <span className="absolute top-0 h-8 w-px bg-gold ltr:-translate-x-1/2 rtl:translate-x-1/2" style={{ insetInlineStart: at(TIMELINE.today) }} />
          {data.works.map((w) => (
            <span
              key={w.id}
              className={`absolute top-4 size-3 -translate-y-1/2 rounded-full transition-colors ltr:-translate-x-1/2 rtl:translate-x-1/2 ${
                w.id === current || flipped[w.id] ? "bg-gold ring-4 ring-gold/25" : w.era === "real" ? "bg-ice" : "border border-dashed border-gold-light bg-night"
              }`}
              style={{ insetInlineStart: at(w.year) }}
            />
          ))}
          <span className="type-small font-latin absolute start-0 top-7 text-muted">{TIMELINE.from}</span>
          <span className="type-small font-latin absolute end-0 top-7 text-muted">{TIMELINE.to}</span>
        </div>

        <ol aria-label={c.exhibition.timelineLabel} className="mt-3 flex flex-wrap items-center gap-2">
          {data.works.map((w, i) => (
            <Fragment key={w.id}>
              {w.era === "future" && data.works[i - 1]?.era === "real" && (
                <li aria-hidden className="type-small whitespace-nowrap rounded-full bg-gold px-3 py-1.5 font-semibold text-abyss">
                  {c.exhibition.today}
                </li>
              )}
              <li>
                {w.era === "real" ? (
                  <button
                    type="button"
                    aria-pressed={w.id === current}
                    aria-controls="vitrine"
                    onClick={() => select(w.id)}
                    className="type-ui font-latin min-h-11 rounded-full border border-ice/50 px-4 py-2 text-ivory transition-colors hover:bg-gold/10 aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-abyss"
                  >
                    {w.year}
                    <span className="sr-only"> — {text.works[w.id].title}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    aria-expanded={!!flipped[w.id]}
                    aria-controls={`souvenir-${w.id}-verso`}
                    onClick={() => openMemory(w.id)}
                    className="type-ui font-latin min-h-11 rounded-full border border-dashed border-gold/70 px-4 py-2 text-gold-light transition-colors hover:bg-gold/10 aria-expanded:border-solid aria-expanded:border-gold aria-expanded:bg-gold aria-expanded:text-abyss"
                  >
                    {w.year}
                    <span className="sr-only">
                      {" "}
                      — {c.badges.future} : {text.works[w.id].title}
                    </span>
                  </button>
                )}
              </li>
            </Fragment>
          ))}
        </ol>
      </div>

      {/* ── Vitrine + vignettes (grille de tailles variées) ── */}
      <div className="mt-8 grid grid-cols-2 gap-[clamp(0.75rem,1.4vw,1.25rem)] lg:grid-cols-4">
        <div ref={showcase} id="vitrine" role="region" aria-label={c.exhibition.showcase} className="col-span-2 scroll-mt-28 lg:row-span-2">
          <Showcase work={work} text={text.works[work.id] as RealWorkText} c={c} extra={extras?.[work.id]} />
        </div>
        {real.map((w) => (
          <Tile key={w.id} work={w} title={text.works[w.id].title} current={w.id === current} onSelect={() => select(w.id)} />
        ))}
        {future.map((w) => (
          <div key={w.id} className="col-span-2">
            <FutureCard work={w} text={text.works[w.id] as FutureWorkText} c={c} flipped={!!flipped[w.id]} onFlip={(next) => flip(w.id, next)} />
          </div>
        ))}
      </div>

      {/* Annonce discrète du changement de vitrine pour les lecteurs d'écran. */}
      <p aria-live="polite" className="sr-only">
        {`${c.exhibition.showcase} — ${text.works[current]?.title ?? ""}`}
      </p>
    </>
  );
}
