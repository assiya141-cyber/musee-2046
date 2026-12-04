"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode, type RefObject } from "react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

import type { ToolsText } from "./header-tools-text";
import type { MemoryHall } from "./memories/memory-index";
import { MEMORY_TOTAL, resetMemories, useRestored, useRestoredNow } from "./memories/memory-store";

/**
 * The header's second row, on every page (reference/PROMPT-redesign.md,
 * phases 5–6): the memories counter, the guided tour, the accessible
 * version and the A+ text size. Also listens for the `G` key, which starts
 * the guided tour from anywhere (reference/DESIGN.md §10.2).
 */

type Tools = Dictionary["header"]["tools"];

/* ── A panel under its button (native popover: Esc and click outside close
   it, it sits above everything, focus returns to the button) ────────── */

function usePanelPlacement(button: RefObject<HTMLButtonElement | null>, panel: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const place = () => {
      if (!button.current) return;
      const r = button.current.getBoundingClientRect();
      const rtl = getComputedStyle(button.current).direction === "rtl";
      // The panel's width (CSS: min(22rem, 100vw - 24px)); it stays on screen.
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      const w = Math.min(22 * rem, innerWidth - 24);
      const want = rtl ? r.left : r.right - w;
      el.style.top = `${Math.round(r.bottom + 8)}px`;
      el.style.left = `${Math.round(Math.min(Math.max(12, want), innerWidth - w - 12))}px`;
      el.style.right = "auto";
    };
    const onToggle = (e: Event) => {
      if ((e as ToggleEvent).newState === "open") place();
    };
    // A phone's address bar resizes the window while scrolling: follow, don't close.
    const onResize = () => {
      if (el.matches(":popover-open")) place();
    };
    el.addEventListener("beforetoggle", onToggle);
    addEventListener("resize", onResize);
    return () => {
      el.removeEventListener("beforetoggle", onToggle);
      removeEventListener("resize", onResize);
    };
  }, [button, panel]);
}

function ToolPanel({
  id,
  panel,
  heading,
  close,
  children,
}: {
  id: string;
  panel: RefObject<HTMLDivElement | null>;
  heading: string;
  close: string;
  children: ReactNode;
}) {
  return (
    <div ref={panel} id={id} popover="auto" role="dialog" aria-labelledby={`${id}-h`} className="tool-panel">
      <div className="flex items-start justify-between gap-4">
        <h2 id={`${id}-h`} className="tool-panel-title">
          {heading}
        </h2>
        <button type="button" popoverTarget={id} popoverTargetAction="hide" className="tool-panel-close" aria-label={close}>
          <span aria-hidden>×</span>
        </button>
      </div>
      {children}
    </div>
  );
}

/* ── Memories counter ─────────────────────────────────────────────────── */

export function MemoryCounter({
  t,
  locale,
  memories,
  text,
  className = "",
}: {
  t: Tools;
  locale?: Locale;
  memories?: MemoryHall[];
  text?: ToolsText["memories"];
  className?: string;
}) {
  const restored = useRestored();
  const count = restored.length;
  // A .35s pulse (scale 1.35) each time a memory is restored, never on the first read.
  const pulse = useRestoredNow();
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  usePanelPlacement(button, panel);

  // What the counter announces to screen readers (the live region below):
  // a reset, or congratulations when the last memory comes back in this tab.
  const [live, setLive] = useState("");
  const allBack = count >= MEMORY_TOTAL && pulse > 0;

  // A link to #souvenirs (the homepage's "memories" tile) opens this panel.
  // The hash is then cleared, so the same link works again.
  useEffect(() => {
    const open = () => {
      if (location.hash !== "#souvenirs" || !panel.current || !button.current) return;
      button.current.focus();
      panel.current.showPopover();
      history.replaceState(history.state, "", location.pathname + location.search);
    };
    open();
    addEventListener("hashchange", open);
    return () => removeEventListener("hashchange", open);
  }, []);

  const value = t.memoriesValue.replace("{n}", String(count)).replace("{total}", String(MEMORY_TOTAL));
  const face = (
    <>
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
    </>
  );

  // Without the panel's data (older headers): the plain counter.
  if (!memories || !text || !locale) return <p id="souvenirs" className={`header-tool memory-count ${className}`}>{face}</p>;

  return (
    <>
      <button ref={button} id="souvenirs" type="button" popoverTarget={id} className={`header-tool memory-count ${className}`}>
        {face}
      </button>
      <ToolPanel id={id} panel={panel} heading={text.heading} close={text.close}>
        <p className="tool-panel-text">{text.intro}</p>
        <div className="mt-4 flex items-center gap-3">
          <span dir="ltr" className="memory-count-value tool-panel-big">
            {count} / {MEMORY_TOTAL}
          </span>
          <span aria-hidden className="tool-meter">
            <span style={{ transform: `scaleX(${count / MEMORY_TOTAL})` }} />
          </span>
        </div>
        <ul className="mt-4 grid gap-4">
          {memories.map((h) => {
            const n = h.pieces.filter((p) => restored.includes(p.id)).length;
            return (
              <li key={h.hall}>
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="tool-panel-label">{h.name}</h3>
                  <span className="tool-panel-small">{text.count.replace("{n}", String(n)).replace("{total}", String(h.pieces.length))}</span>
                </div>
                <ul className="mt-1.5 grid gap-1.5">
                  {h.pieces.map((p) => {
                    const back = restored.includes(p.id);
                    return (
                      <li key={p.id} className="tool-memory" data-back={back ? "" : undefined}>
                        <span aria-hidden className="tool-memory-dot" />
                        {back ? (
                          // Restored: its title, sharp, opening its card in the hall.
                          <Link
                            href={`/${locale}/salle/${h.hall}#fiche-${p.id}`}
                            aria-label={text.seeCard.replace("{title}", p.title)}
                            className="tool-memory-link"
                          >
                            {p.title}
                          </Link>
                        ) : (
                          // Faded: no title (it is lost), a clue and the way to its hall.
                          <span className="grid">
                            <span className="tool-memory-lost">{text.lost}</span>
                            <Link href={`/${locale}/salle/${h.hall}`} className="tool-panel-link tool-memory-hint">
                              {text.hint.replace("{year}", String(p.year))}
                            </Link>
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ul>
        {count >= MEMORY_TOTAL ? (
          <div className="tool-memory-done mt-5">
            <p className="tool-panel-text">{text.done}</p>
            <Link href={`/${locale}/avenir`} className="d1-btn mt-3 inline-flex">
              {text.avenir}
            </Link>
          </div>
        ) : (
          <p className="tool-panel-text mt-5">
            <Link href={`/${locale}/visite`} className="tool-panel-link">
              {text.tour}
            </Link>
          </p>
        )}
        {count > 0 && (
          <button
            type="button"
            className="tool-memory-reset mt-4"
            onClick={() => {
              if (!window.confirm(text.resetConfirm)) return;
              resetMemories();
              setLive(text.resetDone);
              button.current?.focus();
              panel.current?.hidePopover();
            }}
          >
            {text.reset}
          </button>
        )}
      </ToolPanel>
      {/* Restoring a memory is announced where it happens (the hall, the tour);
          the counter announces what only it knows: all of them back, or a reset. */}
      <p aria-live="polite" className="sr-only">
        {allBack ? text.allBack : live}
      </p>
    </>
  );
}

/* ── A+ text size ─────────────────────────────────────────────────────── */

const SIZES = ["100", "115", "130"] as const;
const SIZE_KEY = "musee2046:texte";
const sizeListeners = new Set<() => void>();
const readSize = () => document.documentElement.dataset.textSize ?? "100";

/** Applies a text size to the whole site and keeps it for the next visit. */
function setTextSize(value: (typeof SIZES)[number]) {
  const html = document.documentElement;
  if (value === "100") delete html.dataset.textSize;
  else html.dataset.textSize = value;
  try {
    localStorage.setItem(SIZE_KEY, value);
  } catch {
    // Private mode: the size holds for this page.
  }
  for (const l of sizeListeners) l();
}

function TextSize({ t, text }: { t: Tools; text?: ToolsText["textSize"] }) {
  const size = useSyncExternalStore(
    (l) => {
      sizeListeners.add(l);
      return () => sizeListeners.delete(l);
    },
    readSize,
    () => "100",
  );
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  usePanelPlacement(button, panel);

  const choose = setTextSize;
  const next = () => choose(SIZES[(SIZES.indexOf(size as (typeof SIZES)[number]) + 1) % SIZES.length]);
  const label = `${t.textSize} : ${t.textSizeValue.replace("{n}", size)}`;

  // Without the panel's texts (older headers): one button that cycles.
  if (!text)
    return (
      <button type="button" onClick={next} aria-label={label} className="header-tool header-tool-square" data-active={size !== "100" ? "" : undefined}>
        <span aria-hidden lang="en">
          A+
        </span>
      </button>
    );

  return (
    <>
      <button
        ref={button}
        type="button"
        popoverTarget={id}
        aria-label={label}
        className="header-tool header-tool-square"
        data-active={size !== "100" ? "" : undefined}
      >
        <span aria-hidden lang="en">
          A+
        </span>
        {size !== "100" && (
          <span aria-hidden dir="ltr" className="header-tool-value">
            {size}%
          </span>
        )}
      </button>
      <ToolPanel id={id} panel={panel} heading={text.heading} close={text.close}>
        <div role="group" aria-label={text.heading} className="mt-3 grid grid-cols-3 gap-2">
          {SIZES.map((v, i) => (
            <button key={v} type="button" aria-pressed={size === v} onClick={() => choose(v)} className="tool-size">
              <span aria-hidden lang="en" className="tool-size-a" style={{ fontSize: `${1 + i * 0.3}rem` }}>
                A
              </span>
              <span>{text.options[i]}</span>
              <span dir="ltr" className="tool-panel-small">
                {t.textSizeValue.replace("{n}", v)}
              </span>
            </button>
          ))}
        </div>
        <p className="tool-panel-text mt-4">{text.note}</p>
      </ToolPanel>
    </>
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

export function HeaderTools({
  locale,
  t,
  memories,
  text,
  className = "",
}: {
  locale: Locale;
  t: Tools;
  /** The eighteen memories by hall, for the counter's panel (see memoryIndex). */
  memories?: MemoryHall[];
  /** The two panels' texts (see toolsText). */
  text?: ToolsText;
  className?: string;
}) {
  const pathname = usePathname();
  const simple = `/${locale}/simple`;
  const tour = `/${locale}/visite`;
  return (
    <div className={`header-tools ${className}`}>
      <TourShortcut locale={locale} />
      <MemoryCounter t={t} locale={locale} memories={memories} text={text?.memories} />
      <Link href={tour} className="header-tool" aria-current={pathname === tour ? "page" : undefined} aria-keyshortcuts="G">
        {t.tour}
        <kbd aria-hidden className="header-tool-key">
          G
        </kbd>
      </Link>
      <Link href={simple} className="header-tool" aria-current={pathname === simple ? "page" : undefined}>
        {t.accessible}
      </Link>
      <TextSize t={t} text={text?.textSize} />
    </div>
  );
}
