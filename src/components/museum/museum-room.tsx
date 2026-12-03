"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type MouseEvent } from "react";

import { globeMotion } from "@/components/globe/globe-motion";
import { ArrowIcon } from "@/components/icons";
import { MEMORY_TOTAL, useRestored } from "@/components/memories/memory-store";
import { useYear } from "@/components/timeline/year-store";
import type { HallId } from "@/i18n/types";

import { flyInto, getPose, getRestPose, leanTowards, resetRoomCamera, subscribePose } from "./room-camera";
import { bayLinkArea, bays, landingCircle, pin, project, roomCamera, slotBoxFor, titleArea, type Bay, type Pinned } from "./room-frame";

/**
 * The 3D hall of "Explore the Museum" (ph.png), full screen under the
 * header, and what is laid onto it:
 *
 * - The canvas comes from room-runtime (usually built ahead, when the
 *   visitor pointed at a link here); this only adopts it. Under the
 *   journey's tunnel it does not draw; afterwards it draws on demand only.
 * - The title is inscribed on the balcony front above the middle display,
 *   and each display's sign and frame is a real link to its hall: HTML laid
 *   onto the 3D architecture with the same camera maths (room-frame.ts), so
 *   they stay crisp, focusable and readable by screen readers, in DOM
 *   order 1 → 5 whatever the language's direction.
 * - The journey's landing: `[data-globe-slot="dome"]` marks a point of
 *   light in the night sky above the middle display. While the tunnel
 *   opens, this reports a moving target to the journey so its Earth rises
 *   out of the tunnel, passes up through the dome and shrinks into that
 *   point, where the scene's star is (Option A). Reporting it after the
 *   landing is also what lets the journey end on time.
 */

export type HallLink = { id: HallId; title: string; href: string };

type Layout = { title: Pinned | null; links: (Pinned | null)[] };

const T = { ARRIVE: 7400, LAND: 8600 } as const;
const easeOutCubic = (x: number) => 1 - (1 - x) ** 3;
const smooth = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/**
 * Where the travelling Earth should be at the journey's landing progress
 * `k` (0 → 1, the journey's own easing): out of the tunnel's light in the
 * middle, growing as it comes towards us and rises; then up past the dome,
 * shrinking into the point of light.
 */
function earthPath(k: number, w: number, h: number) {
  const star = landingCircle(w, h);
  const big = Math.min(h * 0.1, w * 0.16);
  // In time (u), not in the journey's eased progress, which runs ahead early:
  // the rise and the fade into the sky take the whole landing.
  const u = 1 - Math.cbrt(1 - Math.min(1, Math.max(0, k)));
  const rise = smooth(0, 0.3, u);
  const away = smooth(0.25, 1, u);
  const y1 = h * 0.5 + (h * 0.34 - h * 0.5) * rise;
  const r1 = 2 * (big / 2) ** rise;
  return {
    x: w / 2,
    y: y1 + (star.y - y1) * away,
    r: r1 * (star.r / r1) ** away,
  };
}

/**
 * The target to report so that the journey, which draws its Earth from the
 * middle of the screen (2 px) towards the target by `k`, draws it on
 * earthPath: the inverse of its interpolation.
 */
function targetFor(k: number, w: number, h: number) {
  const want = earthPath(k, w, h);
  if (k >= 0.999) return want;
  const kk = Math.max(k, 0.04);
  const r = 2 * Math.max(want.r / 2, 1) ** (1 / kk);
  return {
    x: w / 2 + (want.x - w / 2) / kk,
    y: h / 2 + (want.y - h / 2) / kk,
    r: Math.min(r, 1e7),
  };
}

export function MuseumRoom({
  label,
  rtl,
  title,
  description,
  hallsLabel,
  halls,
  finale,
}: {
  label: string;
  rtl: boolean;
  title: string;
  /** The subtitle and introduction: read by screen readers, the hall itself says it to the eye. */
  description: string;
  hallsLabel: string;
  halls: HallLink[];
  /** The message once every memory is restored. */
  finale: { message: string; close: string };
}) {
  const host = useRef<HTMLDivElement>(null);
  const year = useYear();
  const router = useRouter();
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const pose = useSyncExternalStore(subscribePose, getPose, getRestPose);
  const [entering, setEntering] = useState<"fly" | "fade" | null>(null);
  const restored = useRestored();
  const [finaleClosed, setFinaleClosed] = useState(false);
  const finaleOn = restored.length >= MEMORY_TOTAL && !finaleClosed;

  // Back in the rotunda: the camera at rest. (The router keeps this page
  // alive, hidden, while the visitor is in a hall: leaving it clears the
  // flight and the gold fade, so coming back shows the rotunda again.)
  useEffect(() => {
    resetRoomCamera();
    return () => {
      resetRoomCamera();
      setEntering(null);
    };
  }, []);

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

  /**
   * Entering a hall (reference/DESIGN.md §4.3): the camera flies through the
   * display (1.2s), the screen fades to gold, then the hall opens. With
   * reduced motion: the gold fade only. A new tab or window (modifier keys,
   * middle click) is left to the browser.
   */
  const enter = (e: MouseEvent<HTMLAnchorElement>, bay: Bay, href: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (entering) return;
    router.prefetch(href);
    const go = () => {
      setEntering("fade");
      window.setTimeout(() => {
        document.documentElement.dataset.enter = "gold";
        router.push(href);
      }, 380);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      go();
      return;
    }
    setEntering("fly");
    flyInto(bay, go);
    // The flight needs frames: the hall draws on demand.
    void import("./room-runtime").then(({ setRoomLoop }) => setRoomLoop("demand", true));
  };

  // The hall's size: everything laid onto it follows.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The canvas.
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let release: (() => void) | undefined;
    let stop = () => {};
    let cancelled = false;
    void import("./room-runtime").then(({ adoptRoom, setRoomLoop, probeRoom }) => {
      if (cancelled) return;
      release = adoptRoom(el, rtl);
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
      stop();
      release?.();
    };
  }, [rtl]);

  // The journey's landing (see above). Only while a journey is running.
  useEffect(() => {
    const html = document.documentElement;
    let raf = 0;
    let arriveAt = -1;
    const report = () => {
      raf = 0;
      const phase = html.dataset.journey;
      if (!phase) {
        arriveAt = -1;
        return;
      }
      if (phase === "arrive") {
        const now = performance.now();
        if (arriveAt < 0) arriveAt = now;
        const w = window.innerWidth;
        const h = window.innerHeight;
        const landed = !("journeyDome" in html.dataset);
        const k = landed ? 1 : easeOutCubic(Math.min(1, (now - arriveAt) / (T.LAND - T.ARRIVE)));
        // Landed: exactly on the scene's star, wherever the hall sits.
        const box = host.current?.getBoundingClientRect();
        let target = targetFor(k, w, h);
        if (k >= 1 && box) {
          const star = landingCircle(box.width, box.height);
          target = { x: box.left + star.x, y: box.top + star.y, r: star.r };
        }
        globeMotion.screens.dome = { ...target, at: now };
      }
      raf = requestAnimationFrame(report);
    };
    const watch = () => {
      if (html.dataset.journey === "arrive" && arriveAt < 0) arriveAt = performance.now();
      if (html.dataset.journey && !raf) raf = requestAnimationFrame(report);
    };
    watch();
    const observer = new MutationObserver(watch);
    observer.observe(html, { attributes: true, attributeFilter: ["data-journey"] });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
    };
  }, []);

  let layout: Layout | null = null;
  let slot: ReturnType<typeof slotBoxFor> | null = null;
  let floorYear: { x: number; y: number } | null = null;
  if (size && size.w > 0 && size.h > 0) {
    // The same view as the scene's camera, lean included.
    const base = roomCamera(size.w, size.h);
    const cam = { ...base, z: base.z - pose.forward, yaw: pose.yaw };
    const t = titleArea();
    const list = bays(rtl);
    layout = {
      title: pin(cam, size.w, size.h, t.corners, t.aspect),
      links: list.map((bay) => {
        const area = bayLinkArea(bay);
        return pin(cam, size.w, size.h, area.corners, area.aspect);
      }),
    };
    slot = slotBoxFor(landingCircle(size.w, size.h));
    // The year stands just above the gold circle in the middle of the floor;
    // on a portrait phone the visitor stands in it, so it rises into view.
    const p = project(cam, size.w, size.h, [0, 0.6, 0]);
    floorYear = { x: size.w / 2, y: Math.min(p ? p.y : Infinity, size.h - (size.w < size.h ? 240 : 190)) };
  }
  const bayList = bays(rtl);
  const signs = bayList.map((bay) => bayLinkArea(bay).sign);

  const placed = (p: Pinned | null | undefined): CSSProperties =>
    p ? { width: p.width, height: p.height, transform: p.transform, "--w": `${p.width}px` } as CSSProperties : {};

  return (
    <div className={`absolute inset-x-0 top-0 h-svh overflow-hidden ${entering ? "museum-flying" : ""}`}>
      <div ref={host} role="img" aria-label={label} className="museum-room absolute inset-0" />
      {slot && (
        <div
          aria-hidden
          data-globe-slot="dome"
          className="pointer-events-none absolute"
          style={{ left: slot.left, top: slot.top, width: slot.width, height: slot.height }}
        />
      )}

      {floorYear && (
        <p aria-hidden className="floor-year type-display-l" style={{ left: floorYear.x, top: floorYear.y }}>
          {year}
        </p>
      )}

      <h1
        id="hall-title"
        tabIndex={-1}
        className="hall-inscription outline-none"
        data-placed={layout?.title ? "" : undefined}
        style={placed(layout?.title)}
      >
        <span>{title}</span>
      </h1>
      <p className="sr-only">{description}</p>

      <nav aria-label={hallsLabel}>
        <ol>
          {halls.map((hall, i) => {
            const p = layout?.links[i];
            const sign = signs[i];
            return (
              <li key={hall.id}>
                <Link
                  href={hall.href}
                  onClick={(e) => enter(e, bayList[i], hall.href)}
                  onPointerEnter={() => leanTowards(bayList[i])}
                  onPointerLeave={() => leanTowards(null)}
                  onFocus={() => leanTowards(bayList[i])}
                  onBlur={() => leanTowards(null)}
                  className="hall-display"
                  data-placed={p ? "" : undefined}
                  style={{
                    ...placed(p),
                    "--sign-left": `${sign.left * 100}%`,
                    "--sign-width": `${sign.width * 100}%`,
                    "--sign-top": `${sign.top * 100}%`,
                    "--sign-height": `${sign.height * 100}%`,
                  } as CSSProperties}
                >
                  <span className="hall-display-sign">
                    <span className="hall-display-name">{hall.title}</span>
                    <ArrowIcon className="hall-display-arrow rtl:-scale-x-100" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
      </nav>

      {finaleOn ? (
        <div className="finale glass" role="status">
          <p className="type-tagline mx-auto text-ivory">{finale.message}</p>
          <button type="button" onClick={() => setFinaleClosed(true)} className="piece-card-btn mt-5">
            {finale.close}
          </button>
        </div>
      ) : null}

      {/* The gold fade into a hall. */}
      <div aria-hidden className="room-fly-fade" data-on={entering === "fade" ? "" : undefined} />
    </div>
  );
}
