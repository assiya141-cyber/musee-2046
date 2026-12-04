import Link from "next/link";

import { HeaderTools } from "@/components/header-tools";
import { toolsText } from "@/components/header-tools-text";
import { memoryIndex } from "@/components/memories/memory-index";
import { MuseumBadge } from "@/components/icons";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import { avenirNav, badgeWord, siteName } from "@/i18n/site-name";
import type { Dictionary } from "@/i18n/types";

import { d1Text } from "./text";
import "./d1.css";

type NavItem = { href: string; label: string; current?: boolean };

/**
 * DESIGN1 header (DESIGN1.md §6.1–6.2), as on a product page:
 * - the global bar (44px, #111): the museum's mark, the main links and
 *   the languages, which stay on the same page;
 * - the local bar (52px, glass): the museum's name and the common tools
 *   (memories, guided tour, accessible version, A+). Sticky on the
 *   homepage; laid over the scene on the other pages (`overlay`).
 */
export function D1Bars({
  locale,
  path = "",
  homeLabel,
  navLabel,
  languageLabel,
  items,
  tools,
  overlay = false,
}: {
  locale: Locale;
  /** This page, after the language (the language links stay on it). */
  path?: string;
  homeLabel: string;
  navLabel: string;
  languageLabel: string;
  items: NavItem[];
  tools: Dictionary["header"]["tools"];
  overlay?: boolean;
}) {
  const home = `/${locale}`;
  // Every page's main navigation ends with the museum's exit, "Build the future" (/avenir).
  const avenir = `${home}/avenir`;
  const links = items.some((l) => l.href === avenir)
    ? items
    : [...items, { href: avenir, label: avenirNav[locale], current: path === "/avenir" }];
  const bars = (
    <>
      <header className="d1-global">
        <div className="mx-auto flex h-full max-w-[1200px] items-center gap-4 px-5 md:gap-8">
          {/* The arc text of the badge is too small to read at 40px: the name is
              written next to it (on large screens, it is in the local bar right below). */}
          <Link href={home} aria-label={homeLabel} className="d1-navlink flex shrink-0 items-center gap-2.5">
            <MuseumBadge word={badgeWord[locale]} arabic={locale === "ar"} idPrefix="logo-header" className="size-10" />
            <span className="d1-header-name lg:hidden">{siteName[locale]}</span>
          </Link>
          <nav aria-label={navLabel} className="min-w-0 flex-1">
            <ul className="flex items-center gap-4 overflow-x-auto md:justify-center md:gap-10">
              {links.map((l) => (
                <li key={l.href} className="shrink-0">
                  <Link href={l.href} aria-current={l.current ? "page" : undefined} className="d1-navlink">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label={languageLabel} className="shrink-0">
            <ul className="flex items-center gap-3 md:gap-4">
              {locales.map((l) => (
                <li key={l}>
                  <Link
                    href={`/${l}${path}`}
                    hrefLang={l}
                    lang={l}
                    aria-current={l === locale ? "true" : undefined}
                    className="d1-navlink aria-[current]:font-semibold"
                  >
                    <span aria-hidden>{localeLabels[l].short}</span>
                    <span className="sr-only">{localeLabels[l].native}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <div className={`d1-local d1-glass d1-glass-dark ${overlay ? "!static" : ""}`}>
        <div className="mx-auto flex min-h-[52px] max-w-[1200px] items-center gap-6 px-5">
          <p className="d1-card-title hidden shrink-0 whitespace-nowrap !text-[1.3125rem] lg:block">{siteName[locale]}</p>
          <HeaderTools
            locale={locale}
            t={tools}
            memories={memoryIndex(locale)}
            text={toolsText(locale)}
            className="-my-1 ms-auto overflow-x-auto py-1"
          />
        </div>
      </div>
    </>
  );

  if (!overlay) return bars;
  // On the halls, the tour and the accessible version: laid over the page,
  // which keeps var(--header-h) (96px) free at its top.
  return (
    <div className="d1 absolute inset-x-0 top-0 z-30" style={{ background: "transparent" }}>
      {bars}
    </div>
  );
}

/** The homepage header. */
export function D1Header({ locale, t }: { locale: Locale; t: Dictionary["header"] }) {
  const home = `/${locale}`;
  return (
    <D1Bars
      locale={locale}
      homeLabel={t.homeLabel}
      navLabel={t.navLabel}
      languageLabel={t.languageLabel}
      tools={t.tools}
      items={[
        { href: `${home}/collections`, label: t.nav.collections },
        { href: "#halls", label: t.allHalls },
        // The guided tour is already in the tools (G): the third link goes to the exhibitions.
        { href: "#expositions", label: d1Text(locale).navExhibitions },
      ]}
    />
  );
}
