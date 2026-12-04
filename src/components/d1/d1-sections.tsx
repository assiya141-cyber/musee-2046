import Link from "next/link";

import { hallHref, hallPieces } from "@/app/[lang]/salle/hall-data";
import { salleText } from "@/app/[lang]/salle/i18n";
import { HallVisual } from "@/components/hall-visuals";
import { ArrowIcon, CalendarIcon, CubeIcon, HallsIcon, MemoryIcon } from "@/components/icons";
import { FIRST_YEAR, LAST_YEAR, pieces } from "@/content/pieces";
import type { Locale } from "@/i18n/config";
import { hallIds, type Dictionary } from "@/i18n/types";

import expoAr from "@/app/[lang]/exposition/i18n/ar";
import expoEn from "@/app/[lang]/exposition/i18n/en";
import expoFr from "@/app/[lang]/exposition/i18n/fr";
import insoliteAr from "@/app/[lang]/collection-insolite/i18n/ar";
import insoliteEn from "@/app/[lang]/collection-insolite/i18n/en";
import insoliteFr from "@/app/[lang]/collection-insolite/i18n/fr";

import { CountUp } from "./count-up";
import { HallsRow, MemoryRing, MetricCard, PiecesDots, YearsStrip } from "./metric-visuals";
import { d1Text } from "./text";

/** The two exhibitions' own texts (each page keeps its texts in its folder). */
const expoTexts = { fr: expoFr, ar: expoAr, en: expoEn };
const insoliteTexts = { fr: insoliteFr, ar: insoliteAr, en: insoliteEn };

/**
 * DESIGN1 §6.8: the museum in numbers. Each tile is a link: an icon, the
 * number (counted up once when it comes into view), a sentence that says
 * what it means, and where it leads. The numbers are read from the data,
 * so they stay true. Colour only where the number means it (the future).
 */
export function D1Metrics({ locale, halls }: { locale: Locale; halls: Dictionary["halls"] }) {
  const t = d1Text(locale).metrics;
  const futurCount = pieces.filter((p) => p.kind === "futur").length;
  const realCount = pieces.length - futurCount;
  const tiles = [
    {
      key: "pieces",
      value: pieces.length,
      icon: CubeIcon,
      href: `/${locale}/collections`,
      text: t.items.pieces.text.replace("{a}", String(realCount)).replace("{f}", String(futurCount)),
      viz: <PiecesDots real={realCount} futur={futurCount} labels={t.viz} />,
    },
    {
      key: "halls",
      value: hallIds.length,
      icon: HallsIcon,
      href: `/${locale}#halls`,
      text: t.items.halls.text,
      viz: <HallsRow halls={hallIds.map((id) => ({ id, title: halls.items[id].title, href: hallHref(locale, id) }))} />,
    },
    // The 2006 → 2046 timeline lives at the bottom of the 2046 hall (/collections).
    {
      key: "years",
      value: LAST_YEAR - FIRST_YEAR,
      icon: CalendarIcon,
      href: `/${locale}/collections#frise`,
      text: t.items.years.text,
      viz: <YearsStrip />,
    },
    // One memory per piece of the future. #souvenirs opens the "restored
    // memories" panel of the header counter (header-tools.tsx).
    {
      key: "memories",
      value: futurCount,
      icon: MemoryIcon,
      href: "#souvenirs",
      text: t.items.memories.text,
      viz: <MemoryRing label={t.viz.ring} caption={t.viz.ringCaption} />,
      future: true,
    },
  ] as const;

  return (
    <section
      id="chiffres"
      aria-labelledby="d1-metrics"
      className="d1-band-black py-[clamp(4.75rem,9vw,7.5rem)]"
    >
      <div className="mx-auto max-w-[1200px] px-5">
        <h2 id="d1-metrics" className="d1-section d1-reveal">
          {t.heading}
        </h2>
        <p className="d1-lead d1-steel d1-reveal mt-4">{t.intro}</p>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
          {tiles.map((m) => {
            const Icon = m.icon;
            const future = "future" in m && m.future;
            // A link inside this page (#souvenirs) is a plain <a>, so the browser fires "hashchange".
            const Cta = m.href.startsWith("#") ? "a" : Link;
            return (
              <MetricCard
                key={m.key}
                future={future}
                cta={
                  <Cta href={m.href} className="d1-link d1-metric-cta mt-auto inline-flex items-center gap-1.5 self-start pt-2">
                    {t.items[m.key].cta}
                    <ArrowIcon aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
                  </Cta>
                }
              >
                <div className="flex items-center justify-between gap-3">
                  <CountUp value={m.value} className={`d1-metric d1-latin ${future ? "d1-future" : ""}`} />
                  <Icon className={`size-5 ${future ? "d1-future" : "d1-steel"}`} />
                </div>
                <p className="d1-body d1-steel">{m.text}</p>
                {m.viz}
              </MetricCard>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Where a year sits on the 2006 → 2046 strip, in %. */
const at = (year: number) => ((year - 2006) / 40) * 100;

/**
 * DESIGN1 §6.7: the five halls, as black media cards on the charcoal band.
 * Each hall is told apart by what it holds, not by a colour of its own
 * (DESIGN1 §1.3): its rank, its drawing, and a strip of its six real
 * pieces on 2006 → 2046 (archives before 2026, memories of the future in
 * orange after it). The pieces' list opens on demand.
 */
export function D1Halls({
  locale,
  t,
}: {
  locale: Locale;
  t: Dictionary["halls"];
}) {
  const d1 = d1Text(locale).halls;
  const tags = salleText(locale).tags;
  const total = String(hallIds.length);
  return (
    <section
      id="halls"
      aria-labelledby="halls-title"
      className="d1-band scroll-mt-14 py-[clamp(4.75rem,9vw,7.5rem)]"
    >
      <div className="mx-auto max-w-[1200px] px-5">
        <h2 id="halls-title" className="d1-section d1-reveal">
          {t.heading}
        </h2>
        <p className="d1-lead d1-steel d1-reveal mt-4">{t.intro}</p>

        <ol className="mt-12 grid gap-6">
          {hallIds.map((id, i) => {
            const hall = t.items[id];
            const pieces = hallPieces(id, locale);
            const archives = pieces.filter((p) => p.kind === "archive").length;
            return (
              <li key={id} id={`hall-${id}`} className="scroll-mt-16">
                <article
                  aria-labelledby={`hall-${id}-title`}
                  className="d1-media d1-reveal grid items-center gap-8 overflow-hidden p-7 md:grid-cols-2 md:gap-12 md:p-10"
                >
                  <div
                    aria-hidden
                    className={`relative grid aspect-[4/3] place-items-center ${i % 2 ? "md:order-2" : ""}`}
                  >
                    <div className="d1-stage-light absolute inset-0" />
                    <span className="d1-hall-number d1-latin absolute start-0 top-0">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <HallVisual
                      id={id}
                      uid={`d1-${id}`}
                      className="relative w-[72%]"
                    />
                  </div>

                  <div>
                    {/* Rank and progress through the museum. */}
                    <div className="flex items-center gap-3">
                      <p className="d1-strong d1-steel">
                        {d1.rank
                          .replace("{n}", String(i + 1))
                          .replace("{total}", total)}
                      </p>
                      <span aria-hidden className="flex gap-1">
                        {hallIds.map((h, j) => (
                          <span
                            key={h}
                            className="d1-rank-step"
                            data-on={j <= i ? "" : undefined}
                          />
                        ))}
                      </span>
                    </div>
                    <h3 id={`hall-${id}-title`} className="d1-card-title mt-3">
                      {hall.title}
                    </h3>
                    <p className="d1-body d1-steel mt-4">{hall.description}</p>

                    {pieces.length > 0 && (
                      <>
                        {/* The hall's six pieces on 2006 → 2046 (decorative: the list below says it all). */}
                        <div aria-hidden className="d1-strip mt-7">
                          <span
                            className="d1-strip-today"
                            style={{ insetInlineStart: `${at(2026)}%` }}
                          />
                          {pieces.map((p) => (
                            <span
                              key={p.id}
                              className="d1-strip-dot"
                              data-kind={p.kind}
                              style={{ insetInlineStart: `${at(p.year)}%` }}
                            />
                          ))}
                        </div>
                        <p
                          aria-hidden
                          className="d1-caption d1-steel d1-latin mt-2 flex justify-between"
                        >
                          <span>2006</span>
                          <span>2026</span>
                          <span>2046</span>
                        </p>
                        <p className="d1-strong d1-steel mt-3">
                          {d1.legend
                            .replace("{a}", String(archives))
                            .replace("{f}", String(pieces.length - archives))}
                        </p>

                        <details className="d1-details mt-5">
                          <summary className="d1-label">{d1.pieces}</summary>
                          <ol className="mt-3 grid gap-2.5">
                            {pieces.map((p) => (
                              <li
                                key={p.id}
                                className="d1-body flex flex-wrap items-baseline gap-x-3 gap-y-1"
                              >
                                <span className="d1-strong d1-steel d1-latin w-11 shrink-0">
                                  {p.year}
                                </span>
                                <span className="d1-badge" data-kind={p.kind}>
                                  {p.kind === "archive"
                                    ? tags.archive
                                    : tags.futur}
                                </span>
                                <span className="min-w-0">{p.title}</span>
                              </li>
                            ))}
                          </ol>
                        </details>
                      </>
                    )}

                    <p className="mt-7">
                      <Link
                        href={hallHref(locale, id)}
                        aria-label={d1.enterLabel.replace("{hall}", hall.title)}
                        className="d1-btn-outline d1-btn-sm"
                      >
                        {d1.enter}
                        <ArrowIcon className="size-[0.9em] rtl:-scale-x-100" />
                      </Link>
                    </p>
                  </div>
                </article>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/**
 * Beside the permanent halls (SUJET #8, #9): the temporary exhibition and
 * the unusual collection, as two cards, each with its own number. Their
 * titles and descriptions come from their own pages' texts.
 */
export function D1Exhibitions({ locale }: { locale: Locale }) {
  const t = d1Text(locale).exhibits;
  const expo = expoTexts[locale];
  const insolite = insoliteTexts[locale];
  const cards = [
    {
      id: "expo",
      href: `/${locale}/exposition`,
      kicker: expo.banner.label,
      badge: expo.banner.onlyOneNight,
      value: "20",
      unit: t.expoUnit,
      title: expo.title,
      text: expo.meta.description,
      note: expo.banner.permanentNote,
    },
    {
      id: "insolite",
      href: `/${locale}/collection-insolite`,
      kicker: insolite.navLabel,
      badge: null,
      value: "7",
      unit: t.insoliteUnit,
      title: insolite.title,
      text: insolite.meta.description,
      note: null,
    },
  ];
  return (
    <section
      id="expositions"
      aria-labelledby="d1-exhibits"
      className="d1-band-black scroll-mt-14 py-[clamp(4.75rem,9vw,7.5rem)]"
    >
      <div className="mx-auto max-w-[1200px] px-5">
        <h2 id="d1-exhibits" className="d1-section d1-reveal">
          {t.heading}
        </h2>
        <p className="d1-lead d1-steel d1-reveal mt-4 max-w-[46rem]">{t.intro}</p>
        <ul className="mt-12 grid gap-6 md:grid-cols-2">
          {cards.map((c) => (
            <li key={c.id} className="d1-reveal">
              <article aria-labelledby={`d1-ex-${c.id}`} className="d1-tile flex h-full flex-col p-7 md:p-10">
                <div className="flex flex-wrap items-center gap-3">
                  <p className="d1-strong d1-steel">{c.kicker}</p>
                  {c.badge && (
                    <span className="d1-badge" data-kind="archive">
                      {c.badge}
                    </span>
                  )}
                </div>
                <p className="mt-8 flex items-baseline gap-3">
                  <span className="d1-metric d1-latin">{c.value}</span>
                  <span className="d1-strong d1-steel">{c.unit}</span>
                </p>
                <h3 id={`d1-ex-${c.id}`} className="d1-card-title mt-6">
                  {c.title}
                </h3>
                <p className="d1-body d1-steel mt-4">{c.text}</p>
                {c.note && <p className="d1-caption d1-steel mt-4">{c.note}</p>}
                <p className="mt-auto pt-8">
                  <Link href={c.href} aria-label={t.openLabel.replace("{title}", c.title)} className="d1-btn-outline d1-btn-sm">
                    {t.open}
                    <ArrowIcon className="size-[0.9em] rtl:-scale-x-100" />
                  </Link>
                </p>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/**
 * DESIGN1: the call to act at the end of the page (SUJET.md #13). The one
 * blue button leads to the end of the visit (/avenir); the guided tour and
 * the accessible version stay beside it.
 */
export function D1Closing({ locale }: { locale: Locale }) {
  const t = d1Text(locale).closing;
  return (
    <section
      aria-labelledby="d1-closing"
      className="py-[clamp(6rem,12vw,9rem)] text-center"
    >
      <div className="mx-auto flex max-w-[1200px] flex-col items-center px-5">
        <h2 id="d1-closing" className="d1-feature d1-reveal max-w-[18ch]">
          {t.heading}
        </h2>
        <p className="d1-lead d1-steel d1-reveal mt-6 max-w-[40rem]">{t.text}</p>
        <div className="d1-reveal mt-10 flex flex-wrap justify-center gap-4">
          <Link href={`/${locale}/avenir`} className="d1-btn">
            {t.future}
            <ArrowIcon className="size-[1em] rtl:-scale-x-100" />
          </Link>
          <Link href={`/${locale}/visite`} className="d1-btn-outline">
            {t.tour}
          </Link>
        </div>
        <p className="d1-reveal mt-6">
          <Link href={`/${locale}/simple`} className="d1-link d1-body">
            {t.accessible}
          </Link>
        </p>
      </div>
    </section>
  );
}
