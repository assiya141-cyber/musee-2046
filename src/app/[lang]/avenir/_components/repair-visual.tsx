/**
 * Illustration dorée au trait pour la carte « Réparer » : une clé plate, un petit
 * engrenage et une boucle (réparer, réutiliser). Même style que les illustrations
 * des salles (src/components/hall-visuals.tsx) : même cadre 160 × 120, trait doré
 * en dégradé, halo, formes pleines couleur nuit, étincelles. Couleurs prises dans
 * les jetons du design. Décorative : aria-hidden.
 */

const UID = "repair";

/** Étincelle à quatre branches, comme dans les illustrations des salles. */
function Sparkle({ x, y, r = 3 }: { x: number; y: number; r?: number }) {
  const k = r * 0.28;
  return <path d={`M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`} />;
}

/** Petit engrenage : 8 dents autour d'un cercle. */
function Gear({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const teeth = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const p = (d: number) => `${(cx + d * Math.cos(a)).toFixed(1)} ${(cy + d * Math.sin(a)).toFixed(1)}`;
    return `M${p(r)}L${p(r + 3.5)}`;
  }).join("");
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill="var(--color-night)" />
      <path d={teeth} strokeWidth="2.4" />
      <circle cx={cx} cy={cy} r={r * 0.35} strokeOpacity="0.6" />
    </g>
  );
}

export function RepairVisual({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      aria-hidden
      focusable="false"
      fill="none"
      stroke={`url(#${UID}-stroke)`}
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`hall-visual ${className}`}
    >
      <defs>
        {/* userSpaceOnUse : un dégradé en objectBoundingBox ne peint rien sur une ligne droite. */}
        <linearGradient id={`${UID}-stroke`} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="112">
          <stop offset="0" stopColor="var(--color-bronze-light)" />
          <stop offset="0.55" stopColor="var(--color-bronze-light)" />
          <stop offset="1" stopColor="var(--color-bronze)" />
        </linearGradient>
        <radialGradient id={`${UID}-glow`}>
          <stop offset="0" stopColor="var(--color-bronze-light)" stopOpacity="0.5" />
          <stop offset="1" stopColor="var(--color-bronze-light)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Halo */}
      <circle cx="80" cy="60" r="32" fill={`url(#${UID}-glow)`} stroke="none" />

      {/* Boucle pointillée : réparer, réutiliser */}
      <path d="M126 84A52 52 0 0 1 36 90" strokeOpacity="0.35" strokeDasharray="2 5" />
      <path d="M36 90l1.5-7M36 90l7 1" strokeOpacity="0.5" />

      {/* Clé plate : manche arrondi et tête à mâchoire ouverte */}
      <g transform="rotate(-35 80 60)">
        <path
          d="M40 55H104L108 52A15 15 0 0 1 128 48L120 56V64L128 72A15 15 0 0 1 108 68L104 65H40A5 5 0 0 1 40 55Z"
          fill="var(--color-night)"
          strokeWidth="1.6"
        />
        <circle cx="46" cy="60" r="2.4" />
        <path d="M58 60H98" strokeOpacity="0.4" />
      </g>

      <Gear cx={34} cy={30} r={8} />

      <g fill={`url(#${UID}-stroke)`} stroke="none">
        <Sparkle x={140} y={52} r={3.2} />
        <Sparkle x={128} y={100} r={2.4} />
        <Sparkle x={62} y={18} r={2} />
        <circle cx="150" cy="30" r="1" />
        <circle cx="18" cy="64" r="1" />
      </g>
    </svg>
  );
}
