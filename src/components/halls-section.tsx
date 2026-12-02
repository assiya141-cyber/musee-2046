import { hallIds, type Dictionary } from "@/i18n/types";

import { HallVisual } from "./hall-visuals";

/**
 * The five halls, one after the other: the targets of the hero cards and
 * of the "Collections" menu. Hall numbers stay in Western digits.
 */
export function HallsSection({ t }: { t: Dictionary["halls"] }) {
  return (
    <section id="halls" aria-labelledby="halls-title" className="halls-backdrop scroll-mt-4 pb-[clamp(4rem,9vw,8rem)] pt-[clamp(4rem,8vw,7rem)]">
      <div className="wrap">
        <header className="max-w-[46rem]">
          <h2 id="halls-title" className="type-section text-ivory-sheen">
            {t.heading}
          </h2>
          <p className="type-lead mt-5 text-muted">{t.intro}</p>
        </header>

        <ol className="mt-[clamp(2.5rem,5vw,4.5rem)] border-t border-gold/20">
          {hallIds.map((id, i) => {
            const hall = t.items[id];
            return (
              <li key={id} id={`hall-${id}`} className="scroll-mt-6 border-b border-gold/20">
                <article
                  aria-labelledby={`hall-${id}-title`}
                  className="grid items-center gap-[clamp(1.5rem,4vw,4.5rem)] py-[clamp(2rem,4vw,3.5rem)] md:grid-cols-[minmax(0,19rem)_1fr] lg:grid-cols-[minmax(0,24rem)_1fr]"
                >
                  <div aria-hidden className="glass-card card-niche-strong grid aspect-[4/3] place-items-center rounded-[1.25rem]">
                    <HallVisual id={id} uid={`section-${id}`} className="w-[82%]" />
                  </div>

                  <div>
                    <p aria-hidden className="font-latin text-[clamp(1rem,1.1vw,1.2rem)] tracking-[0.3em] text-gold">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 id={`hall-${id}-title`} className="type-hall-title mt-2 text-ivory">
                      {hall.title}
                    </h3>
                    <p className="type-lead mt-4 max-w-[40rem] text-ivory-dim">{hall.description}</p>

                    <h4 className="type-eyebrow mt-7 text-gold">{t.highlightsLabel}</h4>
                    <ul className="type-body mt-4 grid gap-x-8 gap-y-3 text-ivory lg:grid-cols-3">
                      {hall.highlights.map((item) => (
                        <li key={item} className="flex gap-3">
                          <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rotate-45 bg-gold" />
                          {item}
                        </li>
                      ))}
                    </ul>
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
