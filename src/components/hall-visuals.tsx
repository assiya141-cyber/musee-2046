import type { HallId } from "@/i18n/types";

/**
 * One gold line illustration per hall, drawn for this site so each card
 * reads at a glance without stock imagery. Decorative (aria-hidden): the
 * hall title carries the meaning.
 *
 * `uid` keeps gradient ids unique when the same visual appears twice on
 * the page (hero card + hall section).
 */

const VIEW = "0 0 160 120";

function GoldDefs({ uid }: { uid: string }) {
  return (
    <defs>
      {/* userSpaceOnUse: an objectBoundingBox gradient paints nothing on perfectly straight lines. */}
      <linearGradient id={`${uid}-stroke`} gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="112">
        <stop offset="0" style={{ stopColor: "color-mix(in srgb, var(--gold-soft) 70%, var(--ivory))" }} />
        <stop offset="0.55" style={{ stopColor: "var(--gold)" }} />
        <stop offset="1" style={{ stopColor: "color-mix(in srgb, var(--gold-deep) 80%, var(--gold))" }} />
      </linearGradient>
      <radialGradient id={`${uid}-glow`}>
        <stop offset="0" style={{ stopColor: "var(--gold-soft)", stopOpacity: 0.55 }} />
        <stop offset="1" style={{ stopColor: "var(--gold-soft)", stopOpacity: 0 }} />
      </radialGradient>
    </defs>
  );
}

function Sparkle({ x, y, r = 3 }: { x: number; y: number; r?: number }) {
  const k = r * 0.28;
  return <path d={`M${x} ${y - r}Q${x + k} ${y - k} ${x + r} ${y}Q${x + k} ${y + k} ${x} ${y + r}Q${x - k} ${y + k} ${x - r} ${y}Q${x - k} ${y - k} ${x} ${y - r}Z`} />;
}

/** AI: a chip whose die is a small neural network. */
function AiVisual({ uid }: { uid: string }) {
  const inputs = [44, 60, 76];
  const hidden = [40, 53.3, 66.6, 80];
  const outputs = [52, 68];
  const pins = [42, 54, 66, 78];
  return (
    <>
      <circle cx="80" cy="60" r="30" fill={`url(#${uid}-glow)`} stroke="none" />
      <rect x="50" y="30" width="60" height="60" rx="9" />
      <rect x="55" y="35" width="50" height="50" rx="6" strokeOpacity="0.35" />
      {pins.map((p) => (
        <g key={p}>
          <path d={`M${p} 30v-9M${p} 90v9M50 ${p}h-9M110 ${p}h9`} />
          <circle cx={p} cy="19" r="1.6" />
          <circle cx={p} cy="101" r="1.6" />
          <circle cx="39" cy={p} r="1.6" />
          <circle cx="121" cy={p} r="1.6" />
        </g>
      ))}
      <g strokeOpacity="0.45" strokeWidth="0.8">
        {inputs.flatMap((a) => hidden.map((b) => <path key={`i${a}-${b}`} d={`M64 ${a}L80 ${b}`} />))}
        {hidden.flatMap((a) => outputs.map((b) => <path key={`o${a}-${b}`} d={`M80 ${a}L96 ${b}`} />))}
      </g>
      <g style={{ fill: "var(--abyss)" }}>
        {inputs.map((y) => <circle key={y} cx="64" cy={y} r="2.6" />)}
        {hidden.map((y) => <circle key={y} cx="80" cy={y} r="2.6" />)}
      </g>
      {outputs.map((y) => <circle key={y} cx="96" cy={y} r="2.8" fill={`url(#${uid}-stroke)`} />)}
      <path d="M17 34h12l6 6M143 86h-12l-6-6M20 92h9M131 28h9" strokeOpacity="0.6" />
    </>
  );
}

/** Space: a ringed planet on its orbit, a moon, stars and a passing comet. */
function SpaceVisual({ uid }: { uid: string }) {
  return (
    <>
      <circle cx="78" cy="62" r="34" fill={`url(#${uid}-glow)`} stroke="none" />
      <ellipse cx="80" cy="62" rx="68" ry="26" strokeOpacity="0.3" strokeDasharray="2 5" transform="rotate(-12 80 62)" />
      <g transform="rotate(-18 78 62)">
        <ellipse cx="78" cy="62" rx="44" ry="11" strokeOpacity="0.55" />
        <circle cx="78" cy="62" r="23" style={{ fill: "var(--abyss)" }} />
        <path d="M58 52q20-8 40 0M56 63q22-6 44 0M60 73q18-5 36 0" strokeOpacity="0.4" />
        <path d="M34 62A44 11 0 0 0 122 62" strokeWidth="1.8" />
      </g>
      <circle cx="132" cy="30" r="5" style={{ fill: "var(--abyss)" }} />
      <path d="M129 27.5a5 5 0 0 1 6 1" strokeOpacity="0.6" />
      <path d="M14 22l22 10" strokeOpacity="0.25" />
      <path d="M24 26.5l12 5.5" strokeOpacity="0.6" />
      <circle cx="37" cy="32.5" r="1.8" fill={`url(#${uid}-stroke)`} />
      <g fill={`url(#${uid}-stroke)`} stroke="none">
        <Sparkle x={28} y={88} r={3.5} />
        <Sparkle x={138} y={92} r={2.6} />
        <Sparkle x={112} y={18} r={2.2} />
        <circle cx="50" cy="16" r="1" />
        <circle cx="148" cy="60" r="1" />
        <circle cx="18" cy="60" r="1.2" />
      </g>
    </>
  );
}

/** Medicine: a DNA double helix crossed by a heartbeat line. */
function MedicineVisual({ uid }: { uid: string }) {
  const strand = (sign: 1 | -1) => {
    const pts: string[] = [];
    for (let x = 22; x <= 138; x += 2) {
      const y = 60 + sign * 24 * Math.sin(((x - 22) / 116) * Math.PI * 3);
      pts.push(`${x} ${y.toFixed(1)}`);
    }
    return `M${pts.join("L")}`;
  };
  const rungs: { x: number; h: number }[] = [];
  for (let x = 28; x <= 134; x += 7) {
    const h = 24 * Math.sin(((x - 22) / 116) * Math.PI * 3);
    if (Math.abs(h) > 4) rungs.push({ x, h });
  }
  return (
    <>
      <ellipse cx="80" cy="60" rx="62" ry="30" fill={`url(#${uid}-glow)`} stroke="none" />
      <g strokeOpacity="0.45" strokeWidth="0.9">
        {rungs.map(({ x, h }) => (
          <path key={x} d={`M${x} ${(60 - h).toFixed(1)}V${(60 + h).toFixed(1)}`} />
        ))}
      </g>
      <path d={strand(1)} strokeWidth="1.8" />
      <path d={strand(-1)} strokeWidth="1.8" />
      <path d="M8 98h40l5-10 6 20 7-34 7 30 4-6h75" strokeWidth="1.5" />
      <circle cx="73" cy="98" r="2.2" fill={`url(#${uid}-stroke)`} />
      <path d="M134 14v10M129 19h10" strokeOpacity="0.7" />
    </>
  );
}

/** Environment & energy: a wind turbine against the sun, with a leaf and a solar panel. */
function EnvironmentVisual({ uid }: { uid: string }) {
  const blade = "M0 0C4-6 5-20 1.5-36L-1.5-36C-3-20-3-6 0 0Z";
  return (
    <>
      <circle cx="50" cy="44" r="30" fill={`url(#${uid}-glow)`} stroke="none" />
      <circle cx="50" cy="44" r="14" />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        return (
          <path
            key={i}
            d={`M${(50 + c * 19).toFixed(1)} ${(44 + s * 19).toFixed(1)}L${(50 + c * 24).toFixed(1)} ${(44 + s * 24).toFixed(1)}`}
            strokeOpacity="0.55"
          />
        );
      })}
      <path d="M8 106h144" strokeOpacity="0.5" />
      <path d="M102 106L104.5 50h1L108 106" style={{ fill: "var(--abyss)" }} />
      <g className="hall-spin" style={{ transformOrigin: "105px 48px" }}>
        {[0, 120, 240].map((r) => (
          <path key={r} d={blade} transform={`translate(105 48) rotate(${r})`} style={{ fill: "var(--abyss)" }} />
        ))}
      </g>
      <circle cx="105" cy="48" r="3" fill={`url(#${uid}-stroke)`} />
      <path d="M118 106l6-14h22l-6 14ZM124 92l-3.2 14M131.3 92l-3 14M138.6 92l-3 14M121 99h22" strokeOpacity="0.8" />
      <path d="M30 104C26 90 34 80 50 78C52 94 44 102 30 104ZM30 104L46 84" />
    </>
  );
}

/** Future inventions: a light bulb with a gear for a filament. */
function FutureVisual({ uid }: { uid: string }) {
  const teeth = 8;
  const gear: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 11 : 8.5;
    const a1 = a - Math.PI / (teeth * 2) / 1.6;
    const a2 = a + Math.PI / (teeth * 2) / 1.6;
    gear.push(`${(80 + r * Math.cos(a1)).toFixed(1)} ${(50 + r * Math.sin(a1)).toFixed(1)}`);
    gear.push(`${(80 + r * Math.cos(a2)).toFixed(1)} ${(50 + r * Math.sin(a2)).toFixed(1)}`);
  }
  return (
    <>
      <circle cx="80" cy="50" r="34" fill={`url(#${uid}-glow)`} stroke="none" />
      <path d="M66 71A25.2 25.2 0 1 1 94 71L92 82H68Z" style={{ fill: "var(--abyss)" }} />
      <path d="M68 86h24M69.5 90h21M72 94h16M75 98q5 4 10 0" />
      <g className="hall-spin-slow" style={{ transformOrigin: "80px 50px" }}>
        <path d={`M${gear.join("L")}Z`} />
        <circle cx="80" cy="50" r="3.5" />
      </g>
      <path d="M76 71l4-10 4 10" strokeOpacity="0.5" />
      <g strokeOpacity="0.55">
        <path d="M80 14v-8M52 24l-5-5M108 24l5-5M44 50h-8M116 50h8" />
      </g>
      <g fill={`url(#${uid}-stroke)`} stroke="none">
        <Sparkle x={30} y={86} r={4} />
        <Sparkle x={130} y={84} r={3} />
        <Sparkle x={124} y={14} r={2.4} />
        <circle cx="36" cy="20" r="1.1" />
      </g>
    </>
  );
}

/** Humanity & society: people of every height joined hand in hand, rising from an open book. */
function HumanityVisual({ uid }: { uid: string }) {
  // Heads along a gentle arc; the two shorter figures are children.
  const people = [
    { x: 40, y: 44, s: 0.9 },
    { x: 60, y: 38, s: 0.72 },
    { x: 80, y: 30, s: 1 },
    { x: 100, y: 38, s: 0.72 },
    { x: 120, y: 44, s: 0.9 },
  ];
  const hand = (p: (typeof people)[number]) => p.y + 12 * p.s;
  return (
    <>
      <circle cx="80" cy="56" r="34" fill={`url(#${uid}-glow)`} stroke="none" />
      {/* Joined hands: an arm from each figure down to the next one's. */}
      {people.slice(1).map((p, i) => {
        const a = people[i];
        const mx = (a.x + p.x) / 2;
        const my = Math.max(hand(a), hand(p)) + 5;
        return <path key={p.x} d={`M${a.x + 3.5 * a.s} ${hand(a)}Q${mx} ${my + 3} ${p.x - 3.5 * p.s} ${hand(p)}`} />;
      })}
      {people.map((p) => (
        <g key={p.x}>
          <circle cx={p.x} cy={p.y} r={4.4 * p.s} fill="#0b1517" />
          <path d={`M${p.x - 6 * p.s} ${p.y + 22 * p.s}C${p.x - 6 * p.s} ${p.y + 9 * p.s} ${p.x + 6 * p.s} ${p.y + 9 * p.s} ${p.x + 6 * p.s} ${p.y + 22 * p.s}`} fill="#0b1517" />
        </g>
      ))}
      {/* The open book, its pages lit. */}
      <path d="M80 82C69 77 54 76 40 80V100C54 96 69 97 80 102C91 97 106 96 120 100V80C106 76 91 77 80 82Z" fill="#0b1517" />
      <path d="M80 82V102" />
      <g strokeOpacity="0.45" strokeWidth="0.9">
        <path d="M48 86q12-3 26 1M48 91q12-3 26 1M86 87q14-4 26-1M86 92q14-4 26-1" />
      </g>
      <g fill={`url(#${uid}-stroke)`} stroke="none">
        <Sparkle x={80} y={14} r={4} />
        <Sparkle x={28} y={24} r={2.6} />
        <Sparkle x={134} y={22} r={3} />
        <circle cx="62" cy="18" r="1.1" />
        <circle cx="100" cy="16" r="1.1" />
      </g>
    </>
  );
}

const visuals: Record<HallId, (p: { uid: string }) => React.ReactNode> = {
  ai: AiVisual,
  space: SpaceVisual,
  medicine: MedicineVisual,
  environment: EnvironmentVisual,
  "future-inventions": FutureVisual,
  humanity: HumanityVisual,
};

export function HallVisual({ id, uid, className = "" }: { id: HallId; uid: string; className?: string }) {
  const Visual = visuals[id];
  return (
    <svg
      viewBox={VIEW}
      aria-hidden
      focusable="false"
      fill="none"
      stroke={`url(#${uid}-stroke)`}
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`hall-visual ${className}`}
    >
      <GoldDefs uid={uid} />
      <Visual uid={uid} />
    </svg>
  );
}
