import { connection } from "next/server";

import { isLocale } from "@/i18n/config";
import { hallIds, type HallId } from "@/i18n/types";

import { salleText } from "@/app/[lang]/salle/i18n";

import { ANSWER_SCHEMA, mentionsFuture, novaContext, wrapQuestion } from "./context";

/**
 * NOVA's local AI (Ollama, on the machine that runs the site).
 *
 * - GET: is it there? `{ available }` (the model must be installed). Asked by
 *   NOVA when she arrives: without it, she offers no questions and stays the
 *   scripted guide she is.
 * - POST `{ locale, hall, question }`: her answer, from the museum's texts only
 *   (context.ts): `{ answer, future? }`, where `future` is the team's "memory of
 *   the future" tag when the answer is about one; `{ found: false }` when the
 *   question is not about the museum (NOVA then says so in a fixed sentence);
 *   or `{ error }` with a status.
 *
 * Settings (in .env.local, never committed): OLLAMA_URL (default
 * http://127.0.0.1:11434) and OLLAMA_MODEL (default qwen2.5:1.5b). Nothing is
 * stored, and nothing goes anywhere but to that local Ollama.
 */

const OLLAMA_URL = (process.env.OLLAMA_URL ?? "http://127.0.0.1:11434").replace(/\/+$/, "");
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen2.5:1.5b";
const MAX_QUESTION = 300;
const ANSWER_TIMEOUT_MS = 60_000;

const isHallId = (value: unknown): value is HallId => typeof value === "string" && (hallIds as readonly string[]).includes(value);

/** Whether Ollama answers and has the model (a name without a tag means ":latest"). */
async function modelInstalled() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(1500), cache: "no-store" });
    if (!res.ok) return false;
    const { models } = (await res.json()) as { models?: { name: string }[] };
    const wanted = OLLAMA_MODEL.includes(":") ? OLLAMA_MODEL : `${OLLAMA_MODEL}:latest`;
    return (models ?? []).some((m) => m.name === wanted);
  } catch {
    return false;
  }
}

export async function GET() {
  // Asked at each visit, never prerendered: Ollama may be started or stopped at any time.
  await connection();
  return Response.json({ available: await modelInstalled() }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }
  const { locale, hall, question } = (body ?? {}) as { locale?: unknown; hall?: unknown; question?: unknown };
  const text = typeof question === "string" ? question.trim() : "";
  if (typeof locale !== "string" || !isLocale(locale) || !text || text.length > MAX_QUESTION || (hall !== null && !isHallId(hall))) {
    return Response.json({ error: "bad-request" }, { status: 400 });
  }

  const { system, shots } = novaContext(locale, hall);
  try {
    const res = await fetch(`${OLLAMA_URL}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(ANSWER_TIMEOUT_MS),
      body: JSON.stringify({
        model: OLLAMA_MODEL,
        stream: false,
        keep_alive: "10m",
        format: ANSWER_SCHEMA,
        options: { temperature: 0.1, num_ctx: 8192, num_predict: 260, repeat_penalty: 1.15 },
        messages: [{ role: "system", content: system }, ...shots, { role: "user", content: wrapQuestion(locale, text) }],
      }),
    });
    if (!res.ok) return Response.json({ error: "unavailable" }, { status: 503 });
    const data = (await res.json()) as { message?: { content?: string } };
    let reply: { about_museum?: unknown; answer?: unknown };
    try {
      reply = JSON.parse(data.message?.content ?? "");
    } catch {
      return Response.json({ error: "unavailable" }, { status: 503 });
    }
    const answer = typeof reply.answer === "string" ? reply.answer.trim() : "";
    const headers = { "Cache-Control": "no-store" };
    // Not about the museum (or an attempt to change her rules): her fixed sentence, never the model's words.
    if (reply.about_museum !== true || !answer) return Response.json({ found: false }, { headers });
    const future = mentionsFuture(locale, text, answer) ? salleText(locale).tags.futur : undefined;
    return Response.json({ answer, future }, { headers });
  } catch {
    return Response.json({ error: "unavailable" }, { status: 503 });
  }
}
