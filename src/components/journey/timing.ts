/**
 * The forward journey (2026 → 2046) as pure functions of time, so the
 * canvas, the HTML timeline and the page phases all read one clock.
 * Every moment of the journey is a constant in T: nothing else holds a time.
 *
 *    0 – 1.8 s  Departure: the Earth spins up, the homepage drifts closer
 *               and sinks into the night.
 *  1.2 – 2.6 s  We dive into the Earth: it swells past the camera.
 *  1.9 s        Inside, the space-time tunnel opens: a wireframe corridor,
 *               warp streaks stretching as we accelerate (full speed 4.4 s).
 *  2.7 s        2026. Each later year is a gate we fly through:
 *               2030 (3.8 s) · 2035 (4.9 s) · 2040 (6.0 s) · 2046 (7.1 s).
 *  3.0 s        The 2046 hall is loaded behind the tunnel (route change).
 *  6.6 s        We slow down; the light at the end of the tunnel grows.
 *  7.4 s        Arrival: the light opens into the hall, which comes towards
 *               us; the same Earth flies out to its place under the dome.
 *  9.0 s        End.
 */

export const YEARS = [2026, 2030, 2035, 2040, 2046] as const;

type Span = readonly [number, number];

export const T = {
  /** The Earth reaches full spin; the night has covered the homepage. */
  SPIN_UP: 1800,
  BACKDROP: [0, 1800] as Span,
  /** The Earth swells to fill the screen (we dive in), fading in its last part. */
  DIVE: [1200, 2600] as Span,
  DIVE_FADE: [2100, 2600] as Span,
  STREAKS_IN: [1500, 2400] as Span,
  TUNNEL_IN: [1900, 2600] as Span,
  /** Accelerating to full speed, then slowing before the exit. */
  ACCELERATE: [1900, 4400] as Span,
  SLOW: [6600, 8100] as Span,
  /** The flight sways between these: fading in, fading out. */
  SWAY_IN: [2200, 3200] as Span,
  SWAY_OUT: [6800, 7400] as Span,
  NAVIGATE: 3000,
  /** When each year is reached (for 2030 onwards: when its gate is passed). */
  YEARS: [2700, 3800, 4900, 6000, 7100] as const,
  /** How long a gate takes to come at us from the end of the tunnel. */
  GATE: 1300,
  TIMELINE_IN: [2500, 2700] as Span,
  /** The light at the end of the tunnel growing. */
  END_LIGHT: [7000, 7500] as Span,
  /** The tunnel waits here, still flying, if the hall is not ready yet. */
  ARRIVE: 7400,
  /** The exit opens from the middle until it covers the screen. */
  OPEN: 1100,
  /** The Earth fades in at the exit, then lands under the dome. */
  GLOBE_IN: 300,
  LAND: 8600,
  /** End, once the dome globe has taken over from the travelling one (after LAND). */
  END: 9000,
  /** Longest wait for that hand-over (no WebGL on the page, for instance). */
  HANDOVER_MAX: 10500,
} as const;

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** 0 before `a`, 1 after `b`, smooth in between. */
export const smooth = (a: number, b: number, t: number) => {
  const x = clamp01((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
const over = ([a, b]: Span, t: number) => smooth(a, b, t);
export const easeInCubic = (x: number) => x * x * x;
export const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;

export type Circle = { x: number; y: number; r: number };

/** Interpolates two screen circles; the radius grows geometrically, as a camera move would. */
export function mixCircle(a: Circle, b: Circle, k: number): Circle {
  return {
    x: a.x + (b.x - a.x) * k,
    y: a.y + (b.y - a.y) * k,
    r: a.r * (b.r / a.r) ** k,
  };
}

export type Frame = {
  /** Spin multiplier of the Earth. */
  boost: number;
  /** The night drawn over the page (0 … 1). */
  backdrop: number;
  /** The tunnel's wireframe walls (0 … 1). */
  tunnel: number;
  /** Warp streaks rushing past (0 … 1). */
  streaks: number;
  /** Forward speed, in tunnel rings per second. */
  speed: number;
  /** 1 = warm 2026 gold, 0 = cool 2046 blue. */
  warm: number;
  /** Approach of each year gate (2030 … 2046): 0 far away … 1 passing us, -1 not there. */
  gates: [number, number, number, number];
  /** The light at the end of the tunnel growing (0 … 1). */
  end: number;
  /** How far the exit has opened onto the hall (0 … 1). */
  open: number;
  /** Gentle sway of the flight: vanishing point offset (half-heights) and roll (rad). */
  sway: { x: number; y: number; roll: number };
  globe: { circle: Circle; opacity: number } | null;
  /** Which year is showing (index in YEARS), the timeline's opacity and its fill. */
  year: number;
  timeline: number;
  progress: number;
};

/**
 * Everything at time `t`. `from` is where the homepage Earth was when we
 * left, `to` where the dome Earth is (or will be), `w`/`h` the viewport.
 */
export function frameAt(t: number, from: Circle, to: Circle, w: number, h: number): Frame {
  const middle: Circle = { x: w / 2, y: h / 2, r: Math.hypot(w, h) * 0.75 };
  const far: Circle = { x: w / 2, y: h / 2, r: 2 };

  let globe: Frame["globe"] = null;
  if (t < T.DIVE[1]) {
    const k = easeInCubic(over(T.DIVE, t));
    globe = { circle: mixCircle(from, middle, k), opacity: 1 - over(T.DIVE_FADE, t) };
  } else if (t >= T.ARRIVE) {
    // Out of the tunnel to the dome; after LAND it holds there until the dome globe takes over.
    const k = easeOutCubic(clamp01((t - T.ARRIVE) / (T.LAND - T.ARRIVE)));
    globe = { circle: mixCircle(far, to, k), opacity: smooth(T.ARRIVE, T.ARRIVE + T.GLOBE_IN, t) };
  }

  const spinUp = 1 + 24 * easeInCubic(clamp01(t / T.SPIN_UP));
  const boost = t < T.ARRIVE ? spinUp : 1 + (spinUp - 1) * (1 - smooth(T.ARRIVE, T.LAND, t));

  const gates = T.YEARS.slice(1).map((at) => {
    const g = (t - (at - T.GATE)) / T.GATE;
    return g >= 0 && g < 1 ? g : -1;
  }) as Frame["gates"];

  const s = t / 1000;
  const swayAmount = over(T.SWAY_IN, t) * (1 - over(T.SWAY_OUT, t));

  let year = 0;
  for (let i = 0; i < T.YEARS.length; i++) if (t >= T.YEARS[i]) year = i;

  return {
    boost,
    backdrop: over(T.BACKDROP, t),
    tunnel: over(T.TUNNEL_IN, t),
    streaks: over(T.STREAKS_IN, t) * (1 - smooth(T.ARRIVE, T.ARRIVE + 400, t)),
    // Accelerates to full speed through the first years, eases off before arrival.
    speed: 0.4 + 6 * easeInCubic(over(T.ACCELERATE, t)) * (1 - 0.75 * over(T.SLOW, t)),
    warm: 1 - smooth(T.YEARS[0], T.YEARS[4], t),
    gates,
    end: over(T.END_LIGHT, t),
    open: smooth(T.ARRIVE, T.ARRIVE + T.OPEN, t),
    sway: {
      x: 0.06 * Math.sin(s * 1.7) * swayAmount,
      y: 0.04 * Math.sin(s * 1.1 + 1) * swayAmount,
      roll: 0.035 * Math.sin(s * 0.8 + 0.5) * swayAmount,
    },
    globe,
    year,
    // Gone before the hall shows through, so "2046" never sits on its title.
    timeline: over(T.TIMELINE_IN, t) * (1 - smooth(T.ARRIVE - 200, T.ARRIVE + 100, t)),
    progress: clamp01((t - T.YEARS[0]) / (T.YEARS[4] - T.YEARS[0])),
  };
}
