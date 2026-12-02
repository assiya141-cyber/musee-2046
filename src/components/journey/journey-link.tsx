"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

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
