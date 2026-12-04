import { useSyncExternalStore } from "react";

import { ANSWER_MAX, isLockId, lockIds, type LockId } from "../locks";

/*
 * The player's progress, kept in this browser (localStorage) so a reload does
 * not lose the mission. It is only a convenience: the server never trusts it.
 * Opening the vault sends the saved answers back and the server checks them
 * all again.
 */

export type Progress = {
  startedAt: number | null;
  finishedAt: number | null;
  /** The answers the server accepted, by lock. */
  answers: Partial<Record<LockId, string>>;
  /** Hints shown, by lock (0 to 3). */
  hints: Record<LockId, number>;
  reward: { flag: string; message: string } | null;
};

const KEY = "musee2046:cyber-escape";

export const EMPTY_PROGRESS: Progress = {
  startedAt: null,
  finishedAt: null,
  answers: {},
  hints: { web: 0, crypto: 0, forensics: 0 },
  reward: null,
};

let state: Progress = EMPTY_PROGRESS;
let loaded = false;
const listeners = new Set<() => void>();

const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;

/** Whatever is in storage (old version, hand-edited…), keep only what has the right shape. */
function sanitise(raw: unknown): Progress {
  if (typeof raw !== "object" || raw === null) return EMPTY_PROGRESS;
  const r = raw as Record<string, unknown>;
  const answers: Partial<Record<LockId, string>> = {};
  const hints = { ...EMPTY_PROGRESS.hints };
  const rawAnswers = (typeof r.answers === "object" && r.answers) || {};
  const rawHints = (typeof r.hints === "object" && r.hints) || {};
  for (const [id, value] of Object.entries(rawAnswers)) {
    if (isLockId(id) && typeof value === "string" && value.length <= ANSWER_MAX) answers[id] = value;
  }
  for (const [id, value] of Object.entries(rawHints)) {
    if (isLockId(id) && Number.isInteger(value)) hints[id] = Math.min(3, Math.max(0, value as number));
  }
  const reward =
    typeof r.reward === "object" && r.reward !== null && typeof (r.reward as Record<string, unknown>).flag === "string"
      ? (r.reward as Progress["reward"])
      : null;
  return {
    startedAt: isTime(r.startedAt) ? r.startedAt : null,
    finishedAt: isTime(r.finishedAt) ? r.finishedAt : null,
    answers,
    hints,
    reward,
  };
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    state = sanitise(JSON.parse(localStorage.getItem(KEY) ?? "null"));
  } catch {
    state = EMPTY_PROGRESS;
  }
}

function emit() {
  for (const listener of listeners) listener();
}

function getProgress() {
  load();
  return state;
}

export function updateProgress(change: (current: Progress) => Progress) {
  load();
  state = change(state);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Private mode: the mission still works for this visit.
  }
  emit();
}

export function resetProgress() {
  updateProgress(() => EMPTY_PROGRESS);
}

function subscribe(listener: () => void) {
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

/** The progress (empty on the server and at hydration, then the player's). */
export function useProgress() {
  return useSyncExternalStore(subscribe, getProgress, () => EMPTY_PROGRESS);
}

export const solvedLocks = (p: Progress) => lockIds.filter((id) => Boolean(p.answers[id]));

export const hintsUsed = (p: Progress) => lockIds.reduce((sum, id) => sum + p.hints[id], 0);

/* ── Theme (AMAN's light/dark switch), remembered per browser ─────────── */

export type Theme = "dark" | "light";

const THEME_KEY = "musee2046:cyber-escape:theme";
let theme: Theme | null = null;
const themeListeners = new Set<() => void>();

function getTheme(): Theme {
  if (theme === null) {
    try {
      theme = localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark";
    } catch {
      theme = "dark";
    }
  }
  return theme;
}

export function setTheme(next: Theme) {
  theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Not remembered, but applied.
  }
  for (const listener of themeListeners) listener();
}

function subscribeTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

/** Dark by default: it follows the museum at night, and AMAN's own dark theme. */
export function useTheme(): Theme {
  return useSyncExternalStore(subscribeTheme, getTheme, () => "dark");
}

/* ── Small shared hooks ───────────────────────────────────────────────── */

const reducedQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(listener: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** True when the visitor asked for less motion (and on the server, to be safe). */
export function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => window.matchMedia(reducedQuery).matches, () => true);
}

function subscribeClock(listener: () => void) {
  const timer = window.setInterval(listener, 1000);
  return () => window.clearInterval(timer);
}

/** The current time in whole seconds, ticking once a second (0 on the server). */
export function useNowSeconds() {
  return useSyncExternalStore(subscribeClock, () => Math.floor(Date.now() / 1000), () => 0);
}

/** 754 → "12:34"; 3754 → "1:02:34". */
export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${sec}` : `${String(m).padStart(2, "0")}:${sec}`;
}
