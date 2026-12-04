"use server";

import { headers } from "next/headers";

import { isLocale } from "@/i18n/config";

import { ANSWER_MAX, isLockId, lockIds, type CheckResult, type Solution, type VaultResult } from "./locks";
import { takeAttempt } from "./_server/rate-limit";
import { solutionFor, vaultReward, verifyAnswer } from "./_server/secrets";

/*
 * Server Actions are public POST endpoints: anyone can call them without the
 * page. So every argument is treated as untrusted (`unknown`), checked here,
 * and the answers only ever travel from the player to the server, never back.
 */

/** Who is trying (for the rate limit): the first address of the proxy chain, if any. */
async function clientKey(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

function isAnswer(value: unknown): value is string {
  return typeof value === "string" && value.trim() !== "" && value.length <= ANSWER_MAX;
}

export async function checkAnswer(lock: unknown, answer: unknown): Promise<CheckResult> {
  if (!isLockId(lock) || !isAnswer(answer)) return { status: "invalid" };

  const gate = takeAttempt(`${await clientKey()}:${lock}`);
  if (!gate.ok) return { status: "slow-down", retryAfter: gate.retryAfter };

  return verifyAnswer(lock, answer) ? { status: "correct" } : { status: "wrong" };
}

/** The worked solution of one lock (the game offers it after the three hints). */
export async function revealSolution(lock: unknown, locale: unknown): Promise<Solution | null> {
  if (!isLockId(lock) || typeof locale !== "string" || !isLocale(locale)) return null;
  return solutionFor(lock, locale);
}

/**
 * Opens the vault. The browser's word that the three locks are open is not
 * enough: it sends the three answers again and the server checks them all.
 */
export async function openVault(answers: unknown, locale: unknown): Promise<VaultResult> {
  if (typeof answers !== "object" || answers === null || typeof locale !== "string" || !isLocale(locale)) {
    return { ok: false };
  }

  const gate = takeAttempt(`${await clientKey()}:vault`);
  if (!gate.ok) return { ok: false };

  const given = answers as Record<string, unknown>;
  const allOpen = lockIds.every((id) => {
    const value = given[id];
    return isAnswer(value) && verifyAnswer(id, value);
  });
  return allOpen ? { ok: true, ...vaultReward(locale) } : { ok: false };
}
