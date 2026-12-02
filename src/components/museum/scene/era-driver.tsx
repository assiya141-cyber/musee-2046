"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

import { getYear, subscribeYear } from "@/components/timeline/year-store";

import { newSkyState, skyFor, writeUniforms, type SkyState } from "../era-sky";

const LERP = 0.08;
const REDUCED_FADE = 400;

function copySky(from: SkyState, to: SkyState) {
  to.top.copy(from.top);
  to.horizon.copy(from.horizon);
  to.windows.copy(from.windows);
  to.density = from.density;
  to.blackout = from.blackout;
  to.stars = from.stars;
  to.aurora = from.aurora;
}

/** current += (target - current) * k, for every value of the sky. Returns how far it still is. */
function blendSky(current: SkyState, target: SkyState, k: number) {
  let gap = 0;
  const num = (a: number, b: number) => {
    gap = Math.max(gap, Math.abs(b - a));
    return a + (b - a) * k;
  };
  for (const key of ["top", "horizon", "windows"] as const) {
    const c = current[key];
    const t = target[key];
    gap = Math.max(gap, Math.abs(t.r - c.r), Math.abs(t.g - c.g), Math.abs(t.b - c.b));
    c.lerp(t, k);
  }
  current.density = num(current.density, target.density);
  current.blackout = num(current.blackout, target.blackout);
  current.stars = num(current.stars, target.stars);
  current.aurora = num(current.aurora, target.aurora);
  return gap;
}

/**
 * Moves the sky towards the timeline's year (reference/DESIGN.md §2.3, §8):
 * a lerp of .08 per frame, drawing frames only while it moves (the hall
 * draws on demand). With reduced motion: a .4s fade to the new sky instead.
 */
export function EraDriver({ override }: { override?: number | null } = {}) {
  const invalidate = useThree((s) => s.invalidate);
  // The finale holds the sky at full Aurore whatever the timeline says.
  const state = useRef<{ current: SkyState; target: SkyState; from: SkyState; fadeStart: number } | null>(null);
  if (state.current == null) {
    const year = override ?? getYear();
    const current = skyFor(year, newSkyState());
    writeUniforms(current);
    state.current = { current, target: skyFor(year, newSkyState()), from: skyFor(year, newSkyState()), fadeStart: -1 };
  }

  useEffect(() => {
    const retarget = () => {
      const s = state.current!;
      skyFor(override ?? getYear(), s.target);
      copySky(s.current, s.from);
      s.fadeStart = -1;
      invalidate();
    };
    retarget();
    return subscribeYear(retarget);
  }, [invalidate, override]);

  useFrame(() => {
    const s = state.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gap: number;
    if (reduced) {
      const now = performance.now();
      if (s.fadeStart < 0) s.fadeStart = now;
      const k = Math.min(1, (now - s.fadeStart) / REDUCED_FADE);
      copySky(s.from, s.current);
      gap = k >= 1 ? 0 : 1;
      blendSky(s.current, s.target, k);
    } else {
      gap = blendSky(s.current, s.target, LERP);
    }
    writeUniforms(s.current);
    if (gap > 0.0015) invalidate();
    else if (!reduced) {
      copySky(s.target, s.current);
      writeUniforms(s.current);
    }
  });
  return null;
}

