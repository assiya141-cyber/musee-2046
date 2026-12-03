import Link from "next/link";

import { hallHref, hallPieces } from "@/app/[lang]/salle/hall-data";
import { salleText } from "@/app/[lang]/salle/i18n";
import { GlobeSlot } from "@/components/globe/globe-slot";
import { ArrowIcon } from "@/components/icons";
import { JourneyLink } from "@/components/journey/journey-link";
import type { Locale } from "@/i18n/config";
import { hallIds, type Dictionary, type HallId } from "@/i18n/types";

import { d1Text } from "./text";

/** The two pieces floating near the Earth: one archive, one memory of the future. */
const FLOATING: { hall: HallId; id: string }[] = [
  { hall: "space", id: "trou-noir-m87" },
  { hall: "future-inventions", id: "nuit-de-l-info-40" },
];

/**
 * DESIGN1 stage (DESIGN1.md §6.6, §6.15): the Earth as an illuminated object
 * on gallery black, the big statement at the bottom of the start side, a
 * glass summary capsule with the one blue button, and two glass memory
 * cards floating near the Earth (desktop only: the same pieces are in the
 * halls and in the accessible version).
 */
export function D1Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { hero } = dict;
  const t = d1Text(locale);
  const tags = salleText(locale).tags;
  const floating = FLOATING.map(({ hall, id }) => ({ hall, piece: hallPieces(hall, locale).find((p) => p.id === id)! }));

  return (
    <section aria-labelledby="hero-title" className="d1-stage relative overflow-hidden">
      <div className="mx-auto grid min-h-[inherit] max-w-[1200px] gap-10 px-5 pb-14 pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-16">
        {/* The statement, at the foot of the start side. */}
        <div className="lg:self-end lg:pb-24">
          <p className="d1-strong d1-steel">{hero.eyebrow.join(" · ")}</p>
          <h1 id="hero-title" className="d1-hero mt-4">
            {hero.title}{" "}
            <span lang="en" className="d1-future d1-latin">
              2046
            </span>
          </h1>
          <p className="d1-lead d1-steel mt-5 max-w-[30ch]">
            {hero.tagline[0]} {hero.tagline[1]}
          </p>
          <p className="mt-8">
            <Link href={`/${locale}/visite`} className="d1-btn-outline">
              {hero.tourCta}
              <kbd aria-hidden className="d1-kbd">
                G
              </kbd>
            </Link>
          </p>
          {/* Quick access: each hall in one click (and one Tab). */}
          <nav aria-label={t.quick.label} className="mt-6">
            <p aria-hidden className="d1-strong d1-steel">
              {t.quick.label}
            </p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {hallIds.map((id) => (
                <li key={id}>
                  <Link href={hallHref(locale, id)} className="d1-chip">
                    {t.quick.halls[id]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* The Earth, lit from one side, then the summary capsule. */}
        <div className="flex flex-col items-center gap-8 lg:items-end lg:justify-between">
          <div className="relative aspect-square w-[min(86vw,26rem)] lg:mt-6 lg:w-full lg:max-w-[34rem]">
            <div aria-hidden className="d1-stage-light pointer-events-none absolute -inset-[18%]" />
            <GlobeSlot id="home" label={hero.sceneLabel} />

            <ul aria-label={t.floatingLabel} className="hidden lg:block">
              {floating.map(({ hall, piece }, i) => (
                <li key={piece.id} className={`absolute ${i === 0 ? "-start-[18%] top-[8%]" : "-end-[4%] bottom-[10%]"}`}>
                  <Link href={`/${locale}/salle/${hall}`} className="d1-float d1-glass d1-glass-dark block transition-transform duration-300 hover:-translate-y-0.5">
                    <span className="d1-badge" data-kind={piece.kind}>
                      {piece.kind === "archive" ? tags.archive : tags.futur}
                    </span>
                    <span className="d1-strong d1-steel ms-2">{piece.year}</span>
                    <span className="d1-label mt-2 block">{piece.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* On a phone the button comes before the Earth: the main action stays on the first screen. */}
          <div className="relative z-10 order-first flex w-full flex-col items-center gap-3 lg:order-none lg:w-auto lg:items-end">
            <div className="d1-capsule d1-glass d1-glass-dark flex w-full flex-wrap items-center justify-between gap-x-6 gap-y-3 py-2 pe-2 ps-6 sm:w-auto">
              <p dir="auto" className="d1-strong">
                {t.summary}
              </p>
              {/* Travels to the 2046 hall (the journey); a plain link without JavaScript. */}
              <JourneyLink href={`/${locale}/collections`} className="d1-btn">
                {hero.primaryCta}
                <ArrowIcon className="size-[1em] rtl:-scale-x-100" />
              </JourneyLink>
            </div>
            <ul className="d1-caption d1-steel flex flex-wrap justify-center gap-x-2 lg:justify-end">
              {t.trust.map((item, i) => (
                <li key={item} className="flex gap-2">
                  {i > 0 && <span aria-hidden>·</span>}
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
