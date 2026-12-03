"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

import type { SalleText } from "@/app/[lang]/salle/i18n/types";
import { ArrowIcon } from "@/components/icons";
import { MEMORY_TOTAL, restoreMemory, restoredIds, useRestored } from "@/components/memories/memory-store";
import { getYear, setYear, subscribeYear } from "@/components/timeline/year-store";
import type { PieceHall } from "@/content/pieces";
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
 * - The Time Lens: a glass disc to drag over an archive piece to see it in
 *   2046 (not on low-end devices nor with reduced motion: the card's
 *   "Voir en 2046" button does the same).
 * - Screen readers hear "Salle de l'IA, 2024" as the year changes.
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

/** The window's size (none on the server). */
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
  otherHalls,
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
  otherHalls: HallLink[];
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
    if (!webgl) router.replace(`/${locale}/simple`);
  }, [webgl, locale, router]);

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

  const lensAllowed = webgl && !reduced && level > 0;
  const lensRadius = 80;
  const size = useSyncExternalStore(subscribeSize, windowSize, () => null);
  // Where the visitor put it; until then, the middle of the corridor, a little low.
  const [lensMoved, setLensMoved] = useState<{ x: number; y: number } | null>(null);
  const lensPos = lensMoved ?? (size ? { x: size.w * (rtl ? 0.3 : 0.7), y: size.h * 0.56 } : null);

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

      {/* The hall's name, at the entrance (it scrolls away as the visitor walks in). */}
      {!tour ? (
        <>
          <div className="hall-scroll relative">
            <header className="wrap hall-intro relative z-20">
              <Link href={backHref} className="hall-corner">
                <ArrowIcon className="size-[1.1em] -scale-x-100 rtl:scale-x-100" />
                {t.back}
              </Link>
              <p className="type-overline mt-6">{t.fields[hall]}</p>
              <Heading className="type-display-l text-ivory-sheen mt-2">{hallTitle}</Heading>
              <p className="type-lead mt-4 max-w-[34rem] text-ivory">{t.intro}</p>
            </header>
            {/* At the far end: the other halls. */}
            <nav aria-label={t.otherHalls} className="wrap hall-others absolute inset-x-0 bottom-0 z-20">
              <h2 className="type-overline">{t.otherHalls}</h2>
              <ul className="mt-3 flex flex-wrap gap-2.5">
                {otherHalls.map((h) => (
                  <li key={h.id}>
                    <Link href={h.href} className="hall-corner">
                      {h.title}
                      <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </>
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
            {t.lens.hint}
          </p>
          {overPiece?.future2046 ? (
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
        {overPiece?.future2046 ? t.lens.seen.replace("{title}", overPiece.title).replace("{text}", overPiece.future2046) : ""}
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
