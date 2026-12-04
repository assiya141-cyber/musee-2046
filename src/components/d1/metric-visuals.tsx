"use client";

import Link from "next/link";
import { useRef, type MouseEvent, type ReactNode } from "react";

import { HallVisual } from "@/components/hall-visuals";
import { MEMORY_TOTAL, useRestored } from "@/components/memories/memory-store";
import type { HallId } from "@/i18n/types";

/**
 * The small, live pictures of "The museum in numbers" (d1-sections.tsx).
 * Every number is also written in words in its card: the pictures are an
 * extra, never the only way to understand it.
 */

/**
 * A whole card that is clickable. The real link is the card's call to
 * action (`cta`, a link the keyboard and screen readers reach); a click
 * anywhere else on the card follows it, except on a link inside the card
 * (the six halls).
 */
export function MetricCard({ cta, future = false, children }: { cta: ReactNode; future?: boolean; children: ReactNode }) {
  const box = useRef<HTMLLIElement>(null);
  const onClick = (e: MouseEvent<HTMLLIElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest("a")) return;
    // Selecting text is not a click.
    if (window.getSelection()?.toString()) return;
    box.current?.querySelector<HTMLAnchorElement>(".d1-metric-cta")?.click();
  };
  return (
    <li ref={box} onClick={onClick} className="d1-metric-tile d1-reveal group" data-future={future ? "" : undefined}>
      {children}
      {cta}
    </li>
  );
}

/** 36 pieces: one dot each, white for the real ones, orange for the memories of the future. */
export function PiecesDots({ real, futur, labels }: { real: number; futur: number; labels: { real: string; futur: string } }) {
  return (
    <div className="metric-viz metric-pieces">
      <div aria-hidden className="metric-dots">
        {Array.from({ length: real + futur }, (_, i) => (
          <span key={i} data-kind={i < real ? "archive" : "futur"} />
        ))}
      </div>
      {/* The legend: always written; hovering a colour (dots or legend) brings its line forward. */}
      <ul className="metric-legend">
        <li data-kind="archive">
          <span aria-hidden className="metric-swatch" />
          {labels.real.replace("{n}", String(real))}
        </li>
        <li data-kind="futur">
          <span aria-hidden className="metric-swatch" />
          {labels.futur.replace("{n}", String(futur))}
        </li>
      </ul>
    </div>
  );
}

/** 6 halls: their drawings; each one names its hall on hover or focus and leads to it. */
export function HallsRow({ halls }: { halls: { id: HallId; title: string; href: string }[] }) {
  return (
    <ul className="metric-viz metric-halls">
      {halls.map((h) => (
        <li key={h.id}>
          <Link href={h.href} aria-label={h.title} className="metric-hall">
            <HallVisual id={h.id} uid={`metric-${h.id}`} className="w-full" />
            <span aria-hidden className="metric-hall-name">
              {h.title}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** 40 years: a small timeline, 2006 → 2026 in white (real), 2026 → 2046 in orange (future), with a moving cursor. */
export function YearsStrip() {
  return (
    <div aria-hidden dir="ltr" className="metric-viz metric-years">
      <div className="metric-years-track">
        <span className="metric-years-past" />
        <span className="metric-years-future" />
        <span className="metric-years-cursor" />
      </div>
      <div className="metric-years-labels d1-latin">
        <span>2006</span>
        <span>2026</span>
        <span className="d1-future">2046</span>
      </div>
    </div>
  );
}

/** 18 memories: a ring showing the visitor's real progress, read live from the memories store. */
export function MemoryRing({ label, caption }: { label: string; caption: string }) {
  const count = useRestored().length;
  const r = 26;
  const length = 2 * Math.PI * r;
  const done = Math.min(1, count / MEMORY_TOTAL);
  const text = label.replace("{n}", String(count)).replace("{total}", String(MEMORY_TOTAL));
  return (
    <div className="metric-viz metric-ring">
      <svg viewBox="0 0 64 64" role="img" aria-label={text} className="size-16 shrink-0">
        <circle cx="32" cy="32" r={r} fill="none" stroke="var(--d1-control)" strokeWidth="6" />
        <circle
          cx="32"
          cy="32"
          r={r}
          fill="none"
          stroke="var(--d1-orange)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={length}
          strokeDashoffset={length * (1 - done)}
          transform="rotate(-90 32 32)"
          className="metric-ring-arc"
        />
      </svg>
      <p aria-hidden className="d1-strong">
        <span dir="ltr" className="d1-latin d1-future text-[1.0625rem]">
          {count} / {MEMORY_TOTAL}
        </span>
        <span className="d1-steel mt-1 block">{caption}</span>
      </p>
    </div>
  );
}
