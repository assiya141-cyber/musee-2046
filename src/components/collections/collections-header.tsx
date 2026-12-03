import Link from "next/link";

import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

import { HeaderTools } from "../header-tools";
import { CalendarIcon, CubeIcon, HomeIcon, InfoIcon, TempleIcon } from "../icons";

/**
 * Header of the 2046 hall (good.jpeg): stacked wordmark, an icon menu with
 * Collections marked as the current page, and the language switch, which
 * stays on this page. Same metal and type as the homepage header, so the
 * identity carries across the journey.
 */
export function CollectionsHeader({ locale, t, homeLabel, navLabel, languageLabel, tools, path = "/collections", current = true }: {
  locale: Locale;
  t: Dictionary["collections"]["nav"];
  homeLabel: string;
  navLabel: string;
  languageLabel: string;
  tools: Dictionary["header"]["tools"];
  /** Page the language switch keeps the visitor on (default: the 2046 hall). */
  path?: string;
  /** Whether this page is the Collections page itself. */
  current?: boolean;
}) {
  const home = `/${locale}`;
  const items = [
    { href: home, label: t.home, Icon: HomeIcon },
    { href: `/${locale}/collections`, label: t.collections, Icon: CubeIcon, current },
    { href: `${home}#about`, label: t.about, Icon: InfoIcon },
    { href: `${home}#visit`, label: t.visit, Icon: CalendarIcon },
  ];

  return (
    <header className="wrap absolute inset-x-0 top-0 z-30 pt-[clamp(1rem,2vw,2.2rem)]">
      <div className="flex flex-wrap items-center gap-x-[clamp(1rem,3vw,3rem)] gap-y-4">
        <Link href={home} aria-label={homeLabel} className="flex shrink-0 items-center gap-[clamp(0.6rem,0.9vw,1rem)]">
          <TempleIcon className="h-[clamp(2.1rem,2.8vw,3.1rem)] w-auto text-gold" />
          <span lang="en" className="wordmark grid text-gold text-[clamp(1.1rem,1.35vw,1.55rem)] leading-[0.95]">
            <span>Museum</span>
            <span>2046</span>
          </span>
        </Link>

        <nav aria-label={navLabel} className="order-last w-full lg:order-none lg:w-auto lg:flex-1">
          <ul className="flex items-center justify-between gap-3 sm:justify-center sm:gap-[clamp(1rem,3.4vw,3.5rem)]">
            {items.map(({ href, label, Icon, current }) => (
              <li key={label}>
                <Link
                  href={href}
                  aria-current={current ? "page" : undefined}
                  className="coll-nav-link group flex items-center gap-2 whitespace-nowrap"
                >
                  <Icon className="hidden size-[1.05em] shrink-0 sm:block text-ivory/90 transition-colors group-hover:text-gold-light group-aria-[current]:text-gold-light" />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={languageLabel} className="ms-auto">
          <ul className="type-ui flex items-center">
            {locales.map((l, i) => (
              <li key={l} className="flex items-center">
                {i > 0 && <span aria-hidden className="mx-3 h-4 w-px bg-ivory/35" />}
                <Link
                  href={`/${l}${path}`}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === locale ? "true" : undefined}
                  className="text-[0.95em] tracking-wide text-ivory transition-colors hover:text-gold-light aria-[current]:text-gold-light"
                >
                  <span aria-hidden>{localeLabels[l].short}</span>
                  <span className="sr-only">{localeLabels[l].native}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <HeaderTools locale={locale} t={tools} className="mt-3" />
    </header>
  );
}
