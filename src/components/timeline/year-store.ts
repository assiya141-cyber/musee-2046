import { useSyncExternalStore } from "react";

import { FIRST_YEAR, LAST_YEAR } from "@/content/pieces";

/**
 * The year chosen on the timeline: one store for the whole visit, read by
 * the timeline, the page and every 3D scene (which lives in its own React
 * root, so a React context could not reach it).
 */

/** The visitor arrives in the 2046 hall: the timeline starts at the far end. */
export const START_YEAR = LAST_YEAR;

let year = START_YEAR;
const listeners = new Set<() => void>();

export function getYear() {
  return year;
}

export function setYear(next: number) {
  const value = Math.min(LAST_YEAR, Math.max(FIRST_YEAR, Math.round(next)));
  if (value === year) return;
  year = value;
  for (const listener of listeners) listener();
}

export function subscribeYear(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const serverYear = () => START_YEAR;

export function useYear() {
  return useSyncExternalStore(subscribeYear, getYear, serverYear);
}
