import type { Dictionary, HallId } from "@/i18n/types";

import { HallVisual } from "./hall-visuals";
import { ArrowIcon } from "./icons";

/**
 * The hero's row of five cards keeps the five original halls: the row is
 * part of the hero's composition (five columns). The sixth hall, Humanity &
 * Society, is reached from the Collections menu, the halls section and the
 * museum.
 */
const heroHalls: readonly HallId[] = ["ai", "space", "medicine", "environment", "future-inventions"];

/**
 * The five glass hall cards along the foot of the hero. Each one is a
 * link to its hall's section further down the page (#hall-<id>).
 */
export function HallCards({ t }: { t: Dictionary["halls"] }) {
  return (
    <nav aria-label={t.heading}>
      <ul className="grid grid-cols-1 gap-[clamp(0.75rem,1.1vw,1.25rem)] sm:grid-cols-2 lg:grid-cols-5">
        {heroHalls.map((id) => (
          <li key={id}>
            <a
              href={`#hall-${id}`}
              className="glass-card group grid aspect-[1.8/1] grid-cols-[46%_1fr] lg:aspect-auto lg:h-[clamp(6.5rem,17svh,10.5rem)] overflow-hidden rounded-[clamp(0.9rem,1.1vw,1.25rem)]"
            >
              <span aria-hidden className="card-niche relative grid place-items-center">
                <HallVisual
                  id={id}
                  uid={`card-${id}`}
                  className="w-[92%] transition-transform duration-700 ease-[var(--ease-arrive)] group-hover:scale-[1.06] group-focus-visible:scale-[1.06]"
                />
              </span>
              <span className="flex min-w-0 flex-col gap-2 pb-[9%] pe-[9%] ps-[3%] pt-[6%]">
                <span className="flex flex-1 items-center">
                  <span className="type-card-title text-ivory">{t.items[id].title}</span>
                </span>
                <span
                  aria-hidden
                  className="grid size-[clamp(1.75rem,min(2.2vw,4.2svh),2.5rem)] shrink-0 place-items-center self-end rounded-full border border-gold/80 text-gold-light transition-colors duration-300 group-hover:bg-gold group-hover:text-abyss group-focus-visible:bg-gold group-focus-visible:text-abyss"
                >
                  <ArrowIcon className="size-[45%] rtl:-scale-x-100" />
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
