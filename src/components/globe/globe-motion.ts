/**
 * Shared state of the wireframe Earth, read by every instance of it: the
 * globe on the homepage, the one under the dome of the 2046 hall, and the
 * one that travels between them during the journey.
 *
 * Kept outside React on purpose: it changes every frame, and the instances
 * live in different canvases (and, during the journey, on both sides of a
 * route change).
 *
 * - `angle`: how far the Earth has turned. Every instance draws this same
 *   angle, so the hand-over from one canvas to another is seamless.
 * - `boost`: spin multiplier, raised by the journey (the Earth speeds up).
 * - `hidden`: instances to leave undrawn while the travelling globe stands
 *   in for them.
 * - `screens`: where each instance is on screen (client px), so the
 *   travelling globe can take its exact place.
 */

export type GlobeId = "home" | "dome";

export type ScreenCircle = {
  /** Centre and radius in client pixels. */
  x: number;
  y: number;
  r: number;
  /** performance.now() of the measurement; stale values are ignored. */
  at: number;
};

export const globeMotion = {
  angle: 0,
  last: 0,
  boost: 1,
  hidden: { home: false, dome: false } as Record<GlobeId, boolean>,
  screens: {} as Partial<Record<GlobeId, ScreenCircle>>,
};

/**
 * Advances the shared rotation to `now` and returns it. Several canvases
 * call this in the same frame: only the first one moves the angle, the
 * others see a near-zero step. Steps are capped so a frame after a long
 * pause (hidden tab) never jumps.
 */
export function advanceGlobe(now: number, spin: number) {
  const step = Math.min(Math.max(now - globeMotion.last, 0), 100) / 1000;
  globeMotion.last = now;
  globeMotion.angle += step * spin * globeMotion.boost;
  return globeMotion.angle;
}

/* ── Framing ──────────────────────────────────────────────────────────── */

export const RADIUS = 2.2;
/** Centre height: the globe takes the visual centre the sculpture and its plinth had. */
export const CENTER_Y = 2.15;
export const FOV = 30;
/** The former sculpture (y = 0 to 4.8) is fitted inside the canvas whatever its shape. */
const PIECE_HEIGHT = 4.8;
const PIECE_WIDTH = 5.6;

/** Camera of a globe canvas of this aspect ratio: it looks at (0, target, 0) from (0, y, distance). */
export function framing(aspect: number) {
  const tan = Math.tan((FOV / 2) * (Math.PI / 180));
  const visible = Math.max(PIECE_HEIGHT / 0.8, PIECE_WIDTH / aspect);
  const target = visible * 0.37;
  return { distance: visible / (2 * tan), y: target - 0.8, target };
}

/**
 * Where the Earth of a globe canvas filling `box` appears on screen, in
 * client px. The same result as measuring the drawn globe, computed before
 * its canvas exists (the journey aims at the dome globe this way).
 */
export function circleIn(box: { left: number; top: number; width: number; height: number }): Omit<ScreenCircle, "at"> {
  const { distance, y, target } = framing(box.width / Math.max(box.height, 1));
  const tanHalf = Math.tan((FOV / 2) * (Math.PI / 180));
  // Angle of the globe centre from the camera axis, in the vertical plane.
  const alpha = Math.atan((CENTER_Y - y) / distance) - Math.atan((target - y) / distance);
  const ndcY = Math.tan(alpha) / tanHalf;
  const toCentre = Math.hypot(CENTER_Y - y, distance);
  return {
    x: box.left + box.width / 2,
    y: box.top + ((1 - ndcY) / 2) * box.height,
    r: (Math.tan(Math.asin(Math.min(RADIUS / toCentre, 1))) / tanHalf) * (box.height / 2),
  };
}

/** A measurement younger than half a second, if any. */
export function freshScreen(id: GlobeId): ScreenCircle | undefined {
  const s = globeMotion.screens[id];
  return s && performance.now() - s.at < 500 ? s : undefined;
}

/** Back to rest: after the journey ends, is skipped, or is abandoned. */
export function resetGlobeMotion() {
  globeMotion.boost = 1;
  globeMotion.hidden.home = false;
  globeMotion.hidden.dome = false;
}
