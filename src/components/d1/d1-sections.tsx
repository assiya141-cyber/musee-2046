import Link from "next/link";

import { hallHref, hallPieces } from "@/app/[lang]/salle/hall-data";
import { salleText } from "@/app/[lang]/salle/i18n";
import { HallVisual } from "@/components/hall-visuals";
import { ArrowIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { hallIds, type Dictionary } from "@/i18n/types";

import { d1Text } from "./text";

/** DESIGN1 §6.8: the museum in numbers. Colour only where the number means it (the future). */
export function D1Metrics({ locale }: { locale: Locale }) {
  const t = d1Text(locale).metrics;
  return (
    <section
      aria-labelledby="d1-metrics"
      className="d1-band-black py-[clamp(4.75rem,9vw,7.5rem)]"
    >
      <div className="mx-auto max-w-[1200px] px-5">
        <h2 id="d1-metrics" className="d1-section d1-reveal">
          {t.heading}
        </h2>
        <p className="d1-lead d1-steel d1-reveal mt-4">{t.intro}</p>
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {t.items.map((m) => (
            <li
              key={m.label}
              className="d1-tile d1-reveal flex min-h-36 flex-col justify-between gap-5 p-5 sm:min-h-44 sm:p-6"
            >
              <span
                className={`d1-metric d1-latin ${m.future ? "d1-future" : ""}`}
              >
                {m.value}
              </span>
              <span className="d1-strong d1-steel">{m.label}</span>
            </li>
          ))}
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
                        className="d1-link d1-label inline-flex items-center gap-1.5"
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

/** DESIGN1: the call to act at the end of the page (SUJET.md #13). */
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
        <p className="d1-lead d1-steel d1-reveal mt-6">{t.text}</p>
        <div className="d1-reveal mt-10 flex flex-wrap justify-center gap-4">
          <Link href={`/${locale}/visite`} className="d1-btn">
            {t.tour}
            <ArrowIcon className="size-[1em] rtl:-scale-x-100" />
          </Link>
          <Link href={`/${locale}/simple`} className="d1-btn-outline">
            {t.accessible}
          </Link>
        </div>
      </div>
    </section>
  );
}
