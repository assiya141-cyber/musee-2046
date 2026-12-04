"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

import type { SalleText } from "@/app/[lang]/salle/i18n/types";
import { getEntry, isEnteringHall, subscribeEntry } from "@/components/hall-entry/entry-store";
import { ArrowIcon } from "@/components/icons";
import { MEMORY_TOTAL, restoreMemory, restoredIds, useRestored } from "@/components/memories/memory-store";
import { noteReturn } from "@/components/museum/room-return";
import { getYear, setYear, subscribeYear } from "@/components/timeline/year-store";
import { hallIdOf, type PieceHall } from "@/content/pieces";
import type { Locale } from "@/i18n/config";

import { sForYear, stationsOf, trackKeys, viewAt, type HallPiece } from "./corridor-layout";
import { makeBridge, type Bridge, type Level } from "./corridor-scene";
import { PieceCard } from "./piece-card";

/**
 * A hall (/[lang]/salle/[id]): the 3D corridor and everything laid over it.
 *
 * - Scrolling walks down the corridor, and moves the timeline; moving the
 *   timeline walks there too (reference/DESIGN.md §4.3, §5).
 * - Each piece has a DOM twin, a real button laid exactly over its vitrine
 *   (the scene places it every frame): Tab visits the six pieces in year
 *   order, and focusing one walks to it. Enter or a click opens its card.
 * - Opening a memory of the future restores it (§6): the scan line, and
 *   the counter in the header grows.
 * - At the far end of the corridor, NOVA the guide welcomes the visitor
 *   under "2046" (corridor-scene.tsx). Each archive's 2046 version is in
 *   its card ("Voir en 2046"); the Time Lens was taken out (2026-12-04),
 *   except in a hall whose people are known (content/makers.ts): there it
 *   finds who is behind a piece, their portraits in the vitrine and their
 *   names and story under the lens (the card says the same, for everyone).
 *   Not with reduced motion; lighter on a weak device.
 * - Screen readers hear "Salle Intelligence artificielle, 2024" as the year changes.
 * - Coming from the rotunda (hall-entry/): the visitor waits at the door
 *   behind the doorway's light, steps in as it fades, then walks on to the
 *   first piece unless they have already moved.
 *
 * Without WebGL the visitor is sent to the accessible version (/simple).
 *
 * In the guided tour (`tour`), the page does not scroll: the tour says
 * which piece to stand in front of, and its card is open.
 */

const CorridorCanvas = dynamic(() => import("./corridor-canvas").then((m) => m.CorridorCanvas), { ssr: false });

const reducedQuery = "(prefers-reduced-motion: reduce)";
function useReducedMotion() {
  return useSyncExternalStore(
    (l) => {
      const mq = window.matchMedia(reducedQuery);
      mq.addEventListener("change", l);
      return () => mq.removeEventListener("change", l);
    },
    () => window.matchMedia(reducedQuery).matches,
    () => false,
  );
}

let webglCache: boolean | null = null;
function hasWebGL() {
  if (webglCache == null) {
    try {
      const c = document.createElement("canvas");
      webglCache = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      webglCache = false;
    }
  }
  return webglCache;
}
const noSubscribe = () => () => {};

/** The window's size (none on the server), for the Time Lens. */
let sizeCache: { w: number; h: number } | null = null;
function windowSize() {
  if (!sizeCache || sizeCache.w !== window.innerWidth || sizeCache.h !== window.innerHeight) sizeCache = { w: window.innerWidth, h: window.innerHeight };
  return sizeCache;
}
function subscribeSize(l: () => void) {
  window.addEventListener("resize", l);
  return () => window.removeEventListener("resize", l);
}

export type HallLink = { id: string; title: string; href: string };

export function HallCorridor({
  locale,
  hall,
  hallTitle,
  pieces,
  t,
  eras,
  backHref,
  textsHref,
  otherHalls,
  rank = { n: 1, total: 1 },
  next = null,
  tour,
}: {
  locale: Locale;
  hall: PieceHall;
  hallTitle: string;
  pieces: HallPiece[];
  t: SalleText;
  /** For the corridor's walls: "today" and the two halves' names. */
  eras: { today: string };
  backHref: string;
  /** The hall's written exhibitions (/salle/<id>/textes), when it has some. */
  textsHref?: string;
  otherHalls: HallLink[];
  /** Where this hall is in the museum: "Salle {n} sur {total}". */
  rank?: { n: number; total: number };
  /** The hall after this one, offered at the far end. */
  next?: HallLink | null;
  /**
   * The guided tour: which piece to stand in front of (null: the entrance),
   * whether its card is open, whether the tour has just restored it (the
   * scan line), and what closing the card does.
   */
  tour?: { pieceId: string | null; cardOpen: boolean; restoredNow: boolean; onClose: () => void; onPick: (id: string) => void };
}) {
  const rtl = locale === "ar";
  const router = useRouter();
  const reduced = useReducedMotion();
  const stations = useMemo(() => stationsOf(pieces), [pieces]);
  const keys = useMemo(() => trackKeys(stations), [stations]);
  const restored = useRestored();
  /** This hall's three memories of the future, and how many are saved. */
  const memoryIds = useMemo(() => pieces.filter((p) => p.kind === "futur").map((p) => p.id), [pieces]);
  const savedHere = memoryIds.filter((id) => restored.includes(id)).length;

  // Shared with the scene, which reads and writes it every frame: a ref, made once.
  const bridgeRef = useRef<Bridge | null>(null);
  if (bridgeRef.current === null) bridgeRef.current = makeBridge();

  const [openId, setOpenId] = useState<string | null>(null);
  const [restoredNow, setRestoredNow] = useState<string | null>(null);
  const [level, setLevel] = useState<Level>(2);
  const [lensOver, setLensOver] = useState<string | null>(null);
  const [announce, setAnnounce] = useState("");
  const webgl = useSyncExternalStore(noSubscribe, hasWebGL, () => true);
  const twins = useRef<(HTMLButtonElement | null)[]>([]);

  // No WebGL: the accessible version.
  useEffect(() => {
    if (!webgl) {
      // A link to a piece's card (#fiche-<id>) lands on the same piece in the accessible version.
      const fiche = location.hash.startsWith("#fiche-") ? `#piece-${location.hash.slice(7)}` : "";
      router.replace(`/${locale}/simple${fiche}`);
    }
  }, [webgl, locale, router]);

  // Coming in through the rotunda's doorway: wait at the door, step in as the light fades, walk to the first piece.
  const hallId = hallIdOf[hall];
  const [arriving] = useState(() => !tour && isEnteringHall(hallId));
  const firstS = stations[0]?.s;
  useEffect(() => {
    if (!arriving) return;
    const bridge = bridgeRef.current!;
    bridge.arrive = -1;
    let walk = 0;
    let moved = false;
    const onMove = () => {
      // A key or a click on the veil (skipping the wait) is not the visitor moving.
      if (getEntry()?.phase === "hold") return;
      moved = true;
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    for (const ev of events) window.addEventListener(ev, onMove, { passive: true });
    // Once through the door (the scene says so), walk on to the first piece.
    bridge.onArrived = () => {
      walk = window.setTimeout(() => {
        if (moved || firstS == null || window.scrollY > 8) return;
        const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: firstS * max, behavior: "smooth" });
      }, 200);
    };
    let off = () => {};
    const check = () => {
      const entry = getEntry();
      if (entry && (entry.phase === "walk" || entry.phase === "hold")) return;
      off();
      // The step starts with the next frame the corridor draws (it may still be loading).
      bridge.arrive = -2;
    };
    off = subscribeEntry(check);
    check();
    return () => {
      off();
      clearTimeout(walk);
      for (const ev of events) window.removeEventListener(ev, onMove);
      bridge.arrive = 0;
      bridge.onArrived = () => {};
    };
  }, [arriving, firstS]);

  // The gold fade from the rotunda (data-enter, set before leaving it) clears.
  useEffect(() => {
    const html = document.documentElement;
    if (!html.dataset.enter) return;
    const id = setTimeout(() => delete html.dataset.enter, 900);
    return () => clearTimeout(id);
  }, []);

  // The scene reads the restored memories from the bridge.
  useEffect(() => {
    const bridge = bridgeRef.current!;
    bridge.restored = new Set(restored);
  }, [restored]);
  useEffect(() => {
    const bridge = bridgeRef.current!;
    bridge.onLensOver = (id) => setLensOver(id);
  }, []);

  /* ── Walking: scroll ↔ track ↔ timeline ────────────────────────────── */

  const maxScroll = () => Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

  useEffect(() => {
    if (tour) return;
    const bridge = bridgeRef.current!;
    // A hall starts at its entrance, in 2006.
    window.scrollTo(0, 0);
    bridge.target = { s: 0, jump: true };
    setYear(Math.round(viewAt(keys, 0).year));
    const onScroll = () => {
      const s = Math.min(1, Math.max(0, window.scrollY / maxScroll()));
      bridge.target = { s, jump: false };
      const year = Math.round(viewAt(keys, s).year);
      if (year !== getYear()) setYear(year);
    };
    const offYear = subscribeYear(() => {
      const year = getYear();
      const s = Math.min(1, Math.max(0, window.scrollY / maxScroll()));
      if (Math.round(viewAt(keys, s).year) === year) return;
      window.scrollTo({ top: sForYear(keys, year) * maxScroll(), behavior: "instant" });
    });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      offYear();
    };
  }, [keys, tour]);

  // In the tour, stand in front of the tour's piece (the tour restores it, the scene scans it).
  const tourId = tour?.pieceId ?? null;
  const touring = !!tour;
  const tourRestored = !!tour?.restoredNow;
  useEffect(() => {
    if (!touring) return;
    const bridge = bridgeRef.current!;
    const st = stations.find((x) => x.piece.id === tourId);
    bridge.target = { s: st ? st.s : 0, jump: false };
    setYear(st ? st.piece.year : Math.round(viewAt(keys, 0).year));
    if (tourId && tourRestored && !bridge.scans.has(tourId)) bridge.scans.set(tourId, performance.now());
  }, [keys, stations, tourId, touring, tourRestored]);

  // "How to visit" closes once the visitor walks in (it floats over the corridor).
  const howRef = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const how = howRef.current;
      if (how?.open && window.scrollY > window.innerHeight * 0.4) how.open = false;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const walkTo = (s: number) => {
    if (tour) return;
    window.scrollTo({ top: s * maxScroll(), behavior: reduced ? "instant" : "smooth" });
  };

  /* ── Announcements: the year, a restored memory ────────────────────── */

  useEffect(() => {
    let timer = 0;
    const off = subscribeYear(() => {
      clearTimeout(timer);
      timer = window.setTimeout(() => setAnnounce(t.live.replace("{hall}", hallTitle).replace("{year}", String(getYear()))), 700);
    });
    return () => {
      off();
      clearTimeout(timer);
    };
  }, [t.live, hallTitle]);

  /* ── The card ──────────────────────────────────────────────────────── */

  const open = useCallback(
    (id: string) => {
      const piece = pieces.find((p) => p.id === id);
      if (!piece) return;
      const bridge = bridgeRef.current!;
      if (piece.kind === "futur" && !restoredIds().includes(id) && restoreMemory(id)) {
        bridge.scans.set(id, performance.now());
        bridge.restored.add(id);
        setRestoredNow(id);
        setAnnounce(
          t.card.restored
            .replace("{title}", piece.title)
            .replace("{n}", String(restoredIds().length))
            .replace("{total}", String(MEMORY_TOTAL)),
        );
      } else setRestoredNow(null);
      setOpenId(id);
    },
    [pieces, t.card.restored],
  );

  // Reached from the memories panel (#fiche-<id>): stand in front of the
  // piece and open its card. The hash is then cleared.
  useEffect(() => {
    if (tour || !location.hash.startsWith("#fiche-")) return;
    const id = decodeURIComponent(location.hash.slice(7));
    const st = stations.find((x) => x.piece.id === id);
    if (!st) return;
    const frame = requestAnimationFrame(() => {
      history.replaceState(history.state, "", location.pathname + location.search);
      window.scrollTo({ top: st.s * maxScroll(), behavior: "instant" });
      open(id);
    });
    return () => cancelAnimationFrame(frame);
  }, [tour, stations, open]);

  // In the tour, the tour says which card is open.
  const cardId = tour ? (tour.cardOpen ? tour.pieceId : null) : openId;

  const close = useCallback(() => {
    const i = stations.findIndex((st) => st.piece.id === cardId);
    setOpenId(null);
    window.speechSynthesis?.cancel();
    if (tour) tour.onClose();
    // Focus back on the piece.
    if (i >= 0) twins.current[i]?.focus({ preventScroll: true });
  }, [cardId, stations, tour]);

  const openPiece = pieces.find((p) => p.id === cardId) ?? null;

  /* ── The Time Lens ─────────────────────────────────────────────────── */

  /** This hall's people are known: the lens is there to find who is behind a piece (the other halls have none). */
  const lensMakers = useMemo(() => pieces.some((p) => p.kind === "archive" && p.makers?.people.length), [pieces]);
  // Then always there, even on a weak device (the scene draws it only over a piece).
  const lensAllowed = webgl && !reduced && lensMakers;
  const lensRadius = 80;
  const size = useSyncExternalStore(subscribeSize, windowSize, () => null);
  // Where the visitor put it; until then, the middle of the corridor, a little low.
  const [lensMoved, setLensMoved] = useState<{ x: number; y: number } | null>(null);
  // On a phone the entrance's text fills the top: the lens starts lower, clear of its button.
  const lensPos = lensMoved ?? (size ? { x: size.w * (rtl ? 0.3 : 0.7), y: size.h * (size.w < 768 ? 0.76 : 0.56) } : null);

  const lensX = lensPos?.x;
  const lensY = lensPos?.y;
  useEffect(() => {
    const bridge = bridgeRef.current!;
    bridge.lens.on = lensAllowed && lensX != null;
    if (lensX != null && lensY != null) {
      bridge.lens.x = lensX;
      bridge.lens.y = lensY;
    }
    bridge.lens.r = lensRadius;
  }, [lensAllowed, lensX, lensY]);

  const moveLens = (x: number, y: number) => {
    const r = lensRadius;
    setLensMoved({ x: Math.min(window.innerWidth - r, Math.max(r, x)), y: Math.min(window.innerHeight - r, Math.max(r, y)) });
  };
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const onLensDown = (e: PointerEvent<HTMLButtonElement>) => {
    if (!lensPos) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { dx: e.clientX - lensPos.x, dy: e.clientY - lensPos.y };
  };
  const onLensMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (drag.current) moveLens(e.clientX - drag.current.dx, e.clientY - drag.current.dy);
  };
  const onLensUp = () => {
    drag.current = null;
  };
  const onLensKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (!lensPos) return;
    const step = e.shiftKey ? 64 : 16;
    const d: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const m = d[e.key];
    if (!m) return;
    e.preventDefault();
    moveLens(lensPos.x + m[0], lensPos.y + m[1]);
  };
  const overPiece = pieces.find((p) => p.id === lensOver);
  /** Under the lens: the people behind the piece (when known), else the piece in 2046. */
  const overPeople = overPiece?.makers?.people.length ? overPiece.makers : null;
  const overNames = overPeople ? new Intl.ListFormat(locale, { type: "conjunction" }).format(overPeople.people.map((p) => p.name)) : "";

  /* ── Render ────────────────────────────────────────────────────────── */

  const tags = t.tags;
  const labels = useMemo(() => ({ past: tags.archive, future: tags.futur, today: eras.today }), [tags, eras.today]);
  const Heading = tour ? "h2" : "h1";

  return (
    <>
      {/* The 3D corridor, fixed behind the page. */}
      <div role="img" aria-label={t.sceneLabel} className="hall-canvas fixed inset-0">
        {webgl ? (
          <CorridorCanvas
            hall={hall}
            stations={stations}
            keys={keys}
            bridgeRef={bridgeRef as RefObject<Bridge>}
            tags={tags}
            labels={labels}
            rtl={rtl}
            level={level}
            onLevel={setLevel}
            lensOn={lensAllowed}
            onOpen={tour ? tour.onPick : open}
          />
        ) : null}
      </div>
      <div aria-hidden className="salle-arrive" />

      {/* The six pieces, in year order: buttons laid over their vitrines. */}
      <ol aria-label={t.piecesLabel} className="fixed inset-0 z-10 pointer-events-none">
        {stations.map((st, i) => {
          const tag = st.piece.kind === "archive" ? tags.archive : tags.futur;
          return (
            <li key={st.piece.id}>
              <button
                ref={(el) => {
                  twins.current[i] = el;
                  bridgeRef.current!.twins[i] = el;
                }}
                type="button"
                className="piece-twin"
                data-kind={st.piece.kind}
                data-restored={st.piece.kind === "futur" && restored.includes(st.piece.id) ? "" : undefined}
                data-open={cardId === st.piece.id ? "" : undefined}
                data-offscreen=""
                aria-label={t.pieceAction.replace("{year}", String(st.piece.year)).replace("{title}", st.piece.title).replace("{tag}", tag)}
                aria-haspopup="dialog"
                aria-expanded={cardId === st.piece.id}
                onFocus={() => {
                  if (tour) return;
                  // Walk to it unless it is already in front of the visitor.
                  if (Math.abs(bridgeRef.current!.s - st.s) > 0.02) walkTo(st.s);
                }}
                onClick={() => {
                  if (tour) return tour.onPick(st.piece.id);
                  // Safari does not focus a tapped button: walk to it here too.
                  if (Math.abs(bridgeRef.current!.s - st.s) > 0.02) walkTo(st.s);
                  open(st.piece.id);
                }}
              />
            </li>
          );
        })}
      </ol>

      {/* The entrance and the far end (they scroll away as the visitor walks in). */}
      {!tour ? (
        <div className="hall-scroll d1 relative" style={{ background: "transparent" }}>
          <header className="hall-intro relative z-20">
            <div aria-hidden className="hall-veil" />
            <div className="hall-intro-inner wrap relative">
              <Link href={backHref} className="d1-btn-outline d1-btn-sm" onClick={() => noteReturn(hallId)}>
                <ArrowIcon className="size-[1em] -scale-x-100 rtl:scale-x-100" />
                {t.back}
              </Link>

              <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1">
                <p className="d1-strong d1-steel">
                  {t.entrance.rank.replace("{n}", String(rank.n)).replace("{total}", String(rank.total))} · {t.fields[hall]}
                </p>
                <span aria-hidden className="flex gap-1">
                  {Array.from({ length: rank.total }, (_, i) => (
                    <span key={i} className="d1-rank-step" data-on={i < rank.n ? "" : undefined} />
                  ))}
                </span>
              </div>
              <Heading className="hall-intro-title mt-2">{hallTitle}</Heading>
              {/* On a narrow screen the button comes before the story: it stays on the first screen. */}
              <div className="flex flex-col">
                <p className="hall-intro-story d1-body d1-steel order-last mt-4 max-w-[36rem] md:order-none md:mt-3">{t.entrance.story[hall]}</p>

                {/* This hall's memories of the future: how many are saved. */}
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-4 md:mt-6">
                <button type="button" className="d1-btn" onClick={() => (stations[0] ? walkTo(stations[0].s) : undefined)}>
                  {t.entrance.start}
                  <ArrowIcon className="size-[1em] rotate-90" />
                </button>
                <p className="hall-memories d1-strong">
                  <span aria-hidden className="flex gap-1.5">
                    {memoryIds.map((id) => (
                      <span key={id} className="hall-memory-dot" data-on={restored.includes(id) ? "" : undefined} />
                    ))}
                  </span>
                  {t.entrance.memories.replace("{n}", String(savedHere)).replace("{total}", String(memoryIds.length))}
                </p>
                {/* How to visit: a small pop-up, so the first screen stays clear on any height. */}
                <details
                  ref={howRef}
                  className="hall-how-box"
                  onKeyDown={(e) => {
                    // Esc closes it, and the focus goes back to its chip.
                    if (e.key !== "Escape" || !e.currentTarget.open) return;
                    e.currentTarget.open = false;
                    e.currentTarget.querySelector("summary")?.focus();
                  }}
                >
                  <summary className="d1-chip">{t.entrance.howLabel}</summary>
                  <div className="hall-how-panel d1-glass d1-glass-dark">
                    <p className="d1-label">{t.entrance.howLabel}</p>
                    <ol className="hall-how mt-3">
                      {[t.entrance.how[0], t.entrance.how[1], lensAllowed ? t.entrance.howLensMakers : t.entrance.howNoLens].map((step, i) => (
                        <li key={i} className="d1-body">
                          <span aria-hidden className="hall-how-n d1-latin">
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                    <p className="d1-caption d1-steel mt-4">
                      {t.entrance.keyboard} ·{" "}
                      <Link href={`/${locale}/simple`} className="d1-link">
                        {t.entrance.simple}
                      </Link>
                    </p>
                  </div>
                </details>
                </div>
                {textsHref && (
                  <p className="order-last mt-4 md:order-none">
                    <Link href={textsHref} className="d1-link d1-body">
                      {t.entrance.texts}
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </header>

          {/* At the far end, in 2046: what is left to save here, and where to go next. */}
          <section aria-labelledby="hall-exit-title" className="hall-others absolute inset-x-0 bottom-0 z-20">
            <div aria-hidden className="hall-veil hall-veil-end" />
            <div className="wrap relative">
              <p className="d1-strong d1-steel">{t.exit.eyebrow}</p>
              <h2 id="hall-exit-title" className="d1-section mt-2">
                {t.exit.title.split("2046")[0]}
                <span lang="en" className="d1-future d1-latin">
                  2046
                </span>
                {t.exit.title.split("2046")[1]}
              </h2>
              <p className="d1-lead d1-steel mt-3 max-w-[40rem]">
                {savedHere === memoryIds.length
                  ? t.exit.done
                  : t.exit.left.replace("{n}", String(memoryIds.length - savedHere)).replace("{total}", String(memoryIds.length))}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {next ? (
                  <Link href={next.href} className="d1-btn">
                    {t.exit.next.replace("{hall}", next.title)}
                    <ArrowIcon className="size-[1em] rtl:-scale-x-100" />
                  </Link>
                ) : null}
                <Link href={`/${locale}/avenir`} className="d1-btn-outline">
                  {t.exit.future}
                </Link>
              </div>
              <nav aria-label={t.otherHalls} className="mt-6">
                <h3 className="d1-strong d1-steel">{t.otherHalls}</h3>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {otherHalls.map((h) => (
                    <li key={h.id}>
                      <Link href={h.href} className="d1-chip">
                        {h.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </section>
        </div>
      ) : null}

      {/* The Time Lens. */}
      {lensAllowed && lensPos ? (
        <>
          <button
            type="button"
            className="time-lens"
            style={{ left: lensPos.x - lensRadius, top: lensPos.y - lensRadius, width: lensRadius * 2, height: lensRadius * 2 }}
            aria-label={t.lens.label}
            aria-describedby="time-lens-hint"
            onPointerDown={onLensDown}
            onPointerMove={onLensMove}
            onPointerUp={onLensUp}
            onPointerCancel={onLensUp}
            onKeyDown={onLensKey}
          />
          <p id="time-lens-hint" className="sr-only">
            {t.lens.hintMakers}
          </p>
          {overPeople ? (
            <p
              className="time-lens-caption glass type-small"
              style={{ left: lensPos.x, top: lensPos.y + lensRadius + 10 }}
            >
              <span className="type-overline block">{t.makers.label}</span>
              <span className="block font-semibold text-porcelain">{overNames}</span>
              {overPeople.how}
            </p>
          ) : overPiece?.future2046 ? (
            <p
              className="time-lens-caption glass type-small"
              style={{ left: lensPos.x, top: lensPos.y + lensRadius + 10 }}
            >
              <span className="type-overline block">2046</span>
              {overPiece.future2046}
            </p>
          ) : null}
        </>
      ) : null}
      <p aria-live="polite" className="sr-only">
        {overPeople && overPiece
          ? t.lens.seenMakers.replace("{title}", overPiece.title).replace("{names}", overNames).replace("{how}", overPeople.how)
          : overPiece?.future2046
            ? t.lens.seen.replace("{title}", overPiece.title).replace("{text}", overPiece.future2046)
            : ""}
      </p>

      {openPiece ? (
        <PieceCard
          key={openPiece.id}
          piece={openPiece}
          t={t}
          locale={locale}
          field={t.fields[hall]}
          restoredNow={(tour ? tour.restoredNow : restoredNow === openPiece.id) && !reduced}
          onClose={close}
        />
      ) : null}

      <p aria-live="polite" className="sr-only">
        {announce}
      </p>
    </>
  );
}
