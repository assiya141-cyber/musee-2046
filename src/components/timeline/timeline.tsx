"use client";

import { useEffect, useRef, type KeyboardEvent, type PointerEvent } from "react";

import { eraOf, FIRST_YEAR, LAST_YEAR, PRESENT_YEAR, type Era } from "@/content/pieces";

import { getYear, setYear, useYear } from "./year-store";

/**
 * The timeline (reference/DESIGN.md §5): a gold glass bar at the foot of
 * the 3D halls, 2006 → 2046. One tick per year (41), a longer one with its
 * year every five years, the dashed "today" line at 2026 (on its right: the
 * memories of the future), the era names under the bar. The handle carries
 * the year above it.
 *
 * Drag it (mouse, touch) anywhere on the bar; with the keyboard, ←/→ move
 * one year, PageUp/PageDown five, Home/End to the ends. It is a real
 * slider for screen readers ("2024, époque Jour"). Years always run left
 * to right, Arabic included (§10.7).
 */

export type TimelineText = {
  label: string;
  today: string;
  eras: Record<Era, string>;
  valueText: string;
};

const SPAN = LAST_YEAR - FIRST_YEAR;
const years = Array.from({ length: SPAN + 1 }, (_, i) => FIRST_YEAR + i);
const at = (year: number) => `${((year - FIRST_YEAR) / SPAN) * 100}%`;

/** Each era's years, for its name under the bar. */
const ERAS: { era: Era; from: number; to: number }[] = [
  { era: "aube", from: 2006, to: 2015 },
  { era: "jour", from: 2016, to: 2026 },
  { era: "crepuscule", from: 2027, to: 2036 },
  { era: "aurore", from: 2037, to: 2046 },
];

export function Timeline({ t }: { t: TimelineText }) {
  const year = useYear();
  const track = useRef<HTMLDivElement>(null);
  const handle = useRef<HTMLDivElement>(null);

  const yearAt = (clientX: number) => {
    const box = track.current?.getBoundingClientRect();
    if (!box || box.width === 0) return year;
    return FIRST_YEAR + ((clientX - box.left) / box.width) * SPAN;
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setYear(yearAt(e.clientX));
    handle.current?.focus({ preventScroll: true });
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) setYear(yearAt(e.clientX));
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: -5,
      PageUp: 5,
    };
    // The store's year, not this render's: key repeats can outrun React.
    if (e.key in step) setYear(getYear() + step[e.key]);
    else if (e.key === "Home") setYear(FIRST_YEAR);
    else if (e.key === "End") setYear(LAST_YEAR);
    else return;
    e.preventDefault();
  };

  const valueText = t.valueText.replace("{year}", String(year)).replace("{era}", t.eras[eraOf(year)]);

  // Reached from a link to #frise (the homepage's "40 years" tile): the
  // slider takes the keyboard focus, so the arrows move through the years.
  useEffect(() => {
    if (location.hash === "#frise") handle.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div id="frise" className="timeline glass" dir="ltr">
      <div
        ref={track}
        className="timeline-track"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
      >
        {/* The line, its ticks and their years. */}
        <div aria-hidden className="timeline-line" />
        {years.map((y) => {
          const major = (y - FIRST_YEAR) % 5 === 0;
          return (
            <span
              key={y}
              aria-hidden
              className="timeline-tick"
              data-major={major ? "" : undefined}
              data-ten={major && (y - FIRST_YEAR) % 10 === 0 ? "" : undefined}
              style={{ left: at(y) }}
            >
              {major ? <span className="timeline-tick-year">{y}</span> : null}
            </span>
          );
        })}

        {/* Today: right of this line, the memories of the future. */}
        <span aria-hidden className="timeline-today" style={{ left: at(PRESENT_YEAR) }}>
          <span className="timeline-today-label">
            {t.today}
          </span>
        </span>

        <div
          ref={handle}
          role="slider"
          tabIndex={0}
          aria-label={t.label}
          aria-valuemin={FIRST_YEAR}
          aria-valuemax={LAST_YEAR}
          aria-valuenow={year}
          aria-valuetext={valueText}
          aria-orientation="horizontal"
          className="timeline-handle"
          style={{ left: at(year) }}
          onKeyDown={onKeyDown}
        >
          <span aria-hidden className="timeline-handle-year">
            {year}
          </span>
        </div>
      </div>

      {/* The eras, under the bar. */}
      <ol aria-hidden className="timeline-eras">
        {ERAS.map(({ era, from, to }) => (
          <li
            key={era}
            data-current={eraOf(year) === era ? "" : undefined}
            style={{ left: at((from + to) / 2) }}
          >
            {t.eras[era]}
          </li>
        ))}
      </ol>
    </div>
  );
}
