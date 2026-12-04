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

/**
 * The museum's mark: a portico whose five columns rise like a timeline,
 * 2006 → 2046; the last one, the future, in Signal Orange. Designed with
 * Gemini (Nano Banana 2.1), redrawn here as vectors so it stays sharp at
 * 20px. The porcelain parts follow the text colour (currentColor). Not
 * mirrored in Arabic: the site's years always run left to right.
 */
export function MuseumLogo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 548 538" fill="currentColor" aria-hidden {...props}>
      <polygon points="0,174 548,0 548,32 0,206" />
      <rect x="49" y="219" width="30" height="263" />
      <rect x="154" y="184" width="30" height="298" />
      <rect x="259" y="149" width="30" height="333" />
      <rect x="365" y="113" width="30" height="369" />
      <rect x="470" y="78" width="30" height="404" fill="var(--signal-orange, #ff791b)" />
      <rect x="0" y="508" width="548" height="30" />
    </svg>
  );
}

/**
 * The round logo: a badge with the portico (MuseumLogo above) in the centre,
 * the museum's word on the top arc and "2046", in Signal Orange (the future),
 * on the bottom arc. The text follows the page's language (src/i18n/site-name.ts).
 * Decorative: the link around it carries the name (aria-label).
 * `idPrefix` must be unique on the page: the arcs are referenced by id.
 */
export function MuseumBadge({
  word,
  idPrefix,
  arabic = false,
  ...props
}: SVGProps<SVGSVGElement> & { word: string; idPrefix: string; arabic?: boolean }) {
  const top = `${idPrefix}-arc-top`;
  const bottom = `${idPrefix}-arc-bottom`;
  // Latin capitals are spaced out a little; Arabic never is (it would break the joined letters).
  const text = {
    fontFamily: "var(--font-display)",
    fontWeight: 600,
    fontSize: arabic ? 22 : 19,
    letterSpacing: arabic ? 0 : 1.6,
  } as const;
  return (
    <svg viewBox="0 0 120 120" aria-hidden focusable="false" {...props}>
      <defs>
        {/* Both arcs run left to right, so both texts read upright. */}
        <path id={top} d="M 15 60 A 45 45 0 0 1 105 60" fill="none" />
        <path id={bottom} d="M 15 60 A 45 45 0 0 0 105 60" fill="none" />
      </defs>
      <circle cx="60" cy="60" r="58" fill="#000" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="60" cy="60" r="32" fill="none" stroke="var(--color-graphite, #6e6e73)" strokeWidth="1" />
      <text fill="currentColor" style={text} dominantBaseline="central" textAnchor="middle" direction="ltr">
        <textPath href={`#${top}`} startOffset="50%">
          {word}
        </textPath>
      </text>
      <text
        fill="var(--signal-orange, #ff791b)"
        style={{ ...text, fontSize: 19, letterSpacing: 1.6 }}
        dominantBaseline="central"
        textAnchor="middle"
        direction="ltr"
      >
        <textPath href={`#${bottom}`} startOffset="50%">
          2046
        </textPath>
      </text>
      {/* Two dots where the words meet. */}
      <circle cx="15" cy="60" r="2.2" fill="currentColor" />
      <circle cx="105" cy="60" r="2.2" fill="currentColor" />
      {/* The portico, scaled from MuseumLogo's 548 × 538 drawing. */}
      <g transform="translate(41.4 41.7) scale(0.068)" fill="currentColor">
        <polygon points="0,174 548,0 548,32 0,206" />
        <rect x="49" y="219" width="30" height="263" />
        <rect x="154" y="184" width="30" height="298" />
        <rect x="259" y="149" width="30" height="333" />
        <rect x="365" y="113" width="30" height="369" />
        <rect x="470" y="78" width="30" height="404" fill="var(--signal-orange, #ff791b)" />
        <rect x="0" y="508" width="548" height="30" />
      </g>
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

/** Six rooms side by side, for "the halls". */
export function HallsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden {...props}>
      <rect x="2" y="3" width="4.5" height="6" rx="1" />
      <rect x="7.75" y="3" width="4.5" height="6" rx="1" />
      <rect x="13.5" y="3" width="4.5" height="6" rx="1" />
      <rect x="2" y="11" width="4.5" height="6" rx="1" />
      <rect x="7.75" y="11" width="4.5" height="6" rx="1" />
      <rect x="13.5" y="11" width="4.5" height="6" rx="1" />
    </svg>
  );
}

/** A spark, for a memory of the future. */
export function MemoryIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden {...props}>
      <path d="M10 2.5c.6 3.9 2.6 5.9 6.5 6.5-3.9.6-5.9 2.6-6.5 6.5-.6-3.9-2.6-5.9-6.5-6.5 3.9-.6 5.9-2.6 6.5-6.5Z" />
      <path d="M16 14.5v3M14.5 16h3" strokeLinecap="round" />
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
