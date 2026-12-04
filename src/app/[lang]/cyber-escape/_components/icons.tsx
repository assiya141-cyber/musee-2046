import type { SVGProps } from "react";

import type { LockId } from "../locks";

/** Line icons in AMAN's style: 24px grid, 1.5 stroke, round joins. Decorative (aria-hidden). */
function Svg(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    />
  );
}

export function ArrowIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </Svg>
  );
}

export function SunIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4" />
    </Svg>
  );
}

export function MoonIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </Svg>
  );
}

export function ChevronIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M15 6l-6 6 6 6" />
    </Svg>
  );
}

export function HomeIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M4 11l8-6.5 8 6.5M6 9.5V19h12V9.5" />
    </Svg>
  );
}

export function CheckIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <Svg {...props}>
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </Svg>
  );
}

export function LockIcon({ open, ...props }: SVGProps<SVGSVGElement> & { open?: boolean }) {
  return (
    <Svg {...props}>
      <rect x="5" y="10.5" width="14" height="10" rx="2" />
      <path d={open ? "M8.5 10.5V7.5a3.5 3.5 0 0 1 6.8-1.2" : "M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3"} />
      <path d="M12 14.5v2" />
    </Svg>
  );
}

/** One icon per lock: a globe (web), a key (crypto), a magnifier over lines (forensics). */
export function LockKindIcon({ kind, ...props }: SVGProps<SVGSVGElement> & { kind: LockId }) {
  if (kind === "web") {
    return (
      <Svg {...props}>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.1 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.1-3.6-8.5S9.6 5.8 12 3.5Z" />
      </Svg>
    );
  }
  if (kind === "crypto") {
    return (
      <Svg {...props}>
        <circle cx="8" cy="12" r="3.5" />
        <path d="M11.5 12H20.5M17.5 12v3M20.5 12v2.5" />
      </Svg>
    );
  }
  return (
    <Svg {...props}>
      <path d="M4 5.5h9M4 9.5h6M4 13.5h4" />
      <circle cx="15" cy="14" r="4" />
      <path d="M18 17l3 3" />
    </Svg>
  );
}
