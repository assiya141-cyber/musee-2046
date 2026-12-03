"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { RichText } from "@/components/exhibition/rich-text";
import { steleDialogId, type SteleCard } from "@/components/exhibition/stele-card";
import { ArrowIcon, DocumentIcon } from "@/components/icons";
import type { HallId } from "@/i18n/types";

import { LookController } from "./look-controller";
import {
  bays,
  entryCamera,
  interiorCamera,
  pin,
  project,
  quadMatrix,
  roomCamera,
  roomLookLimits,
  STELE,
  narrowSteleFov,
  STELE_PITCH,
  steleSpots,
  type RoomCamera,
} from "./room-frame";
import { noteReturn } from "./room-return";

/** Walking in through the opening, and back out to it (ms). */
const IN_MS = 1400;
const OUT_MS = 1100;
const deg = Math.PI / 180;
/** A stele's pane, width over height. */
const PANE_ASPECT = (STELE.halfWidth * 2) / (STELE.top - STELE.bottom);

/**
 * One hall's room, seen from inside: the hall's page (/[lang]/collections/<hall>).
 *
 * The same 3D canvas as the main hall (room-runtime: one canvas for the
 * whole visit), the camera now inside the room behind the chosen display.
 * Arriving, the walk the main hall started goes on: from just in front of
 * the opening, through it, into the room (skipped under reduced motion).
 * The visitor looks around as in the hall (drag, arrow keys), within the
 * room. "Back to the main hall" walks back out to the opening, then the
 * main hall walks them back to their place (room-return.ts).
 *
 * The 3D is never the only way in: "Accessible text version" leads to the
 * hall's full texts as HTML, right below on the same page (#texte).
 *
 * Hall 1 has its four steles ("Les souvenirs à rallumer", scene/steles.tsx):
 * their words are real buttons laid onto their glass panes (as the hall's
 * signs are), each opening its exhibition's panel (stele-panels.tsx).
 */
export function RoomVisit({
  hallId,
  rtl,
  label,
  eyebrow,
  title,
  backLabel,
  backHref,
  textLabel,
  lookHint,
  recenter,
  steles,
  steleTexts,
}: {
  hallId: HallId;
  rtl: boolean;
  /** What the 3D view is, for screen readers. */
  label: string;
  eyebrow: string;
  title: string;
  backLabel: string;
  backHref: string;
  textLabel: string;
  lookHint: string;
  recenter: string;
  /** Hall 1: its four steles, and their words. */
  steles?: SteleCard[];
  steleTexts?: { label: string; discover: string; inFrench?: string };
}) {
  const router = useRouter();
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const look = useRef<LookController | null>(null);
  const setView = useRef<((view: RoomCamera) => void) | null>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const sizeRef = useRef(size);
  const [turned, setTurned] = useState(false);
  const [looked, setLooked] = useState(false);
  const [dragging, setDragging] = useState(false);

  /** Walking in or out: the controls step aside (an attribute on the stage, set as the walk starts and ends). */
  const setWalking = useCallback((on: boolean) => stage.current?.toggleAttribute("data-entering", on), []);

  const bay = useMemo(() => bays(rtl).find((b) => b.id === hallId)!, [rtl, hallId]);
  const hasSteles = Boolean(steles?.length);
  const spots = useMemo(() => (hasSteles ? steleSpots(bay, rtl) : []), [hasSteles, bay, rtl]);
  const steleEls = useRef<(HTMLButtonElement | null)[]>([]);
  /** Each stele's element size, fixed while the view moves (re-measured when it rests). */
  const steleSized = useRef<({ width: number; height: number } | null)[]>([]);

  /** Lays each stele's words onto its pane, as seen from `view`. */
  const placeSteles = useCallback(
    (view: RoomCamera, resize: boolean) => {
      const s = sizeRef.current;
      if (!s) return;
      spots.forEach((spot, i) => {
        const el = steleEls.current[i];
        if (!el) return;
        const points = spot.corners.map((c) => project(view, s.w, s.h, c));
        if (points.some((p) => !p)) {
          el.removeAttribute("data-placed");
          return;
        }
        if (resize || !steleSized.current[i]) {
          const p = pin(view, s.w, s.h, spot.corners, PANE_ASPECT);
          if (!p) return;
          steleSized.current[i] = { width: p.width, height: p.height };
          el.style.width = `${p.width}px`;
          el.style.height = `${p.height}px`;
          el.style.setProperty("--w", `${p.width}px`);
        }
        const box = steleSized.current[i]!;
        el.style.transform = quadMatrix(box.width, box.height, points as Parameters<typeof quadMatrix>[2]);
        el.setAttribute("data-placed", "");
      });
    },
    [spots],
  );

  const onView = useCallback(
    (view: RoomCamera, settled: boolean) => {
      setView.current?.(view);
      placeSteles(view, settled);
      const off = look.current?.offset();
      if (off) setTurned(Math.abs(off.yaw) > 3 * deg || Math.abs(off.pitch) > 3 * deg);
    },
    [placeSteles],
  );

  // The room's size.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => {
      const next = { w: el.clientWidth, h: el.clientHeight };
      sizeRef.current = next;
      setSize(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The view: created with the first size (and the walk in), re-based when the size changes.
  useEffect(() => {
    if (!size || !size.w || !size.h) return;
    const hall = roomCamera(size.w, size.h);
    const narrow = hall.aspect < 1;
    const inside = interiorCamera(hall, bay, hasSteles ? (narrow ? { pitch: 0, fov: narrowSteleFov(hall.aspect) } : { pitch: STELE_PITCH }) : {});
    if (look.current) {
      look.current.setBase(inside);
      placeSteles(look.current.view(), true);
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controller = new LookController(inside, onView, still, roomLookLimits);
    look.current = controller;
    if (still) setWalking(false);
    else
      controller.enter(
        inside,
        IN_MS,
        () => {
          setWalking(false);
          // Inside: the steles' words re-measured at their resting size (sharp).
          placeSteles(controller.view(), true);
          // Narrow screen: one stele at a time, starting with the first.
          if (narrow && spots[0]) controller.turnTo(spots[0].turn, 0);
        },
        entryCamera(hall, bay),
      );
  }, [size, bay, onView, setWalking, hasSteles, placeSteles, spots]);

  // Leaving (Next may keep the page, hidden, for a return): the view is let go,
  // so coming back walks in again.
  useEffect(
    () => () => {
      look.current?.stop();
      look.current = null;
    },
    [],
  );

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => look.current?.setStill(motion.matches);
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  // The canvas (the hall's own, moved here).
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let release: (() => void) | undefined;
    let stop = () => {};
    let cancelled = false;
    void import("./room-runtime").then(({ adoptRoom, setRoomLoop, probeRoom, setRoomView, setRoomInside }) => {
      if (cancelled) return;
      release = adoptRoom(el, rtl);
      // This room's own pieces would stand in the way: hidden while here.
      setRoomInside(hallId);
      setView.current = setRoomView;
      if (look.current) setRoomView(look.current.view());
      const html = document.documentElement;
      const update = () => {
        const phase = html.dataset.journey;
        // A journey leaving from here (the header's link): the tunnel covers the room.
        if (phase === "depart" || phase === "travel") setRoomLoop("never");
        else {
          setRoomLoop("demand");
          if (!phase) probeRoom();
        }
      };
      update();
      const observer = new MutationObserver(update);
      observer.observe(html, { attributes: true, attributeFilter: ["data-journey"] });
      stop = () => {
        observer.disconnect();
        setRoomInside(null);
      };
    });
    return () => {
      cancelled = true;
      setView.current = null;
      stop();
      release?.();
    };
  }, [rtl, hallId]);

  /* ── Looking around (as in the hall) ── */

  const busy = () => Boolean(document.documentElement.dataset.journey) || Boolean(look.current?.entering);
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);

  const onPointerDown = (e: React.PointerEvent) => {
    if (busy() || drag.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("a, button")) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const s = sizeRef.current;
    if (!d || d.id !== e.pointerId || !look.current || !s) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < 6) return;
      d.moved = true;
      stage.current?.setPointerCapture(e.pointerId);
      look.current.startDrag();
      setDragging(true);
      setLooked(true);
    }
    look.current.dragBy(dx, dy, s.w, s.h);
    d.x = e.clientX;
    d.y = e.clientY;
  };

  const onPointerEnd = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (!d.moved) return;
    look.current?.endDrag();
    setDragging(false);
  };

  // Arrow keys turn the view, while the room is on screen (not in the text below, nor the header's menus).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || busy() || !look.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], header, dialog, #texte")) return;
      const box = stage.current?.getBoundingClientRect();
      if (!box || box.bottom < window.innerHeight * 0.5) return;
      const step = { ArrowLeft: [6, 0], ArrowRight: [-6, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key];
      if (!step) return;
      e.preventDefault();
      look.current.turnBy(step[0] * deg, step[1] * deg);
      setLooked(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** Back to the main hall: walk out to the opening, then the hall walks the visitor back. */
  const onBack = (e: { preventDefault: () => void }) => {
    const controller = look.current;
    const s = sizeRef.current;
    if (!controller || !s || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (controller.entering) return;
    setWalking(true);
    controller.enter(entryCamera(roomCamera(s.w, s.h), bay), OUT_MS, () => {
      noteReturn(hallId);
      router.push(backHref);
    });
  };

  return (
    <div
      ref={stage}
      className="hall-stage room-visit absolute inset-0"
      // Walking in at first: the controls appear once inside.
      data-entering=""
      data-dragging={dragging ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      <div ref={host} role="img" aria-label={label} className="museum-room absolute inset-0" />

      <div className="room-name">
        <p className="type-eyebrow text-gold-light">{eyebrow}</p>
        <h1 id="salle-titre" className="type-tagline mt-2 text-ivory">
          {title}
        </h1>
      </div>

      {steles && steleTexts && (
        <ul aria-label={steleTexts.label} className="steles">
          {steles.map((stele, i) => (
            <li key={stele.id}>
              <button
                ref={(el) => {
                  steleEls.current[i] = el;
                }}
                type="button"
                className="stele"
                // Nearer panes over farther ones.
                style={{ zIndex: Math.round(10 - (spots[i]?.distance ?? 0) * 2) }}
                aria-haspopup="dialog"
                // Reached with the keyboard (not a click or a tap): the view turns to it.
                onFocus={(e) => {
                  const spot = spots[i];
                  if (spot && e.currentTarget.matches(":focus-visible") && !look.current?.entering) look.current?.turnTo(spot.turn, 0);
                }}
                onClick={() => (document.getElementById(steleDialogId(stele.id)) as HTMLDialogElement | null)?.showModal()}
              >
                <span className="stele-words" lang={steleTexts.inFrench ? "fr" : undefined} dir={steleTexts.inFrench ? "ltr" : undefined}>
                  <span className="stele-kind">
                    {stele.number} · {stele.kind}
                  </span>
                  <span className="stele-date">{stele.date}</span>
                  <span className="stele-title">{stele.title}</span>
                  <span className="stele-intro">
                    <RichText text={stele.intro} />
                  </span>
                </span>
                {steleTexts.inFrench && <span className="stele-note">{steleTexts.inFrench}</span>}
                <span className="stele-cta">
                  {steleTexts.discover}
                  <ArrowIcon className="size-[1em] rtl:-scale-x-100" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="hall-look">
        {!looked ? (
          <p aria-hidden className="hall-look-hint">
            <DragIcon />
            {lookHint}
          </p>
        ) : (
          turned && (
            <button type="button" className="hall-corner hall-recenter" onClick={() => look.current?.turnTo(0, 0)}>
              <RecenterIcon />
              {recenter}
            </button>
          )
        )}
      </div>

      <div className="room-controls wrap">
        <Link href={backHref} className="hall-corner" onNavigate={onBack}>
          <ArrowIcon className="size-[1.1em] -scale-x-100 rtl:scale-x-100" />
          {backLabel}
        </Link>
        <a href="#texte" className="hall-corner room-text-link">
          <DocumentIcon className="size-[1.1em]" />
          {textLabel}
        </a>
      </div>
    </div>
  );
}

function DragIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden className="size-[1.2em]">
      <path d="M3 12h18M6.5 8.5 3 12l3.5 3.5M17.5 8.5 21 12l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function RecenterIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden className="size-[1.1em]">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4" strokeLinecap="round" />
    </svg>
  );
}
