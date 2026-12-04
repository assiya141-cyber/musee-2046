import * as THREE from "three";

import { PRESENT_YEAR } from "@/content/pieces";

/**
 * The sky seen through the dome, year by year (reference/DESIGN.md §2.3).
 * The gold of the hall never changes; only the sky and the city's windows
 * tell the time. Each era has a look, held at the middle of its years; in
 * between, every value is blended linearly with the year, so dragging the
 * timeline never makes a colour jump.
 *
 * The uniforms below are shared, by reference, by the sky's and the city's
 * shaders: the scene's driver (EraDriver) only writes them.
 */

type Look = {
  top: string;
  horizon: string;
  /** City windows: colour, share lit (0–1), and whole blocks dark (blackouts, 0–1). */
  windows: string;
  density: number;
  blackout: number;
};

/** Each era's look, at the middle of its years. */
const ANCHORS: [number, Look][] = [
  // Aube 2006–2015: beginnings, a few warm windows.
  [2010.5, { top: "#0d0a14", horizon: "#5a3340", windows: "#ffbe7a", density: 0.22, blackout: 0 }],
  // Jour 2016–2026: acceleration, white light everywhere.
  [2021, { top: "#0a1424", horizon: "#24476a", windows: "#f2f5ff", density: 0.45, blackout: 0 }],
  // Crépuscule 2027–2036: crises, red light cut by blackouts.
  [2031.5, { top: "#0b0609", horizon: "#5e2418", windows: "#ff5a40", density: 0.3, blackout: 1 }],
  // Aurore 2037–2046: humanity pulls through, a soft green.
  [2041.5, { top: "#020407", horizon: "#0f4a41", windows: "#9af2cc", density: 0.35, blackout: 0 }],
];

export type SkyState = {
  top: THREE.Color;
  horizon: THREE.Color;
  windows: THREE.Color;
  density: number;
  blackout: number;
  stars: number;
  aurora: number;
};

const colors = new Map<string, THREE.Color>();
const color = (hex: string) => {
  let c = colors.get(hex);
  if (!c) colors.set(hex, (c = new THREE.Color(hex)));
  return c;
};

const ramp = (from: number, to: number, x: number) => Math.min(1, Math.max(0, (x - from) / (to - from)));

/** The sky of a year (it may be fractional). Writes into `out`. */
export function skyFor(year: number, out: SkyState): SkyState {
  let i = 0;
  while (i < ANCHORS.length - 2 && year > ANCHORS[i + 1][0]) i++;
  const [y0, a] = ANCHORS[i];
  const [y1, b] = ANCHORS[i + 1];
  const k = ramp(y0, y1, year);
  out.top.copy(color(a.top)).lerp(color(b.top), k);
  out.horizon.copy(color(a.horizon)).lerp(color(b.horizon), k);
  out.windows.copy(color(a.windows)).lerp(color(b.windows), k);
  out.density = a.density + (b.density - a.density) * k;
  out.blackout = a.blackout + (b.blackout - a.blackout) * k;
  // Stars from Crépuscule on, aurora ribbons in Aurore.
  out.stars = ramp(PRESENT_YEAR, PRESENT_YEAR + 2, year);
  out.aurora = ramp(2036, 2038.5, year);
  return out;
}

export function newSkyState(): SkyState {
  return { top: new THREE.Color(), horizon: new THREE.Color(), windows: new THREE.Color(), density: 1, blackout: 0, stars: 1, aurora: 1 };
}

/** Shared by the sky's and the city's shaders. */
export const eraUniforms = {
  uSkyTop: { value: new THREE.Color() },
  uSkyHorizon: { value: new THREE.Color() },
  uStars: { value: 1 },
  uAurora: { value: 1 },
  uWindows: { value: new THREE.Color() },
  uDensity: { value: 1 },
  uBlackout: { value: 0 },
};

export function writeUniforms(s: SkyState) {
  eraUniforms.uSkyTop.value.copy(s.top);
  eraUniforms.uSkyHorizon.value.copy(s.horizon);
  eraUniforms.uWindows.value.copy(s.windows);
  eraUniforms.uStars.value = s.stars;
  eraUniforms.uAurora.value = s.aurora;
  eraUniforms.uDensity.value = s.density;
  eraUniforms.uBlackout.value = s.blackout;
}
