"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import type { Locale } from "@/i18n/config";

import { novaTexts } from "./i18n";
import type { NovaCue } from "./nova-model";
import { NovaPanel, type NovaActions, type NovaScreen } from "./nova-panel";
import { novaStore } from "./nova-store";
import { hadUserGesture, speak, stopSpeaking, voiceSupported } from "./nova-voice";
import type { NovaHall, NovaPlace } from "./types";

const NovaCanvas = dynamic(() => import("./nova-canvas"), { ssr: false });

/** idle: ready to read aloud · speaking · unavailable: no voice for this language here · none: no speech in this browser. */
type Voice = "idle" | "speaking" | "unavailable" | "none";

/** Never wait longer than this for the journey or the walk-in to end (if one of them stalls). */
const ARRIVE_AT_LATEST_MS = 6000;

/**
 * NOVA, the museum's guide, in the lower inline-end corner of the main hall
 * and of every hall's room: over the floor, clear of the displays and of
 * the controls.
 *
 * She arrives once the journey and the walk into a room are over
 * (html[data-journey] and .hall-stage[data-entering] gone: read only), so
 * her canvas is never built during them. She rises into view, waves, and
 * her panel opens beside her: one scene at a time (nova-panel.tsx), with a
 * few choices — explore the museum, the guided tour, choose a hall. She
 * knows where the visitor stands (`place`) and presents that hall from
 * its approved texts; she invents nothing.
 *
 * She reads her scenes aloud (nova-voice.ts) unless the visitor stopped her
 * voice; "Listen" reads the scene again. She can be minimised to a small
 * button and stays so from page to page; Escape minimises her too. What she
 * remembers lasts for the visit only (nova-store.ts).
 *
 * In the main hall she looks at the display the visitor points at or
 * reaches with the keyboard, and at the one she is presenting (lit as if
 * hovered). Everything she offers stays reachable without her.
 */
export function NovaRobot({
  locale,
  place,
  halls,
  rotundaHref,
}: {
  locale: Locale;
  place: NovaPlace;
  halls: NovaHall[];
  /** The main hall's page (/[lang]/collections). */
  rotundaHref: string;
}) {
  const t = novaTexts[locale];
  const rtl = locale === "ar";
  const hallId = place.kind === "hall" ? place.id : null;
  const router = useRouter();

  const host = useRef<HTMLDivElement>(null);
  const message = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const pill = useRef<HTMLButtonElement>(null);

  const [arrived, setArrived] = useState(false);
  const [minimised, setMinimised] = useState(false);
  const [screen, setScreen] = useState<NovaScreen | null>(null);
  const [voice, setVoice] = useState<Voice>("none");
  const [reduced, setReduced] = useState(false);
  /** Said to screen readers when she arrives by herself (her name and her first scene). */
  const [announce, setAnnounce] = useState("");

  /** After the next render: read the scene aloud, and move the focus to it (or to the small button). */
  const speakNext = useRef(false);
  const focusNext = useRef<"scene" | "pill" | null>(null);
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
        let tour = novaStore.tour();
        // During the tour, the hall the visitor walked into is the current step.
        if (hallId && tour !== null) {
          tour = Math.max(0, halls.findIndex((h) => h.id === hallId));
          novaStore.setTour(tour);
        }
        if (first) novaStore.setWelcomed();
        const small = novaStore.minimised() && !first;

        if (voiceSupported()) setVoice("idle");
        setMinimised(small);
        setScreen(tour !== null ? { kind: "tour", step: tour } : hallId ? { kind: "here", chosen: followed } : { kind: "home", first });
        setArrived(true);
        if (small) return;
        // Once her panel is drawn: who has appeared, and what she says first.
        announceTimer = window.setTimeout(() => setAnnounce(`${t.label}. ${heading.current?.textContent ?? ""}`), 600);

        // She rises, waves, and turns to the visitor (fully, the first time).
        const now = performance.now() + 150;
        const c = cue.current;
        c.appear = now;
        c.wave = [now + 900, now + 900 + 1900];
        c.happy = [now + 900, now + 3400];
        if (first) c.face = [now + 500, now + 5200];
        // Under reduced motion she draws on demand: once more when she turns back.
        redrawTimer = window.setTimeout(() => draw.current?.(), 5300);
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
  }, [hallId, halls, silence, t.label]);

  // A new scene (or NOVA back from minimised): she talks, takes the focus if the visitor asked, reads it aloud.
  useEffect(() => {
    if (!screen) return;
    if (focusNext.current === "pill") pill.current?.focus();
    if (minimised) {
      focusNext.current = null;
      return;
    }
    animateTalk();
    if (focusNext.current === "scene") heading.current?.focus({ preventScroll: true });
    focusNext.current = null;
    if (speakNext.current) {
      speakNext.current = false;
      void say();
    }
  }, [screen, minimised, animateTalk, say]);

  // In the main hall: the display of the hall she presents lights up, and she points at it.
  const presented =
    hallId || minimised || !screen
      ? null
      : screen.kind === "hall"
        ? halls.find((h) => h.id === screen.id)?.href
        : screen.kind === "tour"
          ? halls[Math.min(screen.step, halls.length - 1)]?.href
          : null;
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

  // In the main hall her panel never covers a hall's entrance (nor the title above them): on wide
  // screens it stays on the floor, below the displays; on upright screens, where the floor is too
  // small, it goes up under the dome, between the header and the title. Measured when the view or
  // the window changes; past the room it has, the panel scrolls inside.
  const panelShown = arrived && !minimised && screen !== null;
  useEffect(() => {
    if (hallId || !panelShown) return;
    let timer = 0;
    const fit = () => {
      const panel = host.current?.querySelector<HTMLElement>(".nova-panel");
      const nova = host.current;
      if (!panel || !nova) return;
      panel.style.maxHeight = panel.style.top = panel.style.bottom = "";
      panel.removeAttribute("data-dome");
      const displays = [...document.querySelectorAll(".hall-display[data-placed]")].map((d) => d.getBoundingClientRect());
      const box = panel.getBoundingClientRect();

      if (window.matchMedia("(orientation: portrait)").matches) {
        const title = document.querySelector(".hall-inscription")?.getBoundingClientRect();
        const below = [...displays, ...(title ? [title] : [])].filter((r) => r.right > 0 && r.left < window.innerWidth && r.bottom > 0);
        if (!below.length) return;
        const top = (document.querySelector("header")?.getBoundingClientRect().bottom ?? 0) + 10;
        const room = Math.min(...below.map((r) => r.top)) - 10 - top;
        if (room < 140) return;
        panel.setAttribute("data-dome", "");
        panel.style.top = `${top - nova.getBoundingClientRect().top}px`;
        panel.style.bottom = "auto";
        panel.style.maxHeight = `${room}px`;
        return;
      }

      const above = displays.filter((r) => r.right > box.left && r.left < box.right && r.bottom < box.bottom);
      if (!above.length) return;
      const floor = Math.max(...above.map((r) => r.bottom));
      panel.style.maxHeight = `${Math.max(box.bottom - floor - 12, 140)}px`;
    };
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(fit, 450);
    };
    fit();
    window.addEventListener("resize", later);
    document.addEventListener("pointerup", later);
    document.addEventListener("keyup", later);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("resize", later);
      document.removeEventListener("pointerup", later);
      document.removeEventListener("keyup", later);
    };
  }, [hallId, panelShown, screen]);

  // Where she is on screen (to aim her look).
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const measure = () => {
      cue.current.rect = el.getBoundingClientRect();
    };
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      resize.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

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

  const actions: NovaActions = {
    go: (next) => {
      silence();
      speakNext.current = !novaStore.voiceOff();
      focusNext.current = "scene";
      setScreen(next);
    },
    setTour: (step) => {
      novaStore.setTour(step);
      if (step !== null) actions.go({ kind: "tour", step });
    },
    enter: (href) => {
      silence();
      novaStore.setFollow();
      // Through the display itself: the visitor walks up to it and in (museum-room.tsx).
      const display = [...document.querySelectorAll<HTMLAnchorElement>(".hall-display")].find((a) => a.getAttribute("href") === href);
      if (display) display.click();
      else router.push(href);
    },
    follow: () => {
      silence();
      novaStore.setFollow();
    },
    minimise: () => {
      silence();
      novaStore.setMinimised(true);
      focusNext.current = "pill";
      setMinimised(true);
    },
  };

  const reopen = () => {
    novaStore.setMinimised(false);
    const now = performance.now() + 100;
    const c = cue.current;
    c.appear = now;
    c.wave = [now + 700, now + 700 + 1900];
    c.happy = [now + 700, now + 2600];
    speakNext.current = !novaStore.voiceOff();
    focusNext.current = "scene";
    setMinimised(false);
  };

  // Greeting her (the button over her body): she waves and says her scene again.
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
  const voiceNote = voice === "unavailable" ? <p className="type-small text-muted">{t.voice.unavailable}</p> : null;

  const open = panelShown;

  return (
    <div ref={host} className="nova" data-shown={open ? "" : undefined}>
      {open && <NovaCanvas cue={cue} reduced={reduced} register={register} />}
      {open && <button type="button" className="nova-hit" aria-label={t.greet} onClick={greet} />}
      {open && (
        <NovaPanel
          t={t}
          place={place}
          halls={halls}
          rotundaHref={rotundaHref}
          screen={screen}
          actions={actions}
          message={message}
          heading={heading}
          voice={voiceControl}
          note={voiceNote}
        />
      )}
      {arrived && minimised && (
        <button ref={pill} type="button" className="nova-pill" aria-label={t.open} aria-expanded={false} onClick={reopen}>
          <NovaFace />
          <span className="font-latin" translate="no">
            NOVA
          </span>
        </button>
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
      <circle cx="16" cy="16" r="14" fill="var(--color-ivory)" />
      <rect x="6.5" y="10" width="19" height="12" rx="6" fill="var(--color-space)" />
      <rect x="10.5" y="14" width="3.6" height="4" rx="1.8" fill="var(--color-ice)" />
      <rect x="17.9" y="14" width="3.6" height="4" rx="1.8" fill="var(--color-ice)" />
    </svg>
  );
}
