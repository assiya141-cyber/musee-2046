import type { SVGProps } from "react";

import type { BuilderId, MissionId } from "../data";

/**
 * Icônes au trait fin (grille 48 × 48, couleur héritée), dans le style des
 * icônes des salles. Décoratives : le titre porte le sens.
 */
const builderPaths: Record<BuilderId, React.ReactNode> = {
  // Savants : une fiole qui fait des bulles
  scientists: (
    <>
      <path d="M19 6h10M21 6v12L10 38a3 3 0 0 0 2.6 4.5h22.8A3 3 0 0 0 38 38L27 18V6" />
      <path d="M14.5 30h19" />
      <circle cx="21" cy="35" r="1.6" />
      <circle cx="27" cy="37" r="1.2" />
      <circle cx="33" cy="9" r="1.4" />
      <circle cx="37" cy="4.5" r="1" />
    </>
  ),
  // Inventeurs : une ampoule
  lepine: (
    <>
      <path d="M17 30a12 12 0 1 1 14 0c-1.6 1.2-2 2.6-2 4.5h-10c0-1.9-.4-3.3-2-4.5Z" />
      <path d="M19 38.5h10M20.5 42.5h7" />
      <path d="M24 34.5V24l-3.5-3.5M24 24l3.5-3.5" />
    </>
  ),
  // Collectifs : trois personnes
  collectives: (
    <>
      <circle cx="24" cy="15" r="5" />
      <circle cx="11" cy="20" r="4" />
      <circle cx="37" cy="20" r="4" />
      <path d="M14 40a10 10 0 0 1 20 0" />
      <path d="M4 38a7 7 0 0 1 11-5.7M44 38a7 7 0 0 0-11-5.7" />
    </>
  ),
  // Équipes : une antenne de radiotélescope
  teams: (
    <>
      <path d="M8 22a16 16 0 0 0 22 14.8L13.2 14A16 16 0 0 0 8 22Z" />
      <path d="M21.5 25.5 31 16" />
      <circle cx="32.5" cy="14.5" r="2" />
      <path d="M17 36l-4 7h14l-3-5.5" />
      <path d="M37 8a8 8 0 0 1 4 6M36 3a13 13 0 0 1 9 10" />
    </>
  ),
  // Hasards heureux : une étoile filante
  chance: (
    <>
      <path d="m30 8 3.1 6.3 7 1-5 4.9 1.2 6.9-6.3-3.3-6.2 3.3 1.2-6.9-5-4.9 6.9-1Z" />
      <path d="M20 28 6 42M16 22 8 30M26 34l-6 6" />
    </>
  ),
};

const missionPaths: Record<MissionId, React.ReactNode> = {
  code: (
    <>
      <path d="m17 15-10 9 10 9M31 15l10 9-10 9M27 10l-6 28" />
    </>
  ),
  wikipedia: (
    <>
      <path d="M8 10h12a4 4 0 0 1 4 4v26a3 3 0 0 0-3-3H8ZM40 10H28a4 4 0 0 0-4 4v26a3 3 0 0 1 3-3h13Z" />
      <path d="M12 17h7M12 22h7M29 17h7M29 22h7" />
    </>
  ),
  opensource: (
    <>
      <circle cx="14" cy="10" r="4" />
      <circle cx="14" cy="38" r="4" />
      <circle cx="34" cy="18" r="4" />
      <path d="M14 14v20M34 22c0 8-20 4-20 12" />
    </>
  ),
  digital: (
    <>
      <rect x="15" y="5" width="18" height="34" rx="3" />
      <path d="M22 34h4" />
      <path d="M30 44c-6 0-10-4-10-10 6 0 10 4 10 10ZM30 44c0-8 6-12 12-12 0 7-5 12-12 12Z" />
    </>
  ),
  greenwall: (
    <>
      <path d="M4 40h40" />
      <path d="M12 40V28M12 28c-4 0-6-3-6-7 4 0 6 3 6 7Zm0 0c0-5 3-8 7-8 0 5-3 8-7 8Z" />
      <path d="M30 40V22M30 22c-5 0-8-4-8-9 5 0 8 4 8 9Zm0 0c0-6 4-10 9-10 0 6-4 10-9 10Z" />
      <circle cx="40" cy="8" r="3" />
    </>
  ),
};

function Icon({ children, ...props }: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      {children}
    </svg>
  );
}

export function BuilderIcon({ id, ...props }: { id: BuilderId } & SVGProps<SVGSVGElement>) {
  return <Icon {...props}>{builderPaths[id]}</Icon>;
}

export function MissionIcon({ id, ...props }: { id: MissionId } & SVGProps<SVGSVGElement>) {
  return <Icon {...props}>{missionPaths[id]}</Icon>;
}
