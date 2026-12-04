import Link from "next/link";

import { hallPieces } from "@/app/[lang]/salle/hall-data";
import { salleText } from "@/app/[lang]/salle/i18n";
import { GlobeSlot } from "@/components/globe/globe-slot";
import { ArrowIcon } from "@/components/icons";
import { JourneyLink } from "@/components/journey/journey-link";
import type { Locale } from "@/i18n/config";
import type { Dictionary, HallId } from "@/i18n/types";

import { d1Text } from "./text";

/** The two pieces floating near the Earth: one archive, one memory of the future. */
const FLOATING: { hall: HallId; id: string }[] = [
  { hall: "space", id: "trou-noir-m87" },
  { hall: "future-inventions", id: "nuit-de-l-info-40" },
];

/**
 * DESIGN1 stage (DESIGN1.md §6.6, §6.15): the Earth as an illuminated object
 * on gallery black; on the start side the big statement and, right under it,
 * the glass summary capsule with the one blue button, so the main action is
 * on the first screen at any height (the only action of the
 * first screen: the guided tour is in the header's tools and at the end of
 * the page, the halls right below), and two glass memory
 * cards floating near the Earth (desktop only: the same pieces are in the
 * halls and in the accessible version).
 */
export function D1Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { hero } = dict;
  const t = d1Text(locale);
  const tags = salleText(locale).tags;
  const [archive, future] = FLOATING.map(({ hall, id }) => ({ hall, piece: hallPieces(hall, locale).find((p) => p.id === id)! }));

  return (
    <section aria-labelledby="hero-title" className="d1-stage relative overflow-hidden">
      <div className="mx-auto grid min-h-[inherit] max-w-[1200px] grid-cols-1 gap-10 px-5 pb-14 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-10">
        {/* The statement and the one action, on the start side. */}
        <div className="lg:self-center">
          <p className="d1-strong d1-steel">{hero.eyebrow.join(" · ")}</p>
          <h1 id="hero-title" className="d1-hero mt-4">
            {hero.title}{" "}
            <span lang="en" className="d1-future d1-latin">
              2046
            </span>
          </h1>
          <p className="d1-lead d1-steel mt-5 max-w-[36ch]">
            {hero.tagline[0]} {hero.tagline[1]}
          </p>
          {/* The one action, right under the statement: on the first screen on any size. */}
          <div className="relative z-10 mt-8 flex flex-col items-start gap-3">
            {/* On a phone the capsule takes the column's width (never more) and its two parts wrap. */}
            <div className="d1-capsule d1-glass d1-glass-dark flex w-full min-w-0 max-w-full flex-wrap items-center justify-between gap-x-6 gap-y-3 py-2 pe-2 ps-6 sm:w-auto">
              <p dir="auto" className="d1-strong">
                {t.summary}
              </p>
              {/* Travels to the 2046 hall (the journey); a plain link without JavaScript. */}
              <JourneyLink href={`/${locale}/collections`} className="d1-btn">
                {hero.primaryCta}
                <ArrowIcon className="size-[1em] rtl:-scale-x-100" />
              </JourneyLink>
            </div>
            <ul className="d1-caption d1-steel flex max-w-full flex-wrap gap-x-2 gap-y-1 ps-6">
              {t.trust.map((item, i) => (
                <li key={item} className="flex gap-2">
                  {i > 0 && <span aria-hidden>·</span>}
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* The Earth, lit from one side, between its two memory cards: the
            archive (the past) above it on the start side, the memory of the
            future below it on the end side. Both sit in the page's flow, so
            they never cover the Earth or each other, on any screen. */}
        <div className="flex justify-center lg:items-center lg:justify-end">
          <div
            role="group"
            aria-label={t.floatingLabel}
            className="flex w-[min(86vw,24rem)] flex-col gap-4 lg:w-full lg:max-w-[min(34rem,max(16rem,calc(100svh-24rem)))]"
          >
            <FloatingCard locale={locale} hall={archive.hall} piece={archive.piece} tag={tags.archive} className="self-start lg:-mb-[10%]" />
            <div className="relative aspect-square w-full">
              <div aria-hidden className="d1-stage-light pointer-events-none absolute -inset-[18%]" />
              <GlobeSlot id="home" label={hero.sceneLabel} />
            </div>
            <FloatingCard locale={locale} hall={future.hall} piece={future.piece} tag={tags.futur} className="self-end lg:-mt-[10%]" />
          </div>
        </div>
      </div>
    </section>
  );
}

/** One glass card near the Earth: its tag, its year, its name; opens its hall. */
function FloatingCard({
  locale,
  hall,
  piece,
  tag,
  className,
}: {
  locale: Locale;
  hall: HallId;
  piece: { kind: string; year: string | number; title: string };
  tag: string;
  className: string;
}) {
  return (
    <Link
      href={`/${locale}/salle/${hall}`}
      className={`d1-float d1-glass d1-glass-dark relative z-10 block max-w-full transition-transform duration-300 hover:-translate-y-0.5 ${className}`}
    >
      <span className="d1-badge" data-kind={piece.kind}>
        {tag}
      </span>
      <span className="d1-strong d1-steel ms-2">{piece.year}</span>
      <span className="d1-label mt-2 block">{piece.title}</span>
    </Link>
  );
}
