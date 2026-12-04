"use client";

import { useEffect, useRef, useState } from "react";

const DURATION = 1200; // ms

/**
 * A number that counts from 0 to `value` the first time it comes into view.
 * - The real number is in the HTML from the start (without JavaScript, and
 *   for screen readers, which read the hidden copy and never hear the count).
 * - With prefers-reduced-motion, it does not move: it shows the number.
 */
export function CountUp({ value, className = "" }: { value: number; className?: string }) {
  const [shown, setShown] = useState(value);
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    let frame = 0;
    // Already on screen (e.g. reload in the middle of the page): no count.
    const r = el.getBoundingClientRect();
    if (r.top < innerHeight && r.bottom > 0) return;

    setShown(0);
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / DURATION);
          // Fast at first, gentle at the end (ease-out).
          setShown(Math.round(value * (1 - (1 - t) ** 3)));
          if (t < 1) frame = requestAnimationFrame(step);
        };
        frame = requestAnimationFrame(step);
      },
      { threshold: 0.6 },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={box} className={className}>
      <span aria-hidden className="inline-block" style={{ minWidth: `${String(value).length}ch` }}>
        {shown}
      </span>
      <span className="sr-only">{value}</span>
    </span>
  );
}
