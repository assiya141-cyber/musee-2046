"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";

import { AmbientEngine } from "./ambient-engine";
import type { AmbientTexts } from "./i18n/types";

const noSubscribe = () => () => {};

/** Volume kept for the visitor's next visits; on/off is never restored (no autoplay). */
const VOLUME_KEY = "museum-ambient-volume";

function readVolume() {
  try {
    const v = Number(window.localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(v) && v > 0 && v <= 1 ? v : 0.5;
  } catch {
    return 0.5;
  }
}

/**
 * The museum's ambient sound: one small round button in the bottom end
 * corner of the screen (globals.css, .ambient), with a tooltip saying what
 * it does, opening a panel with an on/off switch and a volume slider.
 * Mounted in the root layout, so the sound carries on across pages. It never
 * starts by itself: the audio is only created on the visitor's click.
 */
export function AmbientSound({ t }: { t: AmbientTexts }) {
  // Known on the client only (no button in the server HTML).
  const supported = useSyncExternalStore(noSubscribe, AmbientEngine.supported, () => false);
  const [open, setOpen] = useState(false);
  const [on, setOn] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const engine = useRef<AmbientEngine | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const tipId = useId();
  // Escape hides the tooltip until the pointer or the focus leaves the button.
  const [tipDismissed, setTipDismissed] = useState(false);
  const volumeLoaded = useRef(false);

  // Page hidden: pause; closed: release everything.
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) engine.current?.pause();
      else engine.current?.resume();
    };
    const onHide = () => engine.current?.pause();
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onHide);
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);

  // The panel closes on outside click and Escape (focus back on the button).
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!supported) return null;

  const toggle = () => {
    if (on) {
      engine.current?.stop();
      setOn(false);
      return;
    }
    if (!engine.current) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      engine.current = new AmbientEngine(calm);
    }
    engine.current.setVolume(volume);
    void engine.current.start();
    setOn(true);
  };

  const changeVolume = (v: number) => {
    setVolume(v);
    engine.current?.setVolume(v);
    try {
      window.localStorage.setItem(VOLUME_KEY, String(v));
    } catch {
      // Storage blocked: the volume lasts until the page is left.
    }
  };

  return (
    <div ref={root} className="ambient">
      <button
        ref={button}
        type="button"
        aria-label={t.open}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (!volumeLoaded.current) {
            volumeLoaded.current = true;
            setVolume(readVolume());
          }
          setOpen((v) => !v);
        }}
        aria-describedby={tipId}
        onKeyDown={(e) => {
          if (e.key === "Escape") setTipDismissed(true);
        }}
        onBlur={() => setTipDismissed(false)}
        onPointerLeave={() => setTipDismissed(false)}
        className="ambient-button"
        data-on={on ? "" : undefined}
      >
        <WaveIcon on={on} />
      </button>
      <span id={tipId} role="tooltip" className="ambient-tip" data-dismissed={tipDismissed ? "" : undefined}>
        {t.tip}
      </span>

      <div id={panelId} hidden={!open} className="ambient-panel glass-panel">
        <p className="type-ui text-gold-light">{t.title}</p>
        <button type="button" role="switch" aria-checked={on} onClick={toggle} className="ambient-switch mt-3">
          <span className="sr-only">{t.toggle}</span>
          <span aria-hidden className="ambient-switch-track">
            <span className="ambient-switch-thumb" />
          </span>
          <span aria-hidden className="type-small text-ivory">
            {on ? t.on : t.off}
          </span>
        </button>
        <label className="type-small mt-4 block text-muted">
          {t.volume}
          <input
            type="range"
            min={0.05}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            aria-valuetext={`${Math.round(volume * 100)} %`}
            className="ambient-range mt-2"
          />
        </label>
        <p className="type-small mt-3 text-muted">{t.hint}</p>
      </div>
    </div>
  );
}

/** Three soft waves; flat when the ambience is off. */
function WaveIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[1.15rem]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
      {on ? (
        <>
          <path d="M3 12c2-3 3-3 4.5 0s2.5 3 4.5 0 3-3 4.5 0 2.5 3 4.5 0" />
          <path d="M5 7.5c1.5-1.2 2.5-1.2 3.5 0M15.5 16.5c1 1.2 2 1.2 3.5 0" opacity="0.6" />
        </>
      ) : (
        <>
          <path d="M3 12h18" />
          <path d="M6 8.5h3M15 15.5h3" opacity="0.6" />
        </>
      )}
    </svg>
  );
}
