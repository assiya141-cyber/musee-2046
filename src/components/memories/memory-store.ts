import { useSyncExternalStore } from "react";

/**
 * The memories of the future the visitor has restored (reference/DESIGN.md
 * §6): the ids of the futur pieces they opened, kept in localStorage so the
 * counter follows them on every page and every visit. Only the eighteen
 * futur pieces count: the archive pieces were never forgotten.
 *
 * One store for every React root (the page, the 3D scenes), and kept in
 * step across tabs through the `storage` event.
 */

export const MEMORY_TOTAL = 18;
const KEY = "musee2046:souvenirs";

let ids: readonly string[] = [];
let loaded = false;
/** How many memories were restored during this visit (for the counter's pulse). */
let restoredNow = 0;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(raw)) ids = [...new Set(raw.filter((x): x is string => typeof x === "string"))].slice(0, MEMORY_TOTAL);
  } catch {
    ids = [];
  }
}

function emit() {
  for (const listener of listeners) listener();
}

export function restoredIds() {
  load();
  return ids;
}

export function isRestored(id: string) {
  return restoredIds().includes(id);
}

/** Restores a memory. Returns true if it was new. */
export function restoreMemory(id: string) {
  load();
  if (ids.includes(id) || ids.length >= MEMORY_TOTAL) return false;
  ids = [...ids, id];
  restoredNow++;
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Private mode: the counter still works for this visit.
  }
  emit();
  return true;
}

/** Forgets every restored memory (the panel's "Start again"), on every page and tab. */
export function resetMemories() {
  load();
  ids = [];
  restoredNow = 0;
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the reset lasts for this visit.
  }
  emit();
}

export function subscribeMemories(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    loaded = false;
    load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const none: readonly string[] = [];

/** The restored ids (none on the server and at hydration, then the visitor's). */
export function useRestored() {
  return useSyncExternalStore(subscribeMemories, restoredIds, () => none);
}

/** Grows by one each time a memory is restored in this tab: the counter pulses on it. */
export function useRestoredNow() {
  return useSyncExternalStore(
    subscribeMemories,
    () => restoredNow,
    () => 0,
  );
}
