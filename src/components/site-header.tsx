"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { localeLabels, locales, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

import { HeaderTools } from "./header-tools";
import { ArrowIcon, ChevronIcon, MenuIcon, TempleIcon } from "./icons";
import { JourneyLink } from "./journey/journey-link";

type NavLink = { href: string; label: string };

type Props = {
  locale: Locale;
  t: Dictionary["header"];
  hallLinks: NavLink[];
};

/** Closes on outside click and Escape; Escape returns focus to the trigger. */
function useDismiss(open: boolean, close: () => void, root: React.RefObject<HTMLElement | null>, trigger?: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        trigger?.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close, root, trigger]);
}

function Dropdown({ label, items }: { label: string; items: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLLIElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  useDismiss(open, () => setOpen(false), root, button);

  return (
    <li ref={root} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="nav-link flex items-center gap-2.5"
      >
        {label}
        <ChevronIcon className={`size-3 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      <ul
        id={id}
        hidden={!open}
        className="glass-panel absolute start-1/2 top-full mt-5 min-w-60 -translate-x-1/2 rounded-2xl p-2 rtl:translate-x-1/2"
      >
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              onClick={() => setOpen(false)}
              className="type-ui block rounded-xl px-4 py-2.5 text-ivory-dim transition-colors hover:bg-white/5 hover:text-gold-light"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

function LanguageSwitch({ locale, label, className = "" }: { locale: Locale; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={`flex items-center rounded-full border border-gold/55 px-6 py-3 ${className}`}>
      <ul className="type-ui flex items-center">
        {locales.map((l, i) => (
          <li key={l} className="flex items-center">
            {i > 0 && <span aria-hidden className="mx-3.5 h-4 w-px bg-ivory/35" />}
            <Link
              href={`/${l}`}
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
  );
}

export function SiteHeader({ locale, t, hallLinks }: Props) {
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useDismiss(menuOpen, () => setMenuOpen(false), header, menuButton);

  const learnLinks: NavLink[] = [
    { href: "#learn", label: t.learnItems.method },
    { href: "#credits", label: t.learnItems.credits },
  ];
  const collectionsMenu: NavLink[] = [{ href: "#halls", label: t.allHalls }, ...hallLinks];

  return (
    <header ref={header} className="wrap absolute inset-x-0 top-0 z-30 pt-[clamp(1rem,2vw,2.2rem)]">
      <div className="flex items-center gap-[clamp(0.75rem,1.1vw,1.25rem)]">
        <Link href={`/${locale}`} aria-label={t.homeLabel} className="flex shrink-0 items-center gap-[clamp(0.75rem,1.1vw,1.25rem)]">
          <TempleIcon className="h-[clamp(2.2rem,3vw,3.3rem)] w-auto text-gold" />
          <span lang="en" className="wordmark text-gold lg:hidden">
            Museum 2046
          </span>
        </Link>

        {/* Wordmark + nav share the gold rule underneath, as in the reference. */}
        <div className="header-rule hidden flex-1 items-center gap-[clamp(1.5rem,4vw,5rem)] py-[clamp(0.6rem,0.75vw,0.9rem)] lg:flex">
          <Link href={`/${locale}`} tabIndex={-1} aria-hidden lang="en" className="wordmark text-gold">
            Museum 2046
          </Link>
          <nav aria-label={t.navLabel} className="flex-1">
            <ul className="flex items-center justify-center gap-[clamp(1.75rem,3.6vw,4rem)]">
              <Dropdown label={t.nav.collections} items={collectionsMenu} />
              <li>
                <a href="#about" className="nav-link">
                  {t.nav.about}
                </a>
              </li>
              <li>
                <a href="#visit" className="nav-link">
                  {t.nav.visit}
                </a>
              </li>
              <Dropdown label={t.nav.learn} items={learnLinks} />
              {/* Cyber Escape Challenge (défi AMAN Technologies). */}
              <li>
                <Link href={`/${locale}/cyber-escape`} className="nav-link">
                  {t.nav.escape}
                </Link>
              </li>
            </ul>
          </nav>
        </div>

        <div className="ms-auto hidden items-center gap-[clamp(1rem,2.6vw,2.75rem)] lg:flex">
          <LanguageSwitch locale={locale} label={t.languageLabel} />
          <JourneyLink href={`/${locale}/collections`} className="btn-gold">
            {t.cta}
            <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
          </JourneyLink>
        </div>

        <button
          ref={menuButton}
          type="button"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((v) => !v)}
          className="type-ui ms-auto flex items-center gap-2 rounded-full border border-gold/55 px-4 py-2.5 text-ivory lg:hidden"
        >
          <MenuIcon open={menuOpen} className="size-5" />
          {menuOpen ? t.menuClose : t.menuOpen}
        </button>
      </div>

      <HeaderTools locale={locale} t={t.tools} className="mt-3" />

      <div id="mobile-menu" hidden={!menuOpen} className="glass-panel absolute inset-x-[clamp(1.25rem,5.2vw,6rem)] top-full mt-3 rounded-3xl p-6 lg:hidden">
        <nav aria-label={t.navLabel}>
          <ul className="flex flex-col gap-1" onClick={() => setMenuOpen(false)}>
            {[
              ...collectionsMenu.slice(0, 1),
              { href: "#about", label: t.nav.about },
              { href: "#visit", label: t.nav.visit },
              ...learnLinks,
              { href: `/${locale}/cyber-escape`, label: t.nav.escape },
            ].map(
              (item) => (
                <li key={item.href}>
                  <a href={item.href} className="type-tagline block py-2 text-ivory hover:text-gold-light">
                    {item.href === "#halls" ? t.nav.collections : item.label}
                  </a>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <LanguageSwitch locale={locale} label={t.languageLabel} />
          <JourneyLink href={`/${locale}/collections`} onClick={() => setMenuOpen(false)} className="btn-gold">
            {t.cta}
            <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
          </JourneyLink>
        </div>
      </div>
    </header>
  );
}
