"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

import type { NovaTexts } from "./i18n/types";
import type { NovaCue } from "./nova-model";
import { hadUserGesture, speak, stopSpeaking, voiceSupported } from "./nova-voice";

const NovaCanvas = dynamic(() => import("./nova-canvas"), { ssr: false });

/** Set once NOVA has given her full welcome in this visit (this tab). */
const WELCOMED_KEY = "nova-welcomed";
/** Set when the visitor muted her voice (kept for the visit). */
const MUTED_KEY = "nova-muted";

/**
 * on: she may speak · muted: the visitor silenced her · blocked: needs a click first ·
 * unavailable: she tried, but no voice can speak this language here · none: no speech in this browser.
 */
type Sound = "on" | "muted" | "blocked" | "unavailable" | "none";

function alreadyWelcomed() {
  try {
    return window.sessionStorage.getItem(WELCOMED_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberWelcome() {
  try {
    window.sessionStorage.setItem(WELCOMED_KEY, "1");
  } catch {
    // Storage blocked: she may welcome again, nothing breaks.
  }
}

function readMuted() {
  try {
    return window.sessionStorage.getItem(MUTED_KEY) === "1";
  } catch {
    return false;
  }
}

function storeMuted(muted: boolean) {
  try {
    window.sessionStorage.setItem(MUTED_KEY, muted ? "1" : "0");
  } catch {
    // Storage blocked: the choice lasts until the page is left.
  }
}

/**
 * NOVA beside the visitor, in the lower corner of the hall: over the floor,
 * clear of the six displays and of the controls.
 *
 * She arrives once the journey is over (html[data-journey] gone: read only,
 * the journey is untouched), so her canvas is never built during the
 * flight. She then rises into view, turns to the visitor, looks them in the
 * eye, waves, and her welcome appears in a speech bubble beside her: the
 * full welcome once per visit (sessionStorage), a simple wave afterwards.
 * The bubble stays until closed (button or Escape); greeting her opens it again.
 * With the full welcome she also says it aloud (nova-voice.ts); when the
 * browser wants a click first, the bubble offers "Enable sound", which then
 * becomes the mute switch. She looks at the
 * display the visitor points at or reaches with the keyboard (and presents
 * it), follows the cursor for a moment, and waves back when greeted (the
 * button over her). Everything the hall offers stays reachable without her.
 */
export function NovaRobot({
  label,
  welcome,
  voice,
  rtl,
}: {
  label: string;
  welcome: NovaTexts["welcome"];
  voice: NovaTexts["voice"];
  rtl: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  const [bubble, setBubble] = useState(false);
  const [sound, setSound] = useState<Sound>("none");
  const spoken = [welcome.title, ...welcome.lines, welcome.question].join(" ");

  // Says the welcome aloud, and records what the browser allowed.
  const say = useCallback(async () => {
    // After a click the browser allows speech: show "mute" at once, as an
    // online voice can take a few seconds to start.
    if (hadUserGesture()) setSound("on");
    const outcome = await speak(spoken, voice.lang);
    setSound(outcome === "spoken" ? "on" : outcome === "blocked" ? "blocked" : "unavailable");
  }, [spoken, voice.lang]);
  const [reduced, setReduced] = useState(false);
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

  // Reduced motion, followed live.
  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  // Wait for the end of the journey, then a beat, then arrive and greet.
  useEffect(() => {
    const html = document.documentElement;
    let timer = 0;
    let bubbleTimer = 0;
    let redrawTimer = 0;
    const observer = new MutationObserver(() => check());
    const check = () => {
      if (html.hasAttribute("data-journey")) return;
      observer.disconnect();
      timer = window.setTimeout(() => {
        const now = performance.now() + 150;
        const c = cue.current;
        const full = !alreadyWelcomed();
        c.appear = now;
        c.wave = [now + 900, now + 900 + 1900];
        c.happy = [now + 900, now + 3400];
        c.talk = [now + 1000, now + 2300];
        if (full) c.face = [now + 500, now + 5200];
        setShown(true);
        // Her welcome opens by itself only where it has room above the displays
        // (wide, landscape, tall enough); elsewhere she just arrives, and greeting her opens it.
        // With enlarged text (A+), the card grows: it needs a taller screen in proportion.
        const textScale = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1;
        const room =
          window.matchMedia("(min-width: 48rem) and (orientation: landscape)").matches && window.innerHeight >= 820 * Math.max(1, textScale);
        if (full && room) {
          rememberWelcome();
          bubbleTimer = window.setTimeout(() => {
            setBubble(true);
            if (!voiceSupported()) return;
            if (readMuted()) setSound("muted");
            else if (!hadUserGesture()) setSound("blocked");
            else void say();
          }, 1150);
          // Under reduced motion she draws on demand: once more when she turns back.
          redrawTimer = window.setTimeout(() => draw.current?.(), 5300);
        }
      }, 350);
    };
    observer.observe(html, { attributes: true, attributeFilter: ["data-journey"] });
    check();
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(bubbleTimer);
      window.clearTimeout(redrawTimer);
      stopSpeaking();
    };
  }, [say]);

  // Escape closes her message; so does the visitor's first gesture in the hall
  // (a press outside NOVA, the wheel, an arrow key), so it never stays over the halls.
  useEffect(() => {
    if (!bubble) return;
    const close = () => setBubble(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key.startsWith("Arrow")) close();
    };
    const onPointer = (e: PointerEvent) => {
      if (!host.current?.contains(e.target as Node | null)) close();
    };
    document.addEventListener("keydown", onKey);
    // From the next turn: the gesture that opened the message must not close it.
    const later = window.setTimeout(() => {
      document.addEventListener("pointerdown", onPointer, true);
      window.addEventListener("wheel", close, { passive: true });
    }, 0);
    return () => {
      window.clearTimeout(later);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("wheel", close);
    };
  }, [bubble]);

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
    const lookAtDisplay = (el: Element) => {
      const r = el.getBoundingClientRect();
      c.look = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      c.presenting = true;
      c.lookAt = performance.now();
      draw.current?.();
    };
    const leave = () => {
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
  }, []);

  const greet = () => {
    const now = performance.now();
    const c = cue.current;
    c.wave = [now, now + 1900];
    c.happy = [now, now + 2300];
    c.talk = [now + 150, now + 1050];
    c.hop = now;
    c.face = [now, now + 2600];
    setBubble(true);
    // Greeting her is a click: she may answer aloud, unless muted.
    if (voiceSupported() && !readMuted()) void say();
    draw.current?.();
    window.setTimeout(() => draw.current?.(), 2700);
  };

  // Enable sound / mute / unmute: a click, so speech is always allowed here.
  const toggleSound = () => {
    if (sound === "on") {
      stopSpeaking();
      storeMuted(true);
      setSound("muted");
    } else {
      storeMuted(false);
      void say();
    }
  };

  return (
    <div ref={host} className="nova" data-shown={shown ? "" : undefined}>
      {shown && <NovaCanvas cue={cue} reduced={reduced} register={register} />}
      {shown && <button type="button" className="nova-hit" aria-label={label} onClick={greet} />}
      <div role="status" className="nova-bubble-live">
        {shown && bubble && (
          <section aria-label={welcome.label} className="nova-bubble glass-panel">
            <button
              type="button"
              className="nova-bubble-close"
              aria-label={welcome.close}
              onClick={() => {
                setBubble(false);
                stopSpeaking();
              }}
            >
              <span aria-hidden>×</span>
            </button>
            <p className="type-tagline text-gold-light pe-8">{welcome.title}</p>
            <p className="type-small mt-3 text-ivory">
              {welcome.lines.map((line, i) => (
                <span key={i} className={i > 0 ? "mt-1 block" : "block"}>
                  {line}
                </span>
              ))}
            </p>
            <div className="nova-bubble-foot">
              <p className="type-small text-gold-light">{welcome.question}</p>
              {sound !== "none" && sound !== "unavailable" && (
                <button type="button" className="nova-sound" onClick={toggleSound}>
                  <SoundIcon off={sound !== "on"} />
                  {sound === "blocked" ? voice.enable : sound === "muted" ? voice.unmute : voice.mute}
                </button>
              )}
            </div>
            {sound === "unavailable" && <p className="type-small mt-3 text-muted">{voice.unavailable}</p>}
          </section>
        )}
      </div>
    </div>
  );
}

function SoundIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[1.1em] shrink-0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      {off ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />}
    </svg>
  );
}
