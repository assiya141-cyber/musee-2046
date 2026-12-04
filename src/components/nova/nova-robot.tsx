"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import { useRestored } from "@/components/memories/memory-store";
import type { Locale } from "@/i18n/config";

import { novaTexts } from "./i18n";
import type { NovaCue } from "./nova-model";
import { NovaPanel, type NovaActions, type NovaAsked, type NovaScreen } from "./nova-panel";
import { covers, findSpot, obstacles, overSpot, PANEL_MIN, type NovaPanelSpot, type NovaSpot } from "./nova-placement";
import { novaStore } from "./nova-store";
import { hadUserGesture, speak, stopSpeaking, voiceSupported } from "./nova-voice";
import type { NovaHall, NovaPlace } from "./types";

const NovaCanvas = dynamic(() => import("./nova-canvas"), { ssr: false });

/** idle: ready to read aloud · speaking · unavailable: no voice for this language here · none: no speech in this browser. */
type Voice = "idle" | "speaking" | "unavailable" | "none";

/** Never wait longer than this for the journey or the walk-in to end (if one of them stalls). */
const ARRIVE_AT_LATEST_MS = 6000;
/** How often she checks that she still covers nothing (displays turn, pieces pass, cards open). */
const CHECK_MS = 800;

/**
 * Her spot, where her panel goes over the page when it has no room, and her
 * layer's corner and height (the window, or a room's stage), to turn the
 * window's coordinates into her layer's.
 */
type Layout = { spot: NovaSpot; over: NovaPanelSpot; ox: number; oy: number; height: number; need: number };
const same = (a: Layout | null, b: Layout) => JSON.stringify(a) === JSON.stringify(b);

/**
 * NOVA, the museum's guide: in the main hall, in every hall's room and in
 * every hall's gallery of pieces.
 *
 * Where she stands is measured (nova-placement.ts): never over a display,
 * a stele, a piece, a card, the timeline or a control. As the page changes
 * she stays where she is while it stays free, and moves (or becomes her
 * small round button) when it no longer is. Her panel opens by itself only
 * where it has room; if the visitor opens it where there is none, it goes
 * over the page until they close it or move on.
 *
 * She arrives once the journey and the walk into a room are over
 * (html[data-journey] and .hall-stage[data-entering] gone: read only). Her
 * panel holds one scene at a time (nova-panel.tsx); she presents each hall
 * from its approved texts, and invents nothing. She leads to what the team
 * built: the guided tour (/visite), the halls' own pages, the pieces (through
 * the gallery's own buttons). She reads the memories of the future restored
 * so far (the team's store), and never writes them.
 *
 * She reads her scenes aloud (nova-voice.ts) unless the visitor stopped her
 * voice. Closing her panel lasts from page to page; Escape closes it too.
 */
export function NovaRobot({ locale, place, halls }: { locale: Locale; place: NovaPlace; halls: NovaHall[] }) {
  const t = novaTexts[locale];
  const rtl = locale === "ar";
  const hallId = place.kind === "hall" ? place.id : null;
  /** In a room she stays on its stage (the text version below scrolls under nothing); elsewhere on the window. */
  const anchor = place.kind === "hall" && place.route === "room" ? "stage" : "window";
  const router = useRouter();
  const restored = useRestored();

  const host = useRef<HTMLDivElement>(null);
  const dock = useRef<HTMLDivElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  const [arrived, setArrived] = useState(false);
  const [open, setOpen] = useState(false);
  const [layout, setLayout] = useState<Layout | null>(null);
  /** The visitor opened her panel where it had no room: over the page, until they close it or move on. */
  const [forced, setForced] = useState(false);
  const [screen, setScreen] = useState<NovaScreen | null>(null);
  const [voice, setVoice] = useState<Voice>("none");
  const [reduced, setReduced] = useState(false);
  /** Said to screen readers when she arrives by herself (her name and her first scene). */
  const [announce, setAnnounce] = useState("");
  /** Her local AI (Ollama) is running: she takes questions (api/nova). */
  const [ai, setAi] = useState(false);
  const [asked, setAsked] = useState<NovaAsked | null>(null);
  const asking = useRef<AbortController | null>(null);

  const layoutRef = useRef<Layout | null>(null);
  /** The height her panel needs for this scene: its top line, its choices, and three lines of her words. */
  const needRef = useRef(PANEL_MIN);
  const forcedRef = useRef(false);
  const openRef = useRef(false);
  useEffect(() => {
    forcedRef.current = forced;
    openRef.current = open;
  }, [forced, open]);

  /** Her panel opened by itself (not asked for): the visitor's first gesture closes it. */
  const byHerself = useRef(false);

  /** After the next render: read the scene aloud, and move the focus to it (or back to her). */
  const speakNext = useRef(false);
  const focusNext = useRef<"scene" | "dock" | null>(null);
  /** Each reading has a number: only the latest one may report its end. */
  const reading = useRef(0);

  // Draws NOVA once more (her canvas draws on demand under reduced motion).
  const draw = useRef<(() => void) | undefined>(undefined);
  const register = useCallback((fn: (() => void) | undefined) => {
    draw.current = fn;
  }, []);
  const cue = useRef<NovaCue>({
    look: null,
    presenting: false,
    lookAt: 0,
    rect: null,
    inward: rtl ? 1 : -1,
    appear: Number.POSITIVE_INFINITY,
    wave: [0, 0],
    talk: [0, 0],
    happy: [0, 0],
    hop: Number.NEGATIVE_INFINITY,
    face: [0, 0],
  });
  /** The display she is presenting from her panel: her look comes back to it. */
  const pinned = useRef<Element | null>(null);

  /** Reads the scene on show aloud; `voice` follows the reading to its end. */
  const say = useCallback(async () => {
    const text = message.current?.innerText.replace(/\s+/g, " ").trim();
    if (!text || !voiceSupported()) return;
    const id = ++reading.current;
    let ended = false;
    // After a click the browser allows speech: show "Stop" at once, as an online voice can take a few seconds to start.
    if (hadUserGesture()) setVoice("speaking");
    const outcome = await speak(text, t.voice.lang, () => {
      ended = true;
      if (reading.current === id) setVoice("idle");
    });
    if (reading.current !== id) return;
    if (outcome === "unsupported") setVoice("unavailable");
    else if (outcome === "blocked") setVoice("idle");
    else if (!ended) setVoice("speaking");
  }, [t.voice.lang]);

  const silence = useCallback(() => {
    reading.current++;
    stopSpeaking();
    setVoice((v) => (v === "speaking" ? "idle" : v));
  }, []);

  /** Her body moves as she speaks: a short talk, a smile. */
  const animateTalk = useCallback(() => {
    const now = performance.now();
    const c = cue.current;
    const length = message.current?.innerText.length ?? 80;
    c.talk = [now + 100, now + 100 + Math.min(4500, 600 + length * 18)];
    c.happy = [now, now + 1400];
    draw.current?.();
  }, []);

  /** Looks at a display, and presents it with her arm. */
  const lookAtDisplay = useCallback((el: Element) => {
    const r = el.getBoundingClientRect();
    const c = cue.current;
    c.look = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    c.presenting = true;
    c.lookAt = performance.now();
    draw.current?.();
  }, []);

  /**
   * Measures the page and finds her spot. She keeps the one she has while
   * it covers nothing (`again`: measure afresh, after a resize).
   */
  const fit = useCallback(
    (again = false): NovaSpot | null => {
      const el = host.current;
      if (!el) return null;
      // On a room's stage: only when the stage is in view (its text version scrolls below).
      if (anchor === "stage" && window.scrollY > 4) return layoutRef.current?.spot ?? null;
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const shown = el.querySelector<HTMLElement>(".nova-panel");
      if (shown) {
        const part = (selector: string) => shown.querySelector<HTMLElement>(selector)?.offsetHeight ?? 0;
        needRef.current = Math.round(part(".nova-panel-head") + part(".nova-choices") + 4.5 * rem);
      }
      /** Keeps her spot; only what her panel needs may have changed. */
      const keep = (spot: NovaSpot) => {
        const kept = layoutRef.current;
        if (kept && kept.need !== needRef.current) {
          layoutRef.current = { ...kept, need: needRef.current };
          setLayout(layoutRef.current);
        }
        return spot;
      };
      const rects = obstacles(el);
      const current = layoutRef.current?.spot ?? null;
      if (current && !again) {
        if (forcedRef.current) return keep(current);
        const box = dock.current?.getBoundingClientRect();
        const panel = shown?.getBoundingClientRect();
        const free = (!box || covers(box, rects) === 0) && (!panel || covers(panel, rects) === 0);
        if (free && current.dock.mode === "robot") return keep(current);
      }
      const robotH = Math.round(Math.min(7 * rem, Math.max(5.5 * rem, window.innerHeight * 0.14)));
      const panelWidth = 23 * rem;
      const next = findSpot({
        rects,
        rtl,
        robot: { w: Math.round(robotH * 0.75), h: robotH },
        button: { w: 3 * rem, h: 3 * rem },
        panelWidth,
      });
      // Her button keeps its place while it is free, unless the robot now fits.
      if (current && !again && current.dock.mode === "button" && next.dock.mode === "button") {
        const box = dock.current?.getBoundingClientRect();
        if (box && covers(box, rects) === 0) return keep(current);
      }
      const origin = el.getBoundingClientRect();
      const header = Math.max(0, ...[...document.querySelectorAll("header:not(.hall-intro), .d1-local")].map((h) => h.getBoundingClientRect().bottom));
      const layout: Layout = {
        spot: next,
        over: overSpot(next.dock, panelWidth, header + 8, rects, needRef.current),
        ox: origin.left,
        oy: origin.top,
        height: origin.height,
        need: needRef.current,
      };
      if (!same(layoutRef.current, layout)) {
        layoutRef.current = layout;
        setLayout(layout);
      }
      return next;
    },
    [anchor, rtl],
  );

  // Is her local AI running? Asked once per page; without it she stays the scripted guide.
  useEffect(() => {
    const request = new AbortController();
    fetch("/api/nova", { signal: request.signal, cache: "no-store" })
      .then((res) => (res.ok ? res.json() : { available: false }))
      .then((data: { available?: boolean }) => setAi(data.available === true))
      .catch(() => {});
    return () => {
      request.abort();
      asking.current?.abort();
    };
  }, []);

  // Her answer arrives: she reads it aloud (unless her voice was stopped).
  useEffect(() => {
    if ((asked?.status !== "done" && asked?.status !== "unknown") || !speakNext.current) return;
    speakNext.current = false;
    animateTalk();
    void say();
  }, [asked, animateTalk, say]);

  // Reduced motion, followed live.
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  // Wait for the journey and the walk-in to end, then a beat, then arrive.
  useEffect(() => {
    const html = document.documentElement;
    let done = false;
    let timer = 0;
    let redrawTimer = 0;
    let announceTimer = 0;
    const busy = () => html.hasAttribute("data-journey") || document.querySelector(".hall-stage[data-entering]") !== null;

    const arrive = () => {
      if (done) return;
      done = true;
      observer.disconnect();
      window.clearTimeout(latest);
      timer = window.setTimeout(() => {
        const first = !hallId && !novaStore.welcomed();
        const followed = novaStore.takeFollow();
        if (first) novaStore.setWelcomed();
        const found = fit(true);
        // Her panel opens by itself only on a wide landscape screen, where it has room, and not once the
        // visitor has closed it (the team's rule for her welcome); elsewhere she arrives, and a touch opens it.
        const wide = window.matchMedia("(min-width: 48rem) and (orientation: landscape)").matches;
        const show = wide && (first || !novaStore.minimised()) && (found?.panel?.room ?? 0) >= PANEL_MIN;

        if (voiceSupported()) setVoice("idle");
        setScreen(hallId ? { kind: "here", chosen: followed } : { kind: "home", first });
        byHerself.current = show;
        setOpen(show);
        setArrived(true);

        // She rises, waves, and turns to the visitor (fully, the first time).
        const now = performance.now() + 150;
        const c = cue.current;
        c.appear = now;
        c.wave = [now + 900, now + 900 + 1900];
        c.happy = [now + 900, now + 3400];
        if (first) c.face = [now + 500, now + 5200];
        // Under reduced motion she draws on demand: once more when she turns back.
        redrawTimer = window.setTimeout(() => draw.current?.(), 5300);
        if (!show) return;
        // Once her panel is drawn: who has appeared, and what she says first.
        announceTimer = window.setTimeout(() => setAnnounce(`${t.label}. ${heading.current?.textContent ?? ""}`), 600);
        // She speaks when she has something new to say: her introduction, a hall, a link of hers followed.
        speakNext.current = !novaStore.voiceOff() && hadUserGesture() && (first || followed || hallId !== null);
      }, 350);
    };

    const observer = new MutationObserver(() => {
      if (!busy()) arrive();
    });
    observer.observe(html, { attributes: true, subtree: true, attributeFilter: ["data-journey", "data-entering"] });
    const latest = window.setTimeout(arrive, ARRIVE_AT_LATEST_MS);
    if (!busy()) arrive();

    return () => {
      observer.disconnect();
      window.clearTimeout(latest);
      window.clearTimeout(timer);
      window.clearTimeout(redrawTimer);
      window.clearTimeout(announceTimer);
      silence();
    };
  }, [hallId, fit, silence, t.label]);

  // She keeps out of the way: checked often, and as soon as the visitor resizes, scrolls, drags or types.
  useEffect(() => {
    if (!arrived) return;
    let later = 0;
    const check = (again: boolean) => {
      const next = fit(again);
      if (!openRef.current || forcedRef.current || !next || (next.panel?.room ?? 0) >= needRef.current) return;
      // No room left for her panel (a card opened, pieces came by, the visitor walked on): it steps
      // aside; one the visitor opened and is reading in place goes over the page instead.
      if (byHerself.current || again) setOpen(false);
      else setForced(true);
    };
    const moved = () => {
      // The visitor moves on: a panel opened over the page goes back to its own room, or closes.
      if (forcedRef.current) setForced(false);
      forcedRef.current = false;
      window.clearTimeout(later);
      later = window.setTimeout(() => check(true), 250);
    };
    const soon = () => {
      window.clearTimeout(later);
      later = window.setTimeout(() => check(false), 450);
    };
    const tick = window.setInterval(() => {
      if (!document.hidden) check(false);
    }, CHECK_MS);
    window.addEventListener("resize", moved);
    window.addEventListener("scroll", moved, { passive: true });
    document.addEventListener("pointerup", soon);
    document.addEventListener("keyup", soon);
    return () => {
      window.clearTimeout(later);
      window.clearInterval(tick);
      window.removeEventListener("resize", moved);
      window.removeEventListener("scroll", moved);
      document.removeEventListener("pointerup", soon);
      document.removeEventListener("keyup", soon);
    };
  }, [arrived, fit]);

  // Opened by herself, her panel closes at the visitor's first gesture in the museum (a press outside
  // NOVA, the wheel, an arrow key), so it never stays in their way (the team's rule for her welcome).
  // Escape closes it too, as always. Opened by the visitor, it stays until they close it.
  useEffect(() => {
    if (!open || !byHerself.current) return;
    const stepAside = () => {
      // Taken up by the visitor in the meantime: it stays.
      if (!byHerself.current) return;
      byHerself.current = false;
      silence();
      setOpen(false);
    };
    // A touch or a key inside her panel: the visitor takes it up, and it is theirs from then on.
    const inside = (e: Event) => host.current?.contains(e.target as Node | null) ?? false;
    const onKey = (e: KeyboardEvent) => {
      if (inside(e)) byHerself.current = false;
      else if (e.key.startsWith("Arrow")) stepAside();
    };
    const onPointer = (e: PointerEvent) => {
      if (inside(e)) byHerself.current = false;
      else stepAside();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("wheel", stepAside, { passive: true });
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("wheel", stepAside);
    };
  }, [open, silence]);

  // A new scene (or her panel opened): she talks, takes the focus if the visitor asked, reads it aloud.
  useEffect(() => {
    if (!screen) return;
    if (focusNext.current === "dock") dock.current?.querySelector("button")?.focus();
    if (!open) {
      focusNext.current = null;
      return;
    }
    animateTalk();
    // Asking: straight to the question field; elsewhere, to the scene's title.
    if (focusNext.current === "scene") (screen.kind === "ask" ? document.getElementById("nova-question") : heading.current)?.focus({ preventScroll: true });
    focusNext.current = null;
    if (speakNext.current) {
      speakNext.current = false;
      void say();
    }
  }, [screen, open, animateTalk, say]);

  // In the main hall: the display of the hall she presents lights up, and she points at it.
  const presented = hallId || !open || screen?.kind !== "hall" ? null : halls.find((h) => h.id === screen.id)?.href;
  useEffect(() => {
    if (!presented) return;
    const el = [...document.querySelectorAll(".hall-display")].find((a) => a.getAttribute("href") === presented);
    if (!el) return;
    const c = cue.current;
    el.setAttribute("data-nova", "");
    pinned.current = el;
    lookAtDisplay(el);
    return () => {
      el.removeAttribute("data-nova");
      pinned.current = null;
      c.presenting = false;
      c.look = null;
      draw.current?.();
    };
  }, [presented, lookAtDisplay]);

  // Where she is on screen (to aim her look).
  useEffect(() => {
    const el = dock.current;
    if (!el) return;
    const measure = () => {
      cue.current.rect = el.getBoundingClientRect();
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, { passive: true });
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure);
    };
  }, [layout]);

  // What the visitor points at or focuses: a display (she presents it), or the cursor.
  useEffect(() => {
    const c = cue.current;
    const display = (target: EventTarget | null) => (target instanceof Element ? target.closest(".hall-display") : null);
    const leave = () => {
      if (pinned.current) return lookAtDisplay(pinned.current);
      c.presenting = false;
      c.look = null;
      draw.current?.();
    };
    const over = (e: PointerEvent) => {
      const el = display(e.target);
      if (el) lookAtDisplay(el);
      else if (c.presenting) leave();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || c.presenting) return;
      c.look = { x: e.clientX, y: e.clientY };
      c.lookAt = performance.now();
    };
    const focus = (e: FocusEvent) => {
      const el = display(e.target);
      if (el) lookAtDisplay(el);
    };
    const blur = (e: FocusEvent) => {
      if (display(e.target)) leave();
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("focusin", focus);
    document.addEventListener("focusout", blur);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointermove", move);
      document.removeEventListener("focusin", focus);
      document.removeEventListener("focusout", blur);
    };
  }, [lookAtDisplay]);

  const close = () => {
    silence();
    novaStore.setMinimised(true);
    focusNext.current = "dock";
    setForced(false);
    setOpen(false);
  };

  const actions: NovaActions = {
    go: (next) => {
      silence();
      speakNext.current = !novaStore.voiceOff();
      focusNext.current = "scene";
      setScreen(next);
    },
    enter: (href) => {
      silence();
      novaStore.setFollow();
      // Through the display itself: the visitor walks up to it and in (museum-room.tsx).
      const display = [...document.querySelectorAll<HTMLAnchorElement>(".hall-display")].find((a) => a.getAttribute("href") === href);
      if (display) display.click();
      else router.push(href);
    },
    openPiece: (index) => {
      silence();
      // The gallery's own button for the piece: it walks there and opens its card (and restores a memory).
      const twin = document.querySelectorAll<HTMLButtonElement>(".piece-twin")[index];
      setForced(false);
      setOpen(false);
      twin?.click();
    },
    follow: () => {
      silence();
      novaStore.setFollow();
    },
    close,
    ask: (question) => {
      silence();
      asking.current?.abort();
      const request = new AbortController();
      asking.current = request;
      setAsked({ question, status: "thinking" });
      fetch("/api/nova", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, hall: hallId, question }),
        signal: request.signal,
      })
        .then((res) => res.json() as Promise<{ answer?: string; future?: string; found?: boolean }>)
        .then(({ answer, future, found }) => {
          if (found !== false && !answer) throw new Error("no answer");
          speakNext.current = !novaStore.voiceOff();
          setAsked(found === false ? { question, status: "unknown" } : { question, status: "done", answer, future });
        })
        .catch(() => {
          if (!request.signal.aborted) setAsked({ question, status: "error" });
        });
    },
  };

  const openPanel = () => {
    byHerself.current = false;
    novaStore.setMinimised(false);
    const found = fit(true);
    setForced((found?.panel?.room ?? 0) < needRef.current);
    const now = performance.now() + 100;
    const c = cue.current;
    c.wave = [now + 300, now + 300 + 1900];
    c.happy = [now + 300, now + 2200];
    speakNext.current = !novaStore.voiceOff();
    focusNext.current = "scene";
    setOpen(true);
  };

  // Greeting her (the button over her body, panel open): she waves and says her scene again.
  const greet = () => {
    const now = performance.now();
    const c = cue.current;
    c.wave = [now, now + 1900];
    c.happy = [now, now + 2300];
    c.hop = now;
    c.face = [now, now + 2600];
    animateTalk();
    novaStore.setVoiceOff(false);
    void say();
    window.setTimeout(() => draw.current?.(), 2700);
  };

  // Listen / stop: a click, so speech is always allowed here.
  const toggleVoice = () => {
    if (voice === "speaking") {
      silence();
      novaStore.setVoiceOff(true);
    } else {
      novaStore.setVoiceOff(false);
      animateTalk();
      void say();
    }
  };

  const voiceLabel = voice === "speaking" ? t.voice.stop : t.voice.listen;
  const voiceControl =
    voice === "idle" || voice === "speaking" ? (
      <button
        type="button"
        className="nova-icon-button"
        data-active={voice === "speaking" ? "" : undefined}
        aria-label={voiceLabel}
        title={voiceLabel}
        onClick={toggleVoice}
      >
        <SoundIcon off={voice !== "speaking"} />
      </button>
    ) : null;
  const voiceNote = voice === "unavailable" ? <p>{t.voice.unavailable}</p> : null;

  // Her place, from the window's coordinates to her layer's (the window itself, or the room's stage).
  const d = layout?.spot.dock;
  const dockStyle: CSSProperties | undefined = layout && d ? { left: d.x - layout.ox, top: d.y - layout.oy, width: d.w, height: d.h } : undefined;
  const inRoom = layout?.spot.panel && layout.spot.panel.room >= layout.need ? layout.spot.panel : null;
  const panelSpot = layout ? (forced || !inRoom ? layout.over : inRoom) : null;
  const panelStyle: CSSProperties | undefined =
    layout && panelSpot
      ? {
          left: panelSpot.x - layout.ox,
          width: panelSpot.width,
          maxHeight: panelSpot.room,
          ...(panelSpot.anchor === "top" ? { top: panelSpot.y - layout.oy } : { bottom: layout.height - (panelSpot.y - layout.oy) }),
        }
      : undefined;
  const shown = arrived && layout !== null;

  return (
    <div ref={host} className="nova" data-anchor={anchor}>
      {shown && d && (
        <div ref={dock} className="nova-dock" data-mode={d.mode} style={dockStyle}>
          {d.mode === "robot" ? (
            <>
              <NovaCanvas cue={cue} reduced={reduced} register={register} />
              <button
                type="button"
                className="nova-hit"
                aria-label={open ? t.greet : t.open}
                aria-expanded={open}
                aria-controls={open ? "nova-panel" : undefined}
                onClick={open ? greet : openPanel}
              />
            </>
          ) : (
            <button
              type="button"
              className="nova-pill"
              aria-label={open ? t.close : t.open}
              aria-expanded={open}
              aria-controls={open ? "nova-panel" : undefined}
              onClick={open ? close : openPanel}
            >
              <NovaFace />
            </button>
          )}
        </div>
      )}
      {shown && open && screen && (
        <NovaPanel
          t={t}
          locale={locale}
          place={place}
          halls={halls}
          restored={restored}
          screen={screen}
          actions={actions}
          message={message}
          heading={heading}
          voice={voiceControl}
          note={voiceNote}
          style={panelStyle}
          over={panelSpot !== inRoom}
          ai={ai}
          asked={asked}
        />
      )}
      <p className="sr-only" aria-live="polite">
        {announce}
      </p>
    </div>
  );
}

function SoundIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[1.1em] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      {off ? <path d="M15.5 9a4 4 0 0 1 0 6" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
    </svg>
  );
}

/** NOVA's face, small: her round head, her dark visor and her two blue eyes. */
function NovaFace() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className="nova-pill-face">
      <circle cx="16" cy="16" r="14" fill="#f5f5f7" />
      <rect x="6.5" y="10" width="19" height="12" rx="6" fill="#111111" />
      <rect x="10.5" y="14" width="3.6" height="4" rx="1.8" fill="#2997ff" />
      <rect x="17.9" y="14" width="3.6" height="4" rx="1.8" fill="#2997ff" />
    </svg>
  );
}
