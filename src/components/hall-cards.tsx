import Link from "next/link";

import { salleIds } from "@/app/[lang]/salles/data";
import { getSallesText } from "@/app/[lang]/salles/i18n/types";
import { SalleIcon } from "@/app/[lang]/salles/salle-icons";
import { getLocale } from "@/i18n/get-dictionary";

import { ArrowIcon } from "./icons";

/**
 * The six glass hall cards along the foot of the hero. Each one is a link
 * to its hall's page (/[lang]/salles/<id>). Titles, icons and the list of
 * halls come from the halls pages (src/app/[lang]/salles/), which hold the
 * sixth hall too. Grid: 1 column on phones, 2 on tablets, 3 × 2 on desktop.
 */
export async function HallCards() {
  const locale = await getLocale();
  const text = await getSallesText(locale);

  return (
    <nav aria-label={text.cardsLabel}>
      <ul className="grid grid-cols-1 gap-[clamp(0.75rem,1.1vw,1.25rem)] sm:grid-cols-2 lg:grid-cols-3">
        {salleIds.map((id) => (
          <li key={id}>
            <Link
              href={`/${locale}/salles/${id}`}
              className="glass-card group grid h-[clamp(4.75rem,9.5svh,6.5rem)] grid-cols-[clamp(4.5rem,6vw,6.5rem)_1fr] overflow-hidden rounded-[clamp(0.9rem,1.1vw,1.25rem)]"
            >
              <span aria-hidden className="card-niche grid place-items-center">
                <SalleIcon
                  id={id}
                  className="size-[62%] text-gold transition-transform duration-700 ease-[var(--ease-arrive)] group-hover:scale-[1.08] group-focus-visible:scale-[1.08] motion-reduce:transition-none"
                />
              </span>
              <span className="flex min-w-0 items-center gap-3 pe-[clamp(0.9rem,1.4vw,1.4rem)] ps-1">
                <span className="type-card-title flex-1 text-ivory">{text.salles[id].title}</span>
                <span
                  aria-hidden
                  className="grid size-[clamp(1.75rem,min(2.2vw,4.2svh),2.5rem)] shrink-0 place-items-center rounded-full border border-gold/80 text-gold-light transition-colors duration-300 group-hover:bg-gold group-hover:text-abyss group-focus-visible:bg-gold group-focus-visible:text-abyss"
                >
                  <ArrowIcon className="size-[45%] rtl:-scale-x-100" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
