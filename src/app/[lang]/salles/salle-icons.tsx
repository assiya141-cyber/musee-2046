import type { SVGProps } from "react";

import type { SalleId } from "./data";

/**
 * Une icône par salle : trait fin, même grille (48 × 48), couleur héritée
 * (currentColor, donc or avec `text-gold`). Décoratives : le titre de la
 * salle porte le sens.
 */

function Ai() {
  return (
    <>
      <rect x="13" y="13" width="22" height="22" rx="4" />
      <path d="M19 8v5M24 8v5M29 8v5M19 35v5M24 35v5M29 35v5M8 19h5M8 24h5M8 29h5M35 19h5M35 24h5M35 29h5" />
      <path d="M19.5 19.5 24 24l4.5-4.5M19.5 28.5 24 24l4.5 4.5" />
      <circle cx="19.5" cy="19.5" r="1.6" />
      <circle cx="19.5" cy="28.5" r="1.6" />
      <circle cx="28.5" cy="19.5" r="1.6" />
      <circle cx="28.5" cy="28.5" r="1.6" />
      <circle cx="24" cy="24" r="2" />
    </>
  );
}

function Space() {
  return (
    <>
      <circle cx="24" cy="25" r="9" />
      <ellipse cx="24" cy="25" rx="18" ry="5.5" transform="rotate(-18 24 25)" />
      <path d="M38 6.5v5M35.5 9h5" />
      <circle cx="9" cy="10" r="1" />
      <circle cx="41" cy="39" r="1.2" />
    </>
  );
}

function Medicine() {
  return (
    <>
      <path d="M17 6c0 8 14 10 14 18s-14 10-14 18" />
      <path d="M31 6c0 8-14 10-14 18s14 10 14 18" />
      <path d="M19 9.5h10M20.5 20h7M20.5 28h7M19 38.5h10" />
    </>
  );
}

function Environment() {
  return (
    <>
      <path d="M11 38C11 22 21 13 38 12c0 17-9 26-24 26" />
      <path d="M11 38 29 20" />
      <path d="M21 30h7M18 25l.5-6" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 5.5v1.5M12 17v1.5M5.5 12H7M17 12h1.5" />
    </>
  );
}

function FutureInventions() {
  return (
    <>
      <path d="M18.5 31c-3.2-2.3-5.5-6-5.5-10.5a11 11 0 0 1 22 0c0 4.5-2.3 8.2-5.5 10.5v3.5h-11z" />
      <path d="M19.5 38.5h9M21 42h6" />
      <path d="M20.5 27l3.5-6 3.5 6" />
      <path d="M40 6v5M37.5 8.5h5M8 33v3M6.5 34.5h3" />
    </>
  );
}

function Society() {
  return (
    <>
      <circle cx="24" cy="15" r="4.2" />
      <circle cx="12" cy="20" r="3.2" />
      <circle cx="36" cy="20" r="3.2" />
      <path d="M15.5 35a8.5 8.5 0 0 1 17 0" />
      <path d="M5 35a7 7 0 0 1 11.5-5.4M43 35a7 7 0 0 0-11.5-5.4" />
      <path d="M8 40.5h32" />
    </>
  );
}

const icons: Record<SalleId, () => React.ReactNode> = {
  ai: Ai,
  space: Space,
  medicine: Medicine,
  environment: Environment,
  "future-inventions": FutureInventions,
  society: Society,
};

export function SalleIcon({ id, ...props }: { id: SalleId } & SVGProps<SVGSVGElement>) {
  const Icon = icons[id];
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable="false"
      {...props}
    >
      <Icon />
    </svg>
  );
}
