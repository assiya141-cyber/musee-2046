"use client";

import dynamic from "next/dynamic";
import { useId, useRef, useState, type PointerEvent, type ReactNode } from "react";

import { shiftText } from "../caesar";
import type { EscapeTexts } from "../i18n/types";
import type { DialPalette } from "./cipher-dial-canvas";
import { ChevronIcon } from "./icons";
import { useTheme, type Theme } from "./progress";
import { WebGLBoundary } from "./vault-visual";

/* three.js loads on its own, after the tools: the flat wheel shows meanwhile. */
const CipherDialCanvas = dynamic(() => import("./cipher-dial-canvas").then((m) => m.CipherDialCanvas), { ssr: false });

/** AMAN's tokens in hex for three.js (same values as the vault door). */
const DIAL_PALETTES: Record<Theme, DialPalette> = {
  dark: {
    body: "#4a463e",
    face: "#24211b",
    inner: "#1a1814",
    ink: "#ece8df",
    accent: "#3bc080",
  },
  light: {
    body: "#b9b5ab",
    face: "#f7f5ef",
    inner: "#e6e3da",
    ink: "#24211b",
    accent: "#007f49",
  },
};

const TURN = Math.PI * 2;

/**
 * The wheel in 3D, turned by hand: drag round the dial (mouse, finger or
 * pen) and the inner disc follows, one notch per letter. The slider and the
 * buttons beside it do the same with a keyboard; `flat` (the SVG wheel)
 * shows while three.js loads, and stays if WebGL is missing.
 */
function TurnableWheel({
  letters,
  shift,
  onShift,
  still,
  flat,
}: {
  letters: readonly string[];
  shift: number;
  onShift: (shift: number) => void;
  still: boolean;
  flat: ReactNode;
}) {
  const theme = useTheme();
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ last: number; turned: number; start: number } | null>(null);
  const [ready, setReady] = useState(false);
  const n = letters.length;

  /** The pointer's angle round the dial's centre, clockwise from the top. */
  function angle(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    return Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2)));
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { last: angle(e), turned: 0, start: shift };
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    const d = drag.current;
    if (!d) return;
    const a = angle(e);
    let delta = a - d.last;
    if (delta > Math.PI) delta -= TURN;
    if (delta < -Math.PI) delta += TURN;
    d.last = a;
    d.turned += delta;
    const next = (((d.start + Math.round(d.turned / (TURN / n))) % n) + n) % n;
    if (next !== shift) onShift(next);
  }

  function onPointerEnd() {
    drag.current = null;
  }

  return (
    <div
      ref={box}
      className="ce-wheel ce-wheel-3d"
      aria-hidden
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
    >
      {!ready && flat}
      <WebGLBoundary>
        <CipherDialCanvas letters={letters} shift={shift} still={still} palette={DIAL_PALETTES[theme]} onReady={() => setReady(true)} />
      </WebGLBoundary>
    </div>
  );
}

type Texts = EscapeTexts["tools"];

/** Base64 → text, read as UTF-8 (the Arabic message is UTF-8 too). Null if it is not Base64. */
function decodeBase64(input: string): string | null {
  const clean = input.replace(/\s+/g, "");
  if (clean === "" || clean.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) return null;
  try {
    const binary = atob(clean);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

/**
 * Lock 2's tools: a Base64 decoder, then César's wheel. The message comes
 * from the server already scrambled; the plain text never reaches the page.
 */
export function CipherTools({ t, message, alphabet, still }: { t: Texts; message: string; alphabet: string; still: boolean }) {
  const ids = {
    input: useId(),
    output: useId(),
    wheelInput: useId(),
    shift: useId(),
    result: useId(),
  };
  const [encoded, setEncoded] = useState("");
  const [decoded, setDecoded] = useState<string | null>(null);
  const [invalid, setInvalid] = useState(false);
  const [wheelText, setWheelText] = useState("");
  const [shift, setShift] = useState(0);

  const letters = Array.from(alphabet);
  const n = letters.length;
  const turn = (by: number) => setShift((s) => (((s + by) % n) + n) % n);

  function decode() {
    const result = decodeBase64(encoded);
    setDecoded(result);
    setInvalid(result === null);
  }

  const output = wheelText ? shiftText(wheelText, alphabet, -shift) : "";
  const step = 360 / n;

  return (
    <div className="grid gap-5">
      {/* The clue itself */}
      <figure className="ce-cartel">
        <figcaption className="ce-eyebrow">{t.base64.intercepted}</figcaption>
        <p className="ce-cartel-text" dir="ltr">
          {message}
        </p>
      </figure>

      <div className="grid gap-5 xl:grid-cols-2">
        {/* 1 · Base64 */}
        <section className="ce-subtool" aria-labelledby={`${ids.input}-title`}>
          <h4 id={`${ids.input}-title`} className="ce-subtool-title">
            <span className="ce-mono ce-faint">A</span> {t.base64.label}
          </h4>
          <label htmlFor={ids.input} className="ce-label">
            {t.base64.input}
          </label>
          <textarea
            id={ids.input}
            className="ce-input ce-mono"
            dir="ltr"
            rows={3}
            spellCheck={false}
            value={encoded}
            onChange={(e) => setEncoded(e.target.value)}
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="ce-btn ce-btn-ghost ce-btn-sm" onClick={() => setEncoded(message)}>
              {t.base64.useIntercepted}
            </button>
            <button type="button" className="ce-btn ce-btn-primary ce-btn-sm" onClick={decode}>
              {t.base64.decode}
            </button>
          </div>
          <div aria-live="polite">
            {invalid && (
              <p className="ce-feedback mt-3" data-kind="error">
                {t.base64.invalid}
              </p>
            )}
            {decoded !== null && (
              <div className="mt-4">
                <p id={ids.output} className="ce-label">
                  {t.base64.output}
                </p>
                <p className="ce-pre ce-pre-compact" aria-labelledby={ids.output}>
                  {decoded}
                </p>
                <button
                  type="button"
                  className="ce-btn ce-btn-ghost ce-btn-sm mt-3"
                  onClick={() => {
                    setWheelText(decoded);
                    document.getElementById(ids.wheelInput)?.focus();
                  }}
                >
                  {t.base64.send}
                </button>
              </div>
            )}
          </div>
        </section>

        {/* 2 · César's wheel */}
        <section className="ce-subtool" aria-labelledby={`${ids.shift}-title`}>
          <h4 id={`${ids.shift}-title`} className="ce-subtool-title">
            <span className="ce-mono ce-faint">B</span> {t.caesar.label}
          </h4>

          <div className="ce-wheel-row">
            <TurnableWheel
              letters={letters}
              shift={shift}
              onShift={setShift}
              still={still}
              flat={
                <svg viewBox="-150 -150 300 300" className="ce-wheel-flat" aria-hidden focusable="false">
                  <circle r="146" className="ce-wheel-rim" />
                  <circle r="118" className="ce-wheel-rim ce-wheel-rim-faint" />
                  <circle r="88" className="ce-wheel-rim ce-wheel-rim-faint" />
                  {letters.map((letter, i) => {
                    const a = ((i * step - 90) * Math.PI) / 180;
                    return (
                      <text key={`o${i}`} x={Math.cos(a) * 132} y={Math.sin(a) * 132} className="ce-wheel-outer">
                        {letter}
                      </text>
                    );
                  })}
                  {/* The inner ring turns: plain letter j sits under cipher letter j + shift. */}
                  <g
                    className="ce-wheel-inner"
                    style={{
                      transform: `rotate(${shift * step}deg)`,
                      transition: still ? "none" : undefined,
                    }}
                  >
                    {letters.map((letter, j) => {
                      const a = ((j * step - 90) * Math.PI) / 180;
                      return (
                        <text key={`i${j}`} x={Math.cos(a) * 103} y={Math.sin(a) * 103} className="ce-wheel-inner-letter">
                          {letter}
                        </text>
                      );
                    })}
                  </g>
                  <path d="M0 -150 L-7 -138 L7 -138 Z" className="ce-wheel-pointer" />
                  <text y="8" className="ce-wheel-count">
                    {shift}
                  </text>
                </svg>
              }
            />

            <div className="grid content-start gap-3">
              <label htmlFor={ids.shift} className="ce-label ce-mono">
                {t.caesar.shift.replace("{n}", String(shift))}
              </label>
              <input
                id={ids.shift}
                type="range"
                min={0}
                max={n - 1}
                step={1}
                value={shift}
                onChange={(e) => setShift(Number(e.target.value))}
                className="ce-range"
              />
              <div className="flex gap-2">
                <button type="button" className="ce-icon-btn" onClick={() => turn(-1)} aria-label={t.caesar.left}>
                  <ChevronIcon className="size-5" />
                </button>
                <button type="button" className="ce-icon-btn" onClick={() => turn(1)} aria-label={t.caesar.right}>
                  <ChevronIcon className="size-5 -scale-x-100" />
                </button>
              </div>
              <p className="ce-faint ce-wheel-hint">{t.caesar.drag}</p>
            </div>
          </div>

          <label htmlFor={ids.wheelInput} className="ce-label mt-4">
            {t.caesar.input}
          </label>
          <textarea
            id={ids.wheelInput}
            className="ce-input"
            dir="auto"
            rows={3}
            spellCheck={false}
            value={wheelText}
            placeholder={t.caesar.empty}
            onChange={(e) => setWheelText(e.target.value)}
          />
          <p id={ids.result} className="ce-label mt-4">
            {t.caesar.output}
          </p>
          <p className="ce-pre ce-pre-compact ce-wheel-output" dir="auto" aria-labelledby={ids.result}>
            {output || "—"}
          </p>
        </section>
      </div>
    </div>
  );
}
