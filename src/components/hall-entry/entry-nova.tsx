"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { NovaCue } from "@/components/nova/nova-model";

import type { EntryPhase } from "./entry-store";

const NovaCanvas = dynamic(() => import("@/components/nova/nova-canvas"), { ssr: false });

/** If her canvas is slow to start, she appears anyway (the rotunda's NOVA hands over). */
const HANDOVER_MS = 600;
/** Her glide from her corner of the rotunda to the visitor's side. */
const GLIDE_MS = 750;

/**
 * NOVA going into the hall with the visitor (entry-veil.tsx). She starts
 * exactly where she stands in the rotunda (her canvas there is hidden when
 * this one has drawn, so the hand-over cannot be seen), glides to the
 * foot of the screen, turns to the visitor and says her line about the
 * hall in a capsule beside her; she stays on the black, waves goodbye,
 * and leaves with the black.
 */
export function EntryNova({ phase, name, line, rtl }: { phase: EntryPhase; name: string; line: string; rtl: boolean }) {
  const figure = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const cue = useRef<NovaCue>({
    look: null,
    presenting: false,
    lookAt: 0,
    rect: null,
    // Her line is on her inline-end side: she turns a little toward it.
    inward: rtl ? -1 : 1,
    // Already here: no rising into view.
    appear: -1e9,
    wave: [0, 0],
    talk: [0, 0],
    happy: [0, 0],
    hop: Number.NEGATIVE_INFINITY,
    face: [0, 0],
  });

  // Start where the rotunda's NOVA stands (if she is on screen), then glide; else fade in.
  useLayoutEffect(() => {
    const html = document.documentElement;
    html.dataset.novaTravel = "pending";
    const own = document.querySelector<HTMLElement>(".nova");
    const rect = own?.getBoundingClientRect();
    const el = figure.current;
    if (el && own && rect && rect.width > 0 && getComputedStyle(own).opacity !== "0") {
      const to = el.getBoundingClientRect();
      el.style.transformOrigin = "0 0";
      el.style.transform = `translate(${rect.left - to.left}px, ${rect.top - to.top}px) scale(${rect.height / to.height})`;
    } else if (el) el.dataset.fade = "";
    return () => {
      delete html.dataset.novaTravel;
    };
  }, []);

  // Her canvas has drawn: take over from the rotunda's NOVA, glide, talk.
  const register = useCallback((draw: (() => void) | undefined) => {
    if (draw) requestAnimationFrame(() => requestAnimationFrame(() => setLive(true)));
  }, []);
  useEffect(() => {
    const id = window.setTimeout(() => setLive(true), HANDOVER_MS);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!live) return;
    document.documentElement.dataset.novaTravel = "on";
    const el = figure.current;
    if (el) {
      el.style.transition = `transform ${GLIDE_MS}ms var(--ease-camera), opacity 0.3s var(--ease-ui)`;
      el.style.transform = "";
      el.dataset.live = "";
    }
    const now = performance.now();
    const c = cue.current;
    c.face = [now + 200, now + 60000];
    c.happy = [now + 200, now + 1400];
    // Her mouth moves while her line is written (about a word every 0.2 s).
    const words = line.split(/\s+/).length;
    c.talk = [now + GLIDE_MS * 0.6, now + GLIDE_MS * 0.6 + Math.min(2600, words * 170)];
  }, [live, line]);

  // On the black: she waves goodbye.
  useEffect(() => {
    if (phase !== "hold") return;
    const now = performance.now();
    const c = cue.current;
    c.wave = [now, now + 1700];
    c.happy = [now, now + 1700];
  }, [phase]);

  return (
    <div className="entry-guide" data-phase={phase}>
      <div ref={figure} aria-hidden className="entry-nova-figure">
        <NovaCanvas cue={cue} reduced={false} register={register} />
      </div>
      <p role="status" className="entry-nova">
        <span className="entry-nova-name">{name}</span>
        <span className="entry-nova-line">{line}</span>
      </p>
    </div>
  );
}
