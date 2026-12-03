"use client";

import { useId, useRef, useState } from "react";

import type { Locale } from "@/i18n/config";

import { CAPSULE_MAX } from "../data";
import type { AvenirText } from "../i18n/types";
import "./avenir.css";
import { eraseCapsule, sealCapsule, useAvenir } from "./store";

type Props = { t: AvenirText["capsule"]; locale: Locale };

/** Chiffres occidentaux en arabe, comme sur le reste du site. */
const intlLocale: Record<Locale, string> = { fr: "fr-FR", ar: "ar-u-nu-latn", en: "en-GB" };
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));
const ghost = "type-ui rounded-full border border-gold/60 px-4 py-2.5 text-gold-light transition-colors hover:border-gold-light hover:text-ivory";

/** Couleurs du design (DESIGN.md) pour l'image téléchargée. */
const C = { night: "#0a1a1d", teal: "#12292b", gold: "#c99a5b", goldLight: "#f0d3a0", ivory: "#f4ede1", muted: "#b9c1bd" };

/** Coupe le message en lignes qui tiennent dans la largeur. */
function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > width && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    lines.push(line);
  }
  return lines;
}

/** Dessine la capsule dans une image PNG et la télécharge. Tout se passe sur l'appareil. */
async function download(text: string, date: string, t: AvenirText["capsule"], rtl: boolean) {
  await document.fonts?.ready;
  const W = 1200;
  const H = 675;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const family = getComputedStyle(document.body).fontFamily;

  ctx.fillStyle = C.night;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 620);
  glow.addColorStop(0, C.teal);
  glow.addColorStop(1, C.night);
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = C.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.direction = rtl ? "rtl" : "ltr";
  ctx.textAlign = "center";
  ctx.fillStyle = C.goldLight;
  ctx.font = `600 46px ${family}`;
  ctx.fillText(t.imageTitle, W / 2, 128);

  ctx.fillStyle = C.ivory;
  ctx.font = `italic 34px ${family}`;
  const lines = wrap(ctx, text, W - 240).slice(0, 8);
  const lineH = 48;
  const top = H / 2 - ((lines.length - 1) * lineH) / 2 + 10;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lineH));

  ctx.fillStyle = C.muted;
  ctx.font = `26px ${family}`;
  ctx.fillText(`${t.imageFooter} · ${date}`, W / 2, H - 84);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "capsule-2026-2046.png";
  a.click();
}

/**
 * « Un message de 2026 pour 2046 » : une capsule temporelle. Le message est
 * gardé uniquement sur l'appareil (localStorage) et jamais envoyé.
 */
export function Capsule({ t, locale }: Props) {
  const { capsule } = useAvenir();
  const [draft, setDraft] = useState("");
  const [sealing, setSealing] = useState(false);
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const field = useId();
  const help = useId();
  const status = useRef<HTMLDivElement>(null);

  const seal = () => {
    const text = draft.trim();
    if (!text) {
      setError(true);
      return;
    }
    setError(false);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      sealCapsule(text);
      setDraft("");
      requestAnimationFrame(() => status.current?.focus());
      return;
    }
    setSealing(true);
    window.setTimeout(() => {
      sealCapsule(text);
      setDraft("");
      setSealing(false);
      requestAnimationFrame(() => status.current?.focus());
    }, 1100);
  };

  if (capsule) {
    const date = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long" }).format(new Date(capsule.sealedAt));
    return (
      <div ref={status} tabIndex={-1} className="avenir-sealed glass-panel mx-auto flex max-w-[40rem] flex-col items-center rounded-[1.5rem] p-[clamp(1.5rem,4vw,2.5rem)] text-center outline-none">
        <svg viewBox="0 0 120 120" className="size-28 text-gold" aria-hidden>
          <circle cx="60" cy="60" r="48" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.5" />
          <circle
            className="avenir-ring"
            cx="60"
            cy="60"
            r="48"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeDasharray="302"
            strokeLinecap="round"
            transform="rotate(-90 60 60)"
          />
          <rect x="38" y="42" width="44" height="36" rx="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <path d="m38 46 22 16 22-16" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="60" cy="70" r="6" fill="currentColor" />
        </svg>
        <h3 className="type-card-title mt-4 text-gold-light">{t.sealedTitle}</h3>
        <p className="type-small mt-1 text-muted">
          {fill(t.sealedOn, { date })} · {t.openIn}
        </p>
        {open && <p className="type-body mt-4 whitespace-pre-line italic text-ivory">{capsule.text}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={() => download(capsule.text, date, t, locale === "ar")} className="btn-gold">
            {t.download}
          </button>
          <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={ghost}>
            {open ? t.hide : t.reread}
          </button>
          <button type="button" onClick={() => { eraseCapsule(); setOpen(false); }} className="type-ui px-2 py-2.5 text-muted underline underline-offset-4 hover:text-ivory">
            {t.erase}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        seal();
      }}
      className={`glass-panel mx-auto max-w-[40rem] rounded-[1.5rem] p-[clamp(1.25rem,3vw,2rem)] ${sealing ? "avenir-sealing" : ""}`}
    >
      <label htmlFor={field} className="type-eyebrow text-gold">
        {t.fieldLabel}
      </label>
      <textarea
        id={field}
        value={draft}
        onChange={(e) => {
          setDraft(e.target.value.slice(0, CAPSULE_MAX));
          setError(false);
        }}
        maxLength={CAPSULE_MAX}
        rows={4}
        placeholder={t.placeholder}
        aria-describedby={help}
        aria-invalid={error || undefined}
        disabled={sealing}
        className="type-body mt-3 w-full resize-y rounded-xl border border-gold/40 bg-abyss/60 p-4 text-ivory placeholder:text-muted focus:border-gold-light"
      />
      <div id={help} className="type-small mt-2 flex flex-wrap justify-between gap-2 text-muted">
        <span>{t.privacy}</span>
        <span>{fill(t.counter, { n: draft.length, max: CAPSULE_MAX })}</span>
      </div>
      <p role="alert" className="type-small mt-2 text-gold-light">
        {error ? t.empty : ""}
      </p>
      <button type="submit" disabled={sealing} className="btn-gold mt-3">
        {sealing ? t.sealing : t.seal}
      </button>
    </form>
  );
}
