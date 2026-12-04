"use client";

import Image from "next/image";
import { useId, useState, useTransition, type FormEvent } from "react";

import { restoreMemory } from "@/components/memories/memory-store";
import type { Locale } from "@/i18n/config";

import { checkAnswer, openVault, revealSolution } from "../actions";
import type { EscapeTexts } from "../i18n/types";
import { ANSWER_MAX, lockIds, restoredMemoryIds, type LockId, type Solution } from "../locks";
import { CipherTools } from "./cipher-tools";
import { ArrowIcon, CheckIcon, LockIcon, LockKindIcon, MoonIcon, SunIcon } from "./icons";
import { LogViewer } from "./log-viewer";
import { MiniBrowser } from "./mini-browser";
import {
  formatDuration,
  hintsUsed,
  resetProgress,
  setTheme,
  solvedLocks,
  updateProgress,
  useNowSeconds,
  useProgress,
  useReducedMotion,
  useTheme,
  type Progress,
} from "./progress";
import { VaultVisual } from "./vault-visual";

type Props = {
  locale: Locale;
  t: EscapeTexts;
  /** Lock 2's clue, already scrambled by the server. */
  intercepted: { message: string; alphabet: string };
  /** The museum pieces that come back when the vault opens. */
  memories: { id: string; title: string }[];
  links: { collections: string; aiHall: string };
};

const two = (n: number) => String(n).padStart(2, "0");

/** AMAN's own products, as the défi page lists them (public names only). */
const AMAN_PRODUCTS = ["Fakterli", "7oudouri", "Mauri Service", "AMAN Lab"] as const;

/** Seconds between two times (ms), or null before the start. */
function duration(startedAt: number | null, end: number) {
  return startedAt ? Math.max(0, Math.floor(end / 1000) - Math.floor(startedAt / 1000)) : null;
}

/** The running time. Its own component: only this text re-renders every second, not the game. */
function Elapsed({ progress }: { progress: Progress }) {
  const now = useNowSeconds();
  const seconds = duration(progress.startedAt, progress.finishedAt ?? now * 1000);
  return <>{seconds === null ? "--:--" : formatDuration(seconds)}</>;
}

/**
 * The Cyber Escape Challenge: a mission in three locks inside the museum.
 * Styled with AMAN Technologies' design language (aman.css), scoped to
 * this section only.
 */
export function EscapeGame({ locale, t, intercepted, memories, links }: Props) {
  const progress = useProgress();
  const theme = useTheme();
  const still = useReducedMotion();
  const [current, setCurrent] = useState<LockId>("web");
  /** Bumped by "play again", so every lock panel starts fresh. */
  const [run, setRun] = useState(0);

  const solved = lockIds.map((id) => Boolean(progress.answers[id]));
  const opened = progress.reward !== null;

  /** From a ring of the 3D door, or a lock of the status list: straight to that lock. */
  function pick(index: number) {
    setCurrent(lockIds[index]);
    start();
  }

  function start() {
    if (!progress.startedAt) updateProgress((p) => ({ ...p, startedAt: Date.now() }));
    const heading = document.getElementById("ce-mission-title");
    heading?.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    heading?.focus({ preventScroll: true });
  }

  return (
    <div className="ce-root" data-theme={theme}>
      <div className="ce-columns" aria-hidden>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>

      {/* ── Hero ─────────────────────────────────────────────── */}
      <section className="ce-hero ce-wrap" aria-labelledby="ce-title">
        <div className="ce-hero-bar">
          <p className="ce-eyebrow ce-eyebrow-rule">{t.hero.eyebrow}</p>
          <button
            type="button"
            className="ce-icon-btn"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? t.theme.toLight : t.theme.toDark}
          >
            {theme === "dark" ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
          </button>
        </div>

        <div className="ce-hero-grid">
          <div className="relative">
            <svg className="ce-orbit-ring" viewBox="0 0 200 200" aria-hidden focusable="false">
              <circle cx="100" cy="100" r="96" />
            </svg>
            <h1 id="ce-title" className="ce-display">
              {t.hero.titleStart}
              <span className="ce-accent-word">{t.hero.titleAccent}</span>
              {t.hero.titleEnd}
            </h1>
            <p className="ce-lead mt-6">{t.hero.lead}</p>
            <p className="ce-quote mt-4">{t.hero.quote}</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button type="button" className="ce-btn ce-btn-primary" onClick={start}>
                {progress.startedAt ? t.hero.resume : t.hero.start}
                <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
              </button>
              <a href="#ce-howto" className="ce-btn ce-btn-ghost">
                {t.hero.howTo}
              </a>
            </div>
          </div>

          <div className="grid gap-6">
            <VaultVisual solved={solved} open={opened} still={still} theme={theme} onPick={pick} />
            {/* The text version of the 3D door (it is aria-hidden). */}
            <div className="ce-status" role="group" aria-labelledby="ce-status-label">
              <p id="ce-status-label" className="ce-eyebrow">
                {t.status.label}
              </p>
              <ul className="ce-status-list">
                {lockIds.map((id, i) => (
                  <li key={id} data-open={solved[i] || undefined}>
                    <button type="button" className="ce-status-pick" onClick={() => pick(i)}>
                      <LockIcon open={solved[i]} className="size-4" />
                      <span>{t.status.lock.replace("{n}", two(i + 1))}</span>
                      <span className="ce-faint">· {t.locks[id].category}</span>
                      <span className="ce-status-state">{solved[i] ? t.status.open : t.status.locked}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <p className="ce-mono ce-faint">
                {t.status.time}{" "}
                <span className="ce-ink">
                  <Elapsed progress={progress} />
                </span>
                <span aria-hidden> · </span>
                {t.status.hints} <span className="ce-ink">{hintsUsed(progress)}</span>
              </p>
              <p className="ce-faint ce-status-hint">{t.status.pick}</p>
            </div>
          </div>
        </div>
      </section>

      {/* ── How to play ──────────────────────────────────────── */}
      <section id="ce-howto" className="ce-section" aria-labelledby="ce-howto-title">
        <div className="ce-wrap">
          <h2 id="ce-howto-title" className="ce-h2">
            {t.howTo.title}
          </h2>
          <ol className="ce-steps mt-8">
            {t.howTo.steps.map((step, i) => (
              <li key={i}>
                <span className="ce-mono ce-accent">{two(i + 1)}</span>
                <p>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── The mission ──────────────────────────────────────── */}
      <section id="mission" className="ce-section" aria-labelledby="ce-mission-title">
        <div className="ce-wrap">
          <p className="ce-eyebrow ce-eyebrow-rule">{t.mission.eyebrow}</p>
          <h2 id="ce-mission-title" tabIndex={-1} className="ce-h2 mt-4">
            {t.mission.title}
          </h2>
          <p className="ce-lead mt-4">{t.mission.intro}</p>

          <div className="ce-tabs mt-8" role="group" aria-label={t.mission.tabsLabel}>
            {lockIds.map((id, i) => (
              <button key={id} type="button" className="ce-tab" aria-pressed={current === id} onClick={() => setCurrent(id)}>
                <span className="ce-mono ce-faint">{two(i + 1)} / 03</span>
                <span className="ce-tab-title">{t.locks[id].title}</span>
                <span className="ce-tab-state" data-open={solved[i] || undefined}>
                  <span className="ce-dot" aria-hidden />
                  {t.locks[id].category} · {solved[i] ? t.status.open : t.status.locked}
                </span>
              </button>
            ))}
          </div>

          <LockPanel
            key={`${current}-${run}`}
            lock={current}
            index={lockIds.indexOf(current)}
            locale={locale}
            t={t}
            progress={progress}
            intercepted={intercepted}
            links={links}
            still={still}
            onNext={() => {
              const next = lockIds.find((id, i) => i > lockIds.indexOf(current) && !progress.answers[id]) ?? lockIds.find((id) => !progress.answers[id]);
              if (next) setCurrent(next);
              else document.getElementById("vault")?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
            }}
          />
        </div>
      </section>

      {/* ── The vault ────────────────────────────────────────── */}
      <VaultSection
        locale={locale}
        t={t}
        progress={progress}
        memories={memories}
        links={links}
        onReplay={() => {
          resetProgress();
          setRun((r) => r + 1);
          setCurrent("web");
          document.getElementById("ce-title")?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
        }}
      />

      {/* ── With AMAN Technologies ───────────────────────────── */}
      <section className="ce-section" aria-labelledby="ce-aman-title">
        <div className="ce-wrap">
          <div className="ce-card">
            <p className="ce-eyebrow ce-eyebrow-rule">{t.aman.eyebrow}</p>
            <h2 id="ce-aman-title" className="ce-h2 mt-4">
              {t.aman.title}
            </h2>
            <p className="ce-lead mt-4">{t.aman.body}</p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {AMAN_PRODUCTS.map((name) => (
                <li key={name}>
                  <span className="ce-chip ce-chip-ok" dir="ltr">
                    {name}
                  </span>
                </li>
              ))}
            </ul>
            <a href="https://aman.mr" target="_blank" rel="noopener noreferrer" className="ce-btn ce-btn-ghost ce-btn-sm mt-6">
              {t.aman.link}
              <ArrowIcon className="size-[1em] -rotate-45" />
            </a>
          </div>
        </div>
      </section>

      <footer className="ce-footer">
        <div className="ce-wrap grid gap-2">
          <p>{t.footer.fiction}</p>
          <p className="ce-faint">{t.footer.credit}</p>
        </div>
      </footer>
    </div>
  );
}

/* ── One lock ───────────────────────────────────────────────────────── */

type PanelProps = {
  lock: LockId;
  index: number;
  locale: Locale;
  t: EscapeTexts;
  progress: Progress;
  intercepted: Props["intercepted"];
  links: Props["links"];
  still: boolean;
  onNext: () => void;
};

function LockPanel({ lock, index, locale, t, progress, intercepted, links, still, onNext }: PanelProps) {
  const lt = t.locks[lock];
  const solvedAnswer = progress.answers[lock];
  const titleId = `ce-lock-${lock}`;

  return (
    <article className="ce-card ce-lock mt-6" aria-labelledby={titleId}>
      {/* Generated with Gemini (scripts/images/generate-escape-images.mjs), signed by the team */}
      <figure className="ce-art ce-art-lock">
        <Image
          src={`/images/cyber-escape/lock-${lock}.webp`}
          alt={lt.art}
          width={1376}
          height={768}
          sizes="(min-width: 1280px) 1150px, 100vw"
          className="ce-lock-art"
        />
        <figcaption className="ce-art-credit">{t.imageCredit}</figcaption>
      </figure>
      <header className="ce-lock-head">
        <span className="ce-icon-tile">
          <LockKindIcon kind={lock} className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="ce-eyebrow">
            {t.status.lock.replace("{n}", two(index + 1))} · {lt.category}
          </p>
          <h3 id={titleId} className="ce-h3 mt-1">
            {lt.title}
          </h3>
        </div>
        {solvedAnswer && (
          <span className="ce-chip ce-chip-ok">
            <CheckIcon className="size-3.5" />
            {t.form.solved}
          </span>
        )}
      </header>

      <div className="mt-5 grid max-w-[46rem] gap-3">
        {lt.brief.map((p, i) => (
          <p key={i} className="ce-body">
            {p}
          </p>
        ))}
      </div>
      <p className="ce-goal mt-5">
        <span className="ce-eyebrow ce-accent">{t.mission.goal}</span>
        <span>{lt.goal}</span>
      </p>

      <div className="ce-tool mt-6">
        <p className="ce-eyebrow mb-3">{t.mission.tool}</p>
        {lock === "web" && <MiniBrowser locale={locale} t={t.tools.browser} />}
        {lock === "crypto" && <CipherTools t={t.tools} message={intercepted.message} alphabet={intercepted.alphabet} still={still} />}
        {lock === "forensics" && <LogViewer t={t.tools.logs} still={still} />}
      </div>

      <AnswerForm lock={lock} lt={lt} t={t} solvedAnswer={solvedAnswer} />

      <Hints lock={lock} lt={lt} t={t} used={progress.hints[lock]} locale={locale} aiHall={links.aiHall} />

      {solvedAnswer && (
        <section className="ce-debrief mt-8" aria-labelledby={`${titleId}-debrief`}>
          <h4 id={`${titleId}-debrief`} className="ce-eyebrow ce-accent">
            {t.debriefTitle}
          </h4>
          <ul className="ce-dots mt-4">
            {lt.debrief.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </section>
      )}

      <footer className="ce-lock-foot">
        <span className="ce-eyebrow ce-accent">{lt.category}</span>
        <span className="flex items-center gap-4">
          <span className="ce-mono ce-faint">{two(index + 1)} / 03</span>
          {solvedAnswer && (
            <button type="button" className="ce-btn ce-btn-ghost ce-btn-sm" onClick={onNext}>
              {t.mission.next}
              <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
            </button>
          )}
        </span>
      </footer>
    </article>
  );
}

/* ── The answer box: checked by the server ─────────────────────────── */

function AnswerForm({ lock, lt, t, solvedAnswer }: { lock: LockId; lt: EscapeTexts["locks"][LockId]; t: EscapeTexts; solvedAnswer?: string }) {
  const inputId = useId();
  const feedbackId = useId();
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(e: FormEvent) {
    e.preventDefault();
    const answer = value.trim();
    if (!answer) {
      setFeedback({ kind: "error", text: t.form.empty });
      return;
    }
    startTransition(async () => {
      try {
        const result = await checkAnswer(lock, answer);
        if (result.status === "correct") {
          updateProgress((p) => ({ ...p, startedAt: p.startedAt ?? Date.now(), answers: { ...p.answers, [lock]: answer } }));
          setFeedback({ kind: "ok", text: t.form.correct });
        } else if (result.status === "slow-down") {
          setFeedback({ kind: "error", text: t.form.slowDown.replace("{s}", String(result.retryAfter)) });
        } else {
          setFeedback({ kind: "error", text: result.status === "wrong" ? t.form.wrong : t.form.invalid });
        }
      } catch {
        setFeedback({ kind: "error", text: t.form.network });
      }
    });
  }

  return (
    <form onSubmit={submit} className="ce-answer mt-8" noValidate>
      <label htmlFor={inputId} className="ce-label">
        {lt.answerLabel}
      </label>
      <div className="ce-answer-row">
        <input
          id={inputId}
          className="ce-input ce-mono"
          dir="ltr"
          value={solvedAnswer ?? value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={lt.answerPlaceholder}
          maxLength={ANSWER_MAX}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          readOnly={Boolean(solvedAnswer)}
          aria-describedby={feedbackId}
          aria-invalid={feedback?.kind === "error" || undefined}
        />
        <button type="submit" className="ce-btn ce-btn-primary" disabled={pending || Boolean(solvedAnswer)}>
          {solvedAnswer ? t.form.solved : pending ? t.form.checking : t.form.submit}
        </button>
      </div>
      <p id={feedbackId} className="ce-feedback" data-kind={feedback?.kind} role="status">
        {feedback?.text}
      </p>
    </form>
  );
}

/* ── Hints, then the solution (fetched from the server) ─────────────── */

function Hints({ lock, lt, t, used, locale, aiHall }: { lock: LockId; lt: EscapeTexts["locks"][LockId]; t: EscapeTexts; used: number; locale: Locale; aiHall: string }) {
  const [solution, setSolution] = useState<Solution | null>(null);
  const [failed, setFailed] = useState(false);
  const [loading, startTransition] = useTransition();
  const titleId = useId();

  function showNext() {
    updateProgress((p) => ({ ...p, startedAt: p.startedAt ?? Date.now(), hints: { ...p.hints, [lock]: Math.min(3, p.hints[lock] + 1) } }));
  }

  function reveal() {
    startTransition(async () => {
      try {
        const s = await revealSolution(lock, locale);
        setSolution(s);
        setFailed(s === null);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section className="ce-hints mt-8" aria-labelledby={titleId}>
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h4 id={titleId} className="ce-eyebrow">
          {t.hints.title}
        </h4>
        <span className="ce-mono ce-faint">{t.hints.used.replace("{n}", String(used))}</span>
      </div>

      {used > 0 && (
        <ol className="ce-hint-list mt-3">
          {lt.hints.slice(0, used).map((hint, i) => (
            <li key={i}>
              <span className="ce-mono ce-accent">{two(i + 1)}</span>
              <p>
                {hint}
                {lock === "crypto" && i === 2 && (
                  <>
                    {" "}
                    <a href={aiHall} target="_blank" rel="noopener" className="ce-link">
                      {t.hints.hallLink}
                    </a>
                  </>
                )}
              </p>
            </li>
          ))}
        </ol>
      )}

      <div className="mt-4" aria-live="polite">
        {used < 3 ? (
          <button type="button" className="ce-btn ce-btn-ghost ce-btn-sm" onClick={showNext}>
            {t.hints.show.replace("{n}", String(used + 1))}
          </button>
        ) : solution ? (
          <div className="ce-solution">
            <p className="ce-eyebrow ce-signal">{t.hints.solution}</p>
            <ol className="ce-dots mt-3">
              {solution.steps.map((s, i) => (
                <li key={i}>{s}</li>
              ))}
            </ol>
            <p className="ce-mono mt-3" dir="ltr">
              {solution.answer}
            </p>
          </div>
        ) : (
          <>
            <button type="button" className="ce-btn ce-btn-ghost ce-btn-sm" onClick={reveal} disabled={loading}>
              {loading ? t.hints.loading : t.hints.reveal}
            </button>
            {failed && (
              <p className="ce-feedback" data-kind="error">
                {t.form.network}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
}

/* ── The vault: the server checks the three answers again ──────────── */

function VaultSection({
  locale,
  t,
  progress,
  memories,
  links,
  onReplay,
}: {
  locale: Locale;
  t: EscapeTexts;
  progress: Progress;
  memories: Props["memories"];
  links: Props["links"];
  onReplay: () => void;
}) {
  const [pending, startTransition] = useTransition();
  const [failed, setFailed] = useState(false);
  const ready = solvedLocks(progress).length === lockIds.length;
  const reward = progress.reward;
  const total = progress.finishedAt ? duration(progress.startedAt, progress.finishedAt) : null;

  function open() {
    setFailed(false);
    startTransition(async () => {
      try {
        const result = await openVault(progress.answers, locale);
        if (!result.ok) {
          setFailed(true);
          return;
        }
        updateProgress((p) => ({ ...p, reward: { flag: result.flag, message: result.message }, finishedAt: p.finishedAt ?? Date.now() }));
        // The museum's own counter of memories of the future goes up.
        for (const id of restoredMemoryIds) restoreMemory(id);
      } catch {
        setFailed(true);
      }
    });
  }

  return (
    <section id="vault" className="ce-section" aria-labelledby="ce-vault-title">
      <div className="ce-wrap">
        <p className="ce-eyebrow ce-eyebrow-rule">{t.vault.eyebrow}</p>
        <h2 id="ce-vault-title" className="ce-h2 mt-4">
          {reward ? t.vault.openedTitle : t.vault.title}
        </h2>
        {/* Grey and dim while the vault is shut; it lights up once the server opens it. */}
        <figure className="ce-art mt-8">
          <Image
            src="/images/cyber-escape/vault-open.webp"
            alt={t.vault.art}
            width={1376}
            height={768}
            sizes="(min-width: 1280px) 1150px, 100vw"
            className="ce-vault-art"
            data-open={reward ? "" : undefined}
          />
          <figcaption className="ce-art-credit">{t.imageCredit}</figcaption>
        </figure>

        {!reward && (
          <div className="mt-6 grid max-w-[44rem] gap-5" aria-live="polite">
            <p className="ce-lead">{ready ? t.vault.ready : t.vault.locked}</p>
            {ready && (
              <div>
                <button type="button" className="ce-btn ce-btn-primary" onClick={open} disabled={pending}>
                  {pending ? t.vault.opening : t.vault.open}
                  <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
                </button>
              </div>
            )}
            {failed && (
              <p className="ce-feedback" data-kind="error">
                {t.vault.failed}
              </p>
            )}
          </div>
        )}

        {reward && (
          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <div className="ce-card">
              <p className="ce-message">{reward.message}</p>
              <p className="ce-eyebrow mt-8">{t.vault.flag}</p>
              <p className="ce-flag mt-2" dir="ltr">
                {reward.flag}
              </p>
              <dl className="ce-stats mt-8">
                <div>
                  <dt className="ce-eyebrow">{t.vault.time}</dt>
                  <dd className="ce-mono">{total === null ? "--:--" : formatDuration(total)}</dd>
                </div>
                <div>
                  <dt className="ce-eyebrow">{t.vault.hints}</dt>
                  <dd className="ce-mono">{hintsUsed(progress)} / 9</dd>
                </div>
              </dl>
            </div>
            <div className="ce-card">
              <p className="ce-eyebrow">{t.vault.memories}</p>
              <ul className="ce-dots mt-4">
                {memories.map((m) => (
                  <li key={m.id}>{m.title}</li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={links.collections} className="ce-btn ce-btn-primary ce-btn-sm">
                  {t.vault.memoriesLink}
                  <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
                </a>
                <button type="button" className="ce-btn ce-btn-ghost ce-btn-sm" onClick={onReplay}>
                  {t.vault.replay}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
