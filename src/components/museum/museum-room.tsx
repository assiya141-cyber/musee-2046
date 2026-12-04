"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

import { beginEntry, setEntryPhase } from "@/components/hall-entry/entry-store";
import { HallVisual } from "@/components/hall-visuals";
import { ArrowIcon } from "@/components/icons";
import { MEMORY_TOTAL, useRestored } from "@/components/memories/memory-store";
import { useYear } from "@/components/timeline/year-store";
import { hallIds, type HallId } from "@/i18n/types";

import { LookController } from "./look-controller";
import {
  bayLinkArea,
  bays,
  entryCamera,
  landingCircle,
  pin,
  project,
  quadMatrix,
  roomCamera,
  slotBoxFor,
  titleArea,
  yawToward,
  type RoomCamera,
  type Vec3,
} from "./room-frame";
import { takeReturn } from "./room-return";
import { useJourneyLanding } from "./use-journey-landing";

/**
 * The 3D hall of "Explore the Museum" (ph.png), full screen under the
 * header, and what is laid onto it:
 *
 * - The canvas comes from room-runtime (usually built ahead, when the
 *   visitor pointed at a link here); this only adopts it. Under the
 *   journey's tunnel it does not draw; afterwards it draws on demand only.
 * - The visitor looks around (Stage B): drag with the mouse or a finger,
 *   or use the arrow keys; focusing a hall's link turns to face it; "Back
 *   to centre" returns to the arrival view (look-controller.ts).
 * - The title is inscribed on the balcony front above the central pier,
 *   and each display's sign and frame is a real link to its hall: HTML laid
 *   onto the 3D architecture with the same camera maths (room-frame.ts) and
 *   moved with the view in the same frame as the 3D, so they stay crisp,
 *   focusable and readable by screen readers, in DOM order 1 → 5 whatever
 *   the language's direction.
 * - Choosing a hall walks up to its display (1.5 s): the doorway's light
 *   grows and stays on screen while its corridor loads (hall-entry/), so
 *   the visitor steps straight into the hall; coming back out of a room, the walk ends here: from
 *   that display back to the visitor's place (room-return.ts).
 * - The journey's landing in the night sky: use-journey-landing.ts.
 */

export type HallLink = { id: HallId; title: string; href: string };

const ENTRY_MS = 1500;
/** Into a corridor: its page opens this much before the walk ends, under the black. */
const OPEN_EARLY_MS = 400;
/** Back from a room: from its display to the visitor's place. */
const RETURN_MS = 1300;
const deg = Math.PI / 180;

type Pinnable = { corners: [Vec3, Vec3, Vec3, Vec3]; aspect: number };

export function MuseumRoom({
  label,
  rtl,
  title,
  description,
  hallsLabel,
  halls,
  lookHint,
  recenter,
  finale,
}: {
  label: string;
  rtl: boolean;
  title: string;
  /** The subtitle and introduction: read by screen readers, the hall itself says it to the eye. */
  description: string;
  hallsLabel: string;
  halls: HallLink[];
  /** How to look around, and the way back to the arrival view (left out by the guided tour, which drives the view). */
  lookHint?: string;
  recenter?: string;
  /** The message once every memory is restored. */
  finale: { message: string; close: string };
}) {
  const router = useRouter();
  const host = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const titleEl = useRef<HTMLHeadingElement>(null);
  const linkEls = useRef<(HTMLAnchorElement | null)[]>([]);
  /** The upright name of each hall, over its display's sign (always level, whatever the view). */
  const labelEls = useRef<(HTMLSpanElement | null)[]>([]);
  const yearEl = useRef<HTMLParagraphElement>(null);
  const look = useRef<LookController | null>(null);
  const setView = useRef<((view: RoomCamera) => void) | null>(null);
  /** Element sizes of the pinned title and links, fixed while the view moves (kept sharp when it rests). */
  const sized = useRef<({ width: number; height: number } | null)[]>([]);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const sizeRef = useRef(size);
  const [turned, setTurned] = useState(false);
  const [looked, setLooked] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [entering, setEntering] = useState(false);
  const year = useYear();
  const restored = useRestored();
  const [finaleClosed, setFinaleClosed] = useState(false);
  const finaleOn = restored.length >= MEMORY_TOTAL && !finaleClosed;

  // The finale plays in the 3D hall while its message is shown.
  useEffect(() => {
    let cancelled = false;
    void import("./room-runtime").then(({ setRoomFinale }) => {
      if (!cancelled) setRoomFinale(finaleOn);
    });
    return () => {
      cancelled = true;
      void import("./room-runtime").then(({ setRoomFinale }) => setRoomFinale(false));
    };
  }, [finaleOn]);

  const list = useMemo(() => bays(rtl), [rtl]);
  /** What is laid onto the hall: the title, then the six displays. */
  const pinnables = useMemo<Pinnable[]>(() => [titleArea(), ...list.map((bay) => bayLinkArea(bay))], [list]);
  const signs = useMemo(() => list.map((bay) => bayLinkArea(bay).sign), [list]);
  /** Each display's sign, in the hall: its middle (where the upright name stands) and its two ends (how wide it may be). */
  const labelPoints = useMemo(
    () =>
      list.map((bay) => {
        const { corners, sign } = bayLinkArea(bay);
        const [tl, tr, br, bl] = corners;
        const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const at = (u: number, v = sign.top + sign.height / 2) => mix(mix(tl, tr, u), mix(bl, br, u), v);
        // foot: the middle of the sign's lower edge, just above the opening, where the plaque rests.
        const mid = sign.left + sign.width / 2;
        return { mid: at(mid), foot: at(mid, sign.top + sign.height * 0.8), start: at(sign.left), end: at(sign.left + sign.width) };
      }),
    [list],
  );

  /** Lays the title and the links onto the hall as seen from `view`. */
  const place = useCallback(
    (view: RoomCamera, resize: boolean) => {
      const s = sizeRef.current;
      if (!s) return;
      const elements = [titleEl.current, ...linkEls.current];
      pinnables.forEach((item, i) => {
        const el = elements[i];
        if (!el) return;
        const points = item.corners.map((c) => project(view, s.w, s.h, c));
        if (points.some((p) => !p)) {
          el.removeAttribute("data-placed");
          return;
        }
        if (resize || !sized.current[i]) {
          const p = pin(view, s.w, s.h, item.corners, item.aspect);
          if (!p) return;
          sized.current[i] = { width: p.width, height: p.height };
          el.style.width = `${p.width}px`;
          el.style.height = `${p.height}px`;
          el.style.setProperty("--w", `${p.width}px`);
        }
        const box = sized.current[i]!;
        el.style.transform = quadMatrix(box.width, box.height, points as [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }, { x: number; y: number }]);
        el.setAttribute("data-placed", "");
      });
      // The halls' names: upright, centred on their signs, only while on screen.
      labelPoints.forEach((point, i) => {
        const label = labelEls.current[i];
        if (!label) return;
        const p = project(view, s.w, s.h, point.foot);
        if (!p || p.x < 0 || p.x > s.w || p.y < 0 || p.y > s.h) {
          label.removeAttribute("data-placed");
          return;
        }
        // At most nine tenths of its sign's width: inside the frame, never touching its neighbour.
        const a = project(view, s.w, s.h, point.start);
        const b = project(view, s.w, s.h, point.end);
        // Its type follows the arch's width on screen (14px on a large screen, smaller on a laptop), so the name holds on two lines.
        if (a && b) {
          const signW = Math.abs(b.x - a.x);
          label.style.maxWidth = `${Math.max(150, signW * 0.9)}px`;
          label.style.fontSize = `${Math.min(14, Math.max(11.5, signW * 0.07)).toFixed(1)}px`;
        }
        // A plaque fixed on the curved wall: it leans with the wall's line as
        // seen from here (a slight skew, never more than 10°), so it seems
        // pinned to the stone rather than floating in front of it.
        const lean = a && b && Math.abs(b.x - a.x) > 1 ? (Math.atan((b.y - a.y) / (b.x - a.x)) * 180) / Math.PI : 0;
        const skew = Math.max(-10, Math.min(10, lean));
        label.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -100%) skewY(${skew.toFixed(2)}deg)`;
        label.setAttribute("data-placed", "");
      });
      // The year stands in the gold circle in the middle of the floor,
      // and never lower than the year slider (on a portrait phone the visitor stands in it).
      const year = yearEl.current;
      if (year) {
        const p = project(view, s.w, s.h, [0, 0, 0]);
        year.style.visibility = p ? "" : "hidden";
        if (p) {
          year.style.left = `${p.x}px`;
          year.style.top = `${Math.min(p.y, s.h - (s.w < s.h ? 240 : 190))}px`;
        }
      }
    },
    [pinnables, labelPoints],
  );

  const onView = useCallback(
    (view: RoomCamera, settled: boolean) => {
      setView.current?.(view);
      place(view, settled);
      const off = look.current?.offset();
      if (off) setTurned(Math.abs(off.yaw) > 3 * deg || Math.abs(off.pitch) > 3 * deg);
    },
    [place],
  );

  // The hall's size: the arrival view and everything laid onto the hall follow.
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

  // The view: created with the first size, re-based when it changes.
  useEffect(() => {
    if (!size || !size.w || !size.h) return;
    const base = roomCamera(size.w, size.h);
    if (look.current) {
      look.current.setBase(base);
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    look.current = new LookController(base, onView, still);
    // Back from a room (not after a journey): the walk out of it ends here.
    const from = takeReturn();
    const bay = from && !still && !document.documentElement.dataset.journey ? list.find((b) => b.id === from) : undefined;
    if (bay) look.current.enter(base, RETURN_MS, () => {}, entryCamera(base, bay));
    look.current.setBase(base);
  }, [size, onView, list]);

  // Leaving (or hidden while a hall's room is open: Next keeps the page): the view is let go,
  // so coming back starts afresh (and the walk back from that room runs).
  useEffect(
    () => () => {
      look.current?.stop();
      look.current = null;
      setEntering(false);
    },
    [],
  );

  // Reduced motion: no momentum, no easing, no walk into the halls.
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => look.current?.setStill(motion.matches);
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  // The canvas.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let release: (() => void) | undefined;
    let stop = () => {};
    let cancelled = false;
    void import("./room-runtime").then(({ adoptRoom, setRoomLoop, probeRoom, setRoomView }) => {
      if (cancelled) return;
      release = adoptRoom(el, rtl);
      setView.current = setRoomView;
      if (look.current) setRoomView(look.current.view());
      const html = document.documentElement;
      const update = () => {
        const phase = html.dataset.journey;
        if (phase === "depart" || phase === "travel") setRoomLoop("never");
        else {
          // The tunnel opening onto the hall: it must be there now.
          setRoomLoop("demand", phase === "arrive");
          // Measure the device once the hall is at rest on screen.
          if (!phase) probeRoom();
        }
      };
      update();
      const observer = new MutationObserver(update);
      observer.observe(html, { attributes: true, attributeFilter: ["data-journey"] });
      stop = () => observer.disconnect();
    });
    return () => {
      cancelled = true;
      setView.current = null;
      stop();
      release?.();
    };
  }, [rtl]);

  useJourneyLanding(host);

  /* ── Looking around ── */

  const busy = () => Boolean(document.documentElement.dataset.journey) || Boolean(look.current?.entering);
  const drag = useRef<{ id: number; x: number; y: number; moved: boolean } | null>(null);
  const swallowClick = useRef(false);

  const onPointerDown = (e: React.PointerEvent) => {
    if (busy() || drag.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    const s = sizeRef.current;
    if (!d || d.id !== e.pointerId || !look.current || !s) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moved) {
      // A few pixels first: a tap or a click on a display stays a click.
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
    // The drag must not end in a click on the display under the pointer.
    swallowClick.current = true;
    setTimeout(() => (swallowClick.current = false), 0);
  };

  const onClickCapture = (e: React.MouseEvent) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  // Arrow keys turn the view (not while typing or in the header's menus).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || busy() || !look.current) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable], header, dialog")) return;
      const step = { ArrowLeft: [8, 0], ArrowRight: [-8, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
      if (!step) return;
      e.preventDefault();
      look.current.turnBy(step[0] * deg, step[1] * deg);
      setLooked(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /** Keyboard focus on a hall: turn to face it. */
  const onLinkFocus = (i: number) => (e: React.FocusEvent<HTMLAnchorElement>) => {
    if (busy() || !look.current || !e.currentTarget.matches(":focus-visible")) return;
    const s = sizeRef.current;
    if (!s) return;
    const base = roomCamera(s.w, s.h);
    look.current.turnTo(yawToward(base, list[i]) - base.yaw, 0);
  };

  // The halls' corridor code, loaded while the visitor looks around: entering one is quicker.
  useEffect(() => {
    const load = () => void import("@/components/hall/corridor-canvas");
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(load, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(load, 2500);
    return () => clearTimeout(id);
  }, []);

  /** Choosing a hall: walk up to its display, then open it. */
  const onNavigate = (i: number, href: string) => (e: { preventDefault: () => void }) => {
    const controller = look.current;
    if (!controller || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (controller.entering) return;
    setEntering(true);
    // A hall's corridor: the view fades to black at the end of the walk, and its page opens under it.
    const hall = list[i]?.id;
    const corridor = hall && href.includes("/salle/");
    if (corridor) {
      beginEntry(hall, href, hallIds.indexOf(hall) + 1);
      router.prefetch(href);
      void import("@/components/hall/corridor-canvas");
      window.setTimeout(() => {
        setEntryPhase("hold");
        router.push(href);
      }, ENTRY_MS - OPEN_EARLY_MS);
    }
    controller.enter(entryCamera(controller.view(), list[i]), ENTRY_MS, () => {
      if (!corridor) router.push(href);
    });
  };

  const slot = size && size.w > 0 && size.h > 0 ? slotBoxFor(landingCircle(size.w, size.h)) : null;
  /**
   * On phones and upright screens only two displays fit: the six halls also
   * come as a strip at the foot of the screen (CSS shows one set or the
   * other, never both). Not in the guided tour, which drives the view and
   * has its own controls there (it passes no look hint).
   */
  const strip = lookHint !== undefined;

  return (
    <div
      ref={stage}
      className="hall-stage absolute inset-x-0 top-0 h-svh overflow-hidden"
      data-dragging={dragging ? "" : undefined}
      data-entering={entering ? "" : undefined}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onClickCapture={onClickCapture}
    >
      <div ref={host} role="img" aria-label={label} className="museum-room absolute inset-0" />
      {slot && (
        <div
          aria-hidden
          data-globe-slot="dome"
          className="pointer-events-none absolute"
          style={{ left: slot.left, top: slot.top, width: slot.width, height: slot.height }}
        />
      )}

      <p ref={yearEl} aria-hidden className="floor-year type-display-l" style={entering ? { opacity: 0 } : undefined}>
        {year}
      </p>

      <h1 ref={titleEl} id="hall-title" tabIndex={-1} className="hall-inscription outline-none">
        <span>{title}</span>
      </h1>
      <p className="sr-only">{description}</p>

      <nav aria-label={hallsLabel}>
        <ol>
          {halls.map((hall, i) => {
            const sign = signs[i];
            return (
              <li key={hall.id}>
                <Link
                  ref={(el) => {
                    linkEls.current[i] = el;
                  }}
                  href={hall.href}
                  draggable={false}
                  className="hall-display"
                  onFocus={onLinkFocus(i)}
                  onNavigate={onNavigate(i, hall.href)}
                  style={
                    {
                      "--sign-left": `${sign.left * 100}%`,
                      "--sign-width": `${sign.width * 100}%`,
                      "--sign-top": `${sign.top * 100}%`,
                      "--sign-height": `${sign.height * 100}%`,
                      // Title length: long titles get slightly smaller type, so all fit in two lines.
                      "--chars": hall.title.length,
                    } as CSSProperties
                  }
                >
                  <span className="hall-display-sign">
                    <span className="hall-display-name">{hall.title}</span>
                    <ArrowIcon className="hall-display-arrow rtl:-scale-x-100" />
                  </span>
                </Link>
                <span
                  aria-hidden
                  ref={(el) => {
                    labelEls.current[i] = el;
                  }}
                  className="hall-label"
                >
                  <span className="hall-label-number">{String(i + 1).padStart(2, "0")}</span>
                  <span className="hall-label-name">{hall.title}</span>
                  <ArrowIcon className="hall-label-arrow rtl:-scale-x-100" />
                </span>
              </li>
            );
          })}
        </ol>
        {strip && (
          <ol className="hall-strip">
            {halls.map((hall, i) => (
              <li key={hall.id}>
                <Link href={hall.href} draggable={false} className="hall-strip-link" onFocus={onLinkFocus(i)} onNavigate={onNavigate(i, hall.href)}>
                  <HallVisual id={hall.id} uid={`strip-${hall.id}`} className="hall-strip-emblem" />
                  <span aria-hidden className="hall-strip-number">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="hall-strip-name">{hall.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </nav>

      {/* Until the visitor first looks around: how to. Then, once turned away: the way back. */}
      <div className="hall-look hall-look-timeline">
        {!looked ? (
          lookHint && (
            <p aria-hidden className="hall-look-hint">
              <DragIcon />
              {lookHint}
            </p>
          )
        ) : (
          turned &&
          recenter && (
            <button type="button" className="hall-corner hall-recenter" onClick={() => look.current?.turnTo(0, 0)}>
              <RecenterIcon />
              {recenter}
            </button>
          )
        )}
      </div>

      {finaleOn ? (
        <div className="finale glass" role="status">
          <p className="type-tagline mx-auto text-ivory">{finale.message}</p>
          <button type="button" onClick={() => setFinaleClosed(true)} className="piece-card-btn mt-5">
            {finale.close}
          </button>
        </div>
      ) : null}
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
