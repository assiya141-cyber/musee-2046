"use client";

import { useEffect } from "react";

import { START_YEAR, setYear } from "@/components/timeline/year-store";

/** The slow sky's two ends: dusk (Crépuscule, 2031) and the aurora of 2046. */
const DUSK = 2031;
const DAWN = START_YEAR;
/** One way, dusk to aurora (or back), in milliseconds. */
const LEG_MS = 60_000;

/**
 * On /collections there is no year slider: the sky through the dome drifts
 * by itself, very slowly, from the dusk of the crises to the aurora of 2046
 * and back (the 3D scene's EraDriver blends every step). With reduced motion
 * it stays still on 2046. Leaving the page puts the year back to 2046.
 */
export function SkyDrift() {
  useEffect(() => {
    setYear(DAWN);
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;
    let start = 0;

    const tick = () => {
      // 0 → 1 → 0 over two legs, eased at both ends; it starts on 2046.
      const t = ((performance.now() - start) % (2 * LEG_MS)) / LEG_MS;
      const k = 0.5 - 0.5 * Math.cos(Math.PI * t);
      setYear(DAWN + (DUSK - DAWN) * k);
    };
    const run = () => {
      window.clearInterval(timer);
      timer = undefined;
      if (motion.matches) {
        setYear(DAWN);
        return;
      }
      start = performance.now();
      timer = window.setInterval(tick, 1000);
    };

    run();
    motion.addEventListener("change", run);
    return () => {
      window.clearInterval(timer);
      motion.removeEventListener("change", run);
      setYear(START_YEAR);
    };
  }, []);

  return null;
}
