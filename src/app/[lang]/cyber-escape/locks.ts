/**
 * Shared by the page, the client game and the server actions: the three locks
 * of the mission and the shapes the server sends back. No secret lives here:
 * answers, solutions and the final flag stay in `_server/` (server-only).
 */

export const lockIds = ["web", "crypto", "forensics"] as const;

export type LockId = (typeof lockIds)[number];

export function isLockId(value: unknown): value is LockId {
  return typeof value === "string" && (lockIds as readonly string[]).includes(value);
}

/** Longest answer the server accepts (the longest real one is ~32 characters). */
export const ANSWER_MAX = 120;

/** The museum's own future pieces that come back when the vault opens (ids from src/content/pieces.ts). */
export const restoredMemoryIds = ["sceau-verite", "ia-sobres", "nuit-de-l-info-40"] as const;

export type CheckResult =
  | { status: "correct" }
  | { status: "wrong" }
  /** Too many tries: `retryAfter` is in seconds. */
  | { status: "slow-down"; retryAfter: number }
  | { status: "invalid" };

export type Solution = { answer: string; steps: string[] };

export type VaultResult = { ok: true; flag: string; message: string } | { ok: false };
