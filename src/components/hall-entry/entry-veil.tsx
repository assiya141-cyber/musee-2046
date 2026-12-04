"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import type { NovaTexts } from "@/components/nova/i18n/types";

import { EntryNova } from "./entry-nova";
import { CORRIDOR_READY, endEntry, setEntryPhase, useEntry, type Entry } from "./entry-store";

/** The black lifting off the corridor. */
const REVEAL_MS = 500;
/** The last fade of NOVA's line (globals.css), before the entry ends. */
const LINE_AFTER_MS = 300;
/** NOVA has time to say her line and wave goodbye: the black never lifts sooner (from the click). */
const MIN_MS = 2600;
/** If the corridor never says it is ready (slow network, no WebGL): reveal anyway. */
const SAFETY_MS = 8000;

/**
 * The passage into a hall (entry-store.ts), in the [lang] layout above every
 * page: NOVA goes with the visitor and says her line about the hall
 * (entry-nova.tsx); a fade to the gallery's black while the corridor draws
 * its first frame, lifted once she has said goodbye.
 */
export function EntryVeil({ nova, rtl }: { nova: NovaTexts["threshold"]; rtl: boolean }) {
  const entry = useEntry();
  // One run per entry: its state starts afresh each time.
  return entry ? <VeilRun key={entry.id} entry={entry} nova={nova} rtl={rtl} /> : null;
}

function VeilRun({ entry, nova, rtl }: { entry: Entry; nova: NovaTexts["threshold"]; rtl: boolean }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [said, setSaid] = useState(false);
  const phase = entry.phase;

  // NOVA's line and goodbye take at least this long.
  useEffect(() => {
    const id = window.setTimeout(() => setSaid(true), MIN_MS);
    return () => clearTimeout(id);
  }, []);

  // The corridor's first frame; a safety net if it never comes.
  useEffect(() => {
    const onReady = () => setReady(true);
    window.addEventListener(CORRIDOR_READY, onReady);
    const safety = window.setTimeout(onReady, SAFETY_MS);
    return () => {
      window.removeEventListener(CORRIDOR_READY, onReady);
      clearTimeout(safety);
    };
  }, []);

  // The corridor is there: lift the black, let NOVA's line fade, then end.
  useEffect(() => {
    if (phase === "hold" && ready && said) setEntryPhase("reveal");
  }, [phase, ready, said]);
  useEffect(() => {
    if (phase === "reveal") {
      const next = window.setTimeout(() => setEntryPhase("after"), REVEAL_MS);
      return () => clearTimeout(next);
    }
    if (phase === "after") {
      const done = window.setTimeout(endEntry, LINE_AFTER_MS);
      return () => clearTimeout(done);
    }
  }, [phase]);

  // Browser Back, or any other page, during the entry: drop it.
  const href = entry.href;
  const from = useRef(pathname);
  useEffect(() => {
    if (pathname !== from.current && pathname !== href) endEntry();
  }, [pathname, href]);

  return (
    <>
      <div aria-hidden className="entry-veil" data-phase={phase} style={{ "--reveal-ms": `${REVEAL_MS}ms` } as React.CSSProperties} />
      <EntryNova phase={phase} name={nova.name} line={nova.halls[entry.hall]} rtl={rtl} />
    </>
  );
}
