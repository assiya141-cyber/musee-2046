"use client";

import Link from "next/link";
import { useEffect, type ComponentProps, type MouseEvent } from "react";

import { useJourney } from "./journey-provider";

/**
 * A link to the 2046 hall that travels there: the time-travel journey
 * instead of a plain page change. It stays a real link: without
 * JavaScript, or opened in a new tab (Ctrl/⌘/middle click), it simply
 * goes to the page.
 */
export function JourneyLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const journey = useJourney();

  const prepare = () => journey?.prepare(href);

  // Builds the journey while the page is at rest, so the click answers at once
  // (otherwise the tunnel's 3D canvas is created on the click: a visible pause).
  // Not on modest devices or with Save-Data: there it still waits for hover, focus or touch.
  useEffect(() => {
    if (!journey) return;
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    if (nav.connection?.saveData || (nav.deviceMemory ?? 8) < 4 || (nav.hardwareConcurrency ?? 8) < 4) return;
    const ric = window.requestIdleCallback;
    if (ric) {
      const id = ric(() => journey.prepare(href), { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => journey.prepare(href), 2500);
    return () => window.clearTimeout(id);
  }, [journey, href]);

  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || !journey) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (journey.start(href)) e.preventDefault();
  };

  return (
    <Link
      href={href}
      onPointerEnter={prepare}
      onFocus={prepare}
      onTouchStart={prepare}
      onClick={handleClick}
      {...props}
    />
  );
}
