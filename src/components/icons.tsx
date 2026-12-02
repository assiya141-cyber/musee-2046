import type { SVGProps } from "react";

/** Line icons drawn for this site. Decorative: always aria-hidden. */

export function TempleIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 56 52" fill="currentColor" aria-hidden {...props}>
      <path d="M28 1 2 14.5V19h52v-4.5L28 1Zm0 4.6L46.6 15H9.4L28 5.6Z" />
      <rect x="4" y="21.5" width="48" height="3" rx="0.6" />
      <rect x="8" y="27" width="5" height="16" rx="0.8" />
      <rect x="19" y="27" width="5" height="16" rx="0.8" />
      <rect x="32" y="27" width="5" height="16" rx="0.8" />
      <rect x="43" y="27" width="5" height="16" rx="0.8" />
      <rect x="4" y="45" width="48" height="2.8" rx="0.6" />
      <rect x="1" y="49" width="54" height="3" rx="0.6" />
    </svg>
  );
}

/** Points forward in reading order: flipped in Arabic by the caller (rtl:-scale-x-100). */
export function ArrowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden {...props}>
      <path d="M3.5 10h13M11.5 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden {...props}>
      <path d="m2.5 4.5 3.5 3.5 3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MenuIcon({ open, ...props }: SVGProps<SVGSVGElement> & { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden {...props}>
      {open ? (
        <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
      ) : (
        <path d="M4 8h16M4 16h16" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function MouseIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 18 30" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden {...props}>
      <rect x="1" y="1" width="16" height="28" rx="8" />
      <path d="M9 7v5" strokeLinecap="round" className="animate-scroll-wheel" />
    </svg>
  );
}

/* ── Explore the Museum page ─────────────────────────────────────────── */

export function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden {...props}>
      <path d="M10 2.2 1.6 9.4l1 1.15L4 9.35V17.5h4.6v-5h2.8v5H16V9.35l1.4 1.2 1-1.15L10 2.2Z" />
    </svg>
  );
}

/** An exhibit cube, for "Collections". */
export function CubeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M10 2 17 5.6v8.8L10 18l-7-3.6V5.6L10 2Z" />
      <path d="M3 5.6 10 9.2l7-3.6M10 9.2V18" />
    </svg>
  );
}

export function InfoIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden {...props}>
      <path d="M10 1.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17ZM9 8.5h2v6H9v-6Zm1-4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
    </svg>
  );
}

export function CalendarIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden {...props}>
      <rect x="2.75" y="4" width="14.5" height="13.25" rx="1.75" />
      <path d="M2.75 8h14.5M6.5 2v3.5M13.5 2v3.5" strokeLinecap="round" />
      <path d="M6 11h1.5M9.25 11h1.5M12.5 11H14M6 14h1.5M9.25 14h1.5" strokeLinecap="round" />
    </svg>
  );
}

export function DocumentIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M4.5 2h7.5l3.5 3.5V18h-11V2Z" />
      <path d="M12 2v3.5h3.5M7.25 10h5.5M7.25 13h5.5" strokeLinecap="round" />
    </svg>
  );
}
