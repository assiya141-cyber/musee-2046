import "server-only";

/**
 * A small sliding-window limiter for the answer checks, so a script cannot
 * try thousands of codes. It lives in this server instance's memory: on a
 * platform that runs several instances each one counts on its own, which is
 * enough for a game (a real product would keep the counters in Redis or similar).
 */

const WINDOW_MS = 60_000;
const MAX_TRIES = 12;
const MAX_KEYS = 5_000;

const tries = new Map<string, number[]>();

export function takeAttempt(key: string): { ok: true } | { ok: false; retryAfter: number } {
  const now = Date.now();
  const recent = (tries.get(key) ?? []).filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_TRIES) {
    tries.set(key, recent);
    return { ok: false, retryAfter: Math.max(1, Math.ceil((WINDOW_MS - (now - recent[0])) / 1000)) };
  }

  recent.push(now);
  // Forget everyone (oldest first) rather than grow without limit.
  if (!tries.has(key) && tries.size >= MAX_KEYS) tries.delete(tries.keys().next().value!);
  tries.set(key, recent);
  return { ok: true };
}
