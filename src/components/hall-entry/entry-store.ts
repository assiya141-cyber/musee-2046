import { useSyncExternalStore } from "react";

import type { HallId } from "@/i18n/types";

/**
 * Entering a hall from the rotunda, as one unbroken moment (the veil,
 * entry-veil.tsx, lives in the [lang] layout, so it stays on screen while
 * the route changes underneath it):
 *
 * 1. walk: the camera walks up to the hall's display, NOVA says a line about
 *    the hall; in the walk's last moment the view fades to the gallery's
 *    black, and the hall's page is opened under it.
 * 2. hold: black, while the corridor draws its first frame (as short as it
 *    can be: the rotunda loads the corridor's code ahead).
 * 3. reveal: the black lifts and the visitor steps in through the door
 *    (hall-corridor.tsx).
 * 4. after: NOVA's line stays a moment over the corridor, then fades.
 *
 * A plain module store: the rotunda, the veil and the corridor live in
 * different React trees (and the 3D scenes in their own roots).
 */

export type EntryPhase = "walk" | "hold" | "reveal" | "after";
export type Entry = { id: number; hall: HallId; href: string; rank: number; phase: EntryPhase };

let entry: Entry | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

export function getEntry() {
  return entry;
}

export function subscribeEntry(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useEntry() {
  return useSyncExternalStore(subscribeEntry, getEntry, () => null);
}

/** The rotunda starts walking to a hall's display. */
export function beginEntry(hall: HallId, href: string, rank: number) {
  entry = { id: performance.now(), hall, href, rank, phase: "walk" };
  emit();
}

export function setEntryPhase(phase: EntryPhase) {
  if (!entry || entry.phase === phase) return;
  entry = { ...entry, phase };
  emit();
}

export function endEntry() {
  if (!entry) return;
  entry = null;
  emit();
}

/** Whether the visitor is coming into this hall through the veil (read only: the veil ends it). */
export function isEnteringHall(hall: HallId) {
  return entry?.hall === hall;
}

/** The corridor tells the veil it has drawn its first frame. */
export const CORRIDOR_READY = "museum:corridor-ready";
