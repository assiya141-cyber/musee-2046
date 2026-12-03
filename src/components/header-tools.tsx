"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

import { MEMORY_TOTAL, useRestored, useRestoredNow } from "./memories/memory-store";

/**
 * The header's second row, on every page (reference/PROMPT-redesign.md,
 * phases 5–6): the memories counter, the guided tour, the accessible
 * version and the A+ text size. Also listens for the `G` key, which starts
 * the guided tour from anywhere (reference/DESIGN.md §10.2).
 */

type Tools = Dictionary["header"]["tools"];

/* ── Memories counter ─────────────────────────────────────────────────── */

export function MemoryCounter({ t, className = "" }: { t: Tools; className?: string }) {
  const count = useRestored().length;
  // A .35s pulse (scale 1.35) each time a memory is restored, never on the first read.
  const pulse = useRestoredNow();

  const value = t.memoriesValue.replace("{n}", String(count)).replace("{total}", String(MEMORY_TOTAL));
  return (
    <p className={`header-tool memory-count ${className}`}>
      <span className="sr-only">
        {t.memories} : {value}
      </span>
      <span aria-hidden className="memory-count-label">
        {t.memories}
      </span>
      <span aria-hidden className="memory-count-dot">
        ·
      </span>
      <span key={pulse} aria-hidden dir="ltr" className="memory-count-value" data-pulse={pulse > 0 ? "" : undefined}>
        {count} / {MEMORY_TOTAL}
      </span>
    </p>
  );
}

/* ── A+ text size ─────────────────────────────────────────────────────── */

const SIZES = ["100", "115", "130"] as const;
const SIZE_KEY = "musee2046:texte";
const sizeListeners = new Set<() => void>();
const readSize = () => document.documentElement.dataset.textSize ?? "100";

function TextSize({ t }: { t: Tools }) {
  const size = useSyncExternalStore(
    (l) => {
      sizeListeners.add(l);
      return () => sizeListeners.delete(l);
    },
    readSize,
    () => "100",
  );
  const next = () => {
    const value = SIZES[(SIZES.indexOf(size as (typeof SIZES)[number]) + 1) % SIZES.length];
    const html = document.documentElement;
    if (value === "100") delete html.dataset.textSize;
    else html.dataset.textSize = value;
    try {
      localStorage.setItem(SIZE_KEY, value);
    } catch {
      // Private mode: the size holds for this page.
    }
    for (const l of sizeListeners) l();
  };
  return (
    <button
      type="button"
      onClick={next}
      aria-label={`${t.textSize} : ${t.textSizeValue.replace("{n}", size)}`}
      className="header-tool header-tool-square"
      data-active={size !== "100" ? "" : undefined}
    >
      <span aria-hidden lang="en">
        A+
      </span>
    </button>
  );
}

/* ── G: the guided tour from anywhere ─────────────────────────────────── */

function TourShortcut({ locale }: { locale: Locale }) {
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    const tour = `/${locale}/visite`;
    // The tour page handles G itself (play / pause).
    if (pathname === tour) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "g" && e.key !== "G") return;
      if (e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return;
      const el = e.target as HTMLElement | null;
      if (el?.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      router.push(`${tour}#play`);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locale, pathname, router]);
  return null;
}

/* ── The row ──────────────────────────────────────────────────────────── */

export function HeaderTools({ locale, t, className = "" }: { locale: Locale; t: Tools; className?: string }) {
  const pathname = usePathname();
  const simple = `/${locale}/simple`;
  const tour = `/${locale}/visite`;
  return (
    <div className={`header-tools ${className}`}>
      <TourShortcut locale={locale} />
      <MemoryCounter t={t} />
      <Link href={tour} className="header-tool" aria-current={pathname === tour ? "page" : undefined} aria-keyshortcuts="G">
        {t.tour}
        <kbd aria-hidden className="header-tool-key">
          G
        </kbd>
      </Link>
      <Link href={simple} className="header-tool" aria-current={pathname === simple ? "page" : undefined}>
        {t.accessible}
      </Link>
      <TextSize t={t} />
    </div>
  );
}
