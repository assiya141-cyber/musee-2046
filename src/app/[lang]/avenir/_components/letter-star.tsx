"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { HomeIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";

import { CAPSULE_MAX } from "../data";
import type { AvenirText } from "../i18n/types";
import "./avenir.css";
import { eraseCapsule, lightStar, sealCapsule, useAvenir } from "./store";

type Props = {
  t: AvenirText["letter"];
  missionTitles: AvenirText["missions"]["items"];
  locale: Locale;
  home: string;
};

/** Chiffres occidentaux en arabe, comme sur le reste du site. */
const intlLocale: Record<Locale, string> = { fr: "fr-FR", ar: "ar-u-nu-latn", en: "en-GB" };
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ""));
const ghost = "type-ui rounded-full border border-gold/60 px-4 py-2.5 text-gold-light transition-colors hover:border-gold-light hover:text-ivory";
const quiet = "type-ui px-2 py-2.5 text-muted underline underline-offset-4 hover:text-ivory";

/** Durées de l'animation : la lettre se plie, puis le point de lumière monte. */
const FOLD_MS = 700;
const RISE_MS = 1500;

/**
 * Le ciel : une étoile par souvenir du musée. Le site n'enregistre pas encore
 * les souvenirs restaurés pendant la visite : toutes les étoiles sont donc
 * pâles. Positions fixes (en %), identiques côté serveur et navigateur.
 */
const SKY = Array.from({ length: 48 }, (_, i) => ({
  x: (i * 37.3 + 11) % 100,
  y: (i * 23.7 + 7) % 100,
  r: i % 6 === 0 ? 1.3 : 0.8,
  delay: `${-((i * 7) % 11)}s`,
}));

/** Couleurs du design (DESIGN.md) pour l'image téléchargée. */
const C = { night: "#0a1a1d", teal: "#12292b", gold: "#c99a5b", goldLight: "#f0d3a0", ivory: "#f4ede1", muted: "#b9c1bd" };

/** Coupe la lettre en lignes qui tiennent dans la largeur. */
function wrapLines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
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

/** Dessine la lettre dans une image PNG et la télécharge. Tout se passe sur l'appareil. */
async function download(text: string, date: string, t: AvenirText["letter"], rtl: boolean) {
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
  const lines = wrapLines(ctx, text, W - 240).slice(0, 8);
  const lineH = 48;
  const top = H / 2 - ((lines.length - 1) * lineH) / 2 + 10;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, top + i * lineH));

  ctx.fillStyle = C.muted;
  ctx.font = `26px ${family}`;
  ctx.fillText(`${t.imageFooter} · ${date}`, W / 2, H - 84);

  const a = document.createElement("a");
  a.href = canvas.toDataURL("image/png");
  a.download = "lettre-2046.png";
  a.click();
}

/** L'étoile du visiteur, dessinée en or clair avec un halo doux. */
function StarShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={className}>
      <defs>
        <radialGradient id="avenir-star-halo">
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="58" fill="url(#avenir-star-halo)" />
      <path d="M60 18C63 50 70 57 102 60 70 63 63 70 60 102 57 70 50 63 18 60 50 57 57 50 60 18Z" fill="currentColor" />
    </svg>
  );
}

/**
 * « Allume ton étoile » : la lettre pour 2046 et l'étoile ne font qu'un.
 * 1. Le visiteur écrit et scelle sa lettre.
 * 2. « Allumer mon étoile » : la lettre se plie en un point de lumière qui
 *    monte dans le ciel et devient son étoile (simple fondu si le visiteur
 *    a demandé moins de mouvement).
 * 3. L'étoile est un bouton : elle ouvre une petite fenêtre avec la lettre
 *    et la mission choisie. Tout reste sur l'appareil, rien n'est envoyé.
 */
export function LetterStar({ t, missionTitles, locale, home }: Props) {
  const { capsule, mission } = useAvenir();
  const [draft, setDraft] = useState("");
  const [error, setError] = useState(false);
  const [open, setOpen] = useState(false);
  const [phase, setPhase] = useState<"idle" | "folding" | "rising">("idle");
  /** Vrai seulement juste après l'allumage : l'étoile apparaît avec une animation. */
  const [justLit, setJustLit] = useState(false);

  const field = useId();
  const help = useId();
  const dialogTitle = useId();
  const sky = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLSpanElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const sealedNote = useRef<HTMLDivElement>(null);
  const litNote = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const lit = capsule?.lit === true;
  const date = capsule ? new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long" }).format(new Date(capsule.sealedAt)) : "";

  const seal = () => {
    const text = draft.trim();
    if (!text) {
      setError(true);
      return;
    }
    setError(false);
    sealCapsule(text);
    setDraft("");
    requestAnimationFrame(() => sealedNote.current?.focus());
  };

  const finish = () => {
    lightStar();
    setPhase("idle");
    setJustLit(true);
    requestAnimationFrame(() => litNote.current?.focus());
  };

  const light = () => {
    // Pas encore de lettre : on emmène le visiteur vers le champ à remplir.
    if (!capsule) {
      document.getElementById(field)?.focus();
      return;
    }
    if (phase !== "idle") return;
    setOpen(false);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }
    // Trajet du point de lumière : du centre de la lettre jusqu'à la place de l'étoile.
    const s = sky.current?.getBoundingClientRect();
    const p = panel.current?.getBoundingClientRect();
    const g = target.current?.getBoundingClientRect();
    if (s && p && g && dot.current) {
      dot.current.style.setProperty("--from", `${p.top + p.height / 2 - s.top}px`);
      dot.current.style.setProperty("--to", `${g.top + g.height / 2 - s.top}px`);
    }
    setPhase("folding");
    timers.current.push(
      window.setTimeout(() => setPhase("rising"), FOLD_MS),
      window.setTimeout(finish, FOLD_MS + RISE_MS),
    );
  };

  const erase = () => {
    dialog.current?.close();
    eraseCapsule();
    setOpen(false);
    setJustLit(false);
    requestAnimationFrame(() => document.getElementById(field)?.focus());
  };

  return (
    <div
      ref={sky}
      className="relative mx-auto max-w-[52rem] overflow-hidden rounded-[1.5rem] border border-gold/20 bg-abyss/60 px-[clamp(1rem,4vw,2.5rem)] pb-[clamp(1.5rem,4vw,2.5rem)] text-center"
    >
      {/* Les souvenirs du musée : des étoiles pâles qui scintillent à peine */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full text-ice" preserveAspectRatio="none">
        {SKY.map((s, i) => (
          <circle
            key={i}
            className="avenir-twinkle"
            cx={`${s.x}%`}
            cy={`${s.y}%`}
            r={s.r}
            fill="currentColor"
            opacity={0.22}
            style={{ animationDelay: s.delay }}
          />
        ))}
      </svg>

      {/* La place de l'étoile du visiteur, en haut du ciel */}
      <div ref={target} className="relative mx-auto flex h-[clamp(8rem,18vw,10rem)] w-fit items-center justify-center">
        {lit && (
          <button
            type="button"
            aria-label={t.starName}
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
            className={`rounded-full p-1 text-gold-light transition-transform hover:scale-105 ${justLit ? "avenir-star" : ""}`}
          >
            <StarShape className="size-[clamp(6rem,14vw,8rem)]" />
          </button>
        )}
      </div>

      {/* Le point de lumière qui monte (décoratif) */}
      <span
        ref={dot}
        aria-hidden
        className={`avenir-dot pointer-events-none absolute inset-x-0 top-0 mx-auto size-3 rounded-full bg-gold-light ${phase === "rising" ? "avenir-rising" : "hidden"}`}
      />

      <div className="relative">
        {lit ? (
          /* Après l'allumage */
          <div ref={litNote} tabIndex={-1} className={`flex flex-col items-center outline-none ${justLit ? "avenir-star-after" : ""}`}>
            <p className="type-body text-ivory-dim">{t.litText}</p>
            <p className="type-tagline mt-8 max-w-[32rem] text-balance text-ivory">{t.final}</p>
            <Link href={home} className="btn-gold mt-8">
              <HomeIcon className="size-[1.1em]" />
              {t.home}
            </Link>
          </div>
        ) : (
          <>
            <div
              ref={panel}
              className={`glass-panel mx-auto max-w-[40rem] rounded-[1.5rem] p-[clamp(1.25rem,3vw,2rem)] ${phase !== "idle" ? "avenir-folding" : ""}`}
            >
              {capsule ? (
                /* La lettre est scellée */
                <div ref={sealedNote} tabIndex={-1} className="outline-none">
                  <p className="type-card-title text-gold-light">{t.sealedTitle}</p>
                  <p className="type-small mt-1 text-muted">
                    {fill(t.sealedOn, { date })} · {t.openIn}
                  </p>
                  {open && <p className="type-body mt-4 whitespace-pre-line italic text-ivory">{capsule.text}</p>}
                  <div className="mt-4 flex flex-wrap justify-center gap-3">
                    <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={ghost}>
                      {open ? t.hide : t.reread}
                    </button>
                    <button type="button" onClick={erase} className={quiet}>
                      {t.erase}
                    </button>
                  </div>
                </div>
              ) : (
                /* La lettre à écrire */
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    seal();
                  }}
                  className="text-start"
                >
                  <label htmlFor={field} className="type-eyebrow text-gold">
                    {t.fieldLabel}
                  </label>
                  <p className="type-small mt-2 text-ivory-dim">{t.invitation}</p>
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
                    className="type-body mt-3 w-full resize-y rounded-xl border border-gold/40 bg-abyss/60 p-4 text-ivory placeholder:text-muted focus:border-gold-light"
                  />
                  <div id={help} className="type-small mt-2 flex flex-wrap justify-between gap-2 text-muted">
                    <span>{t.privacy}</span>
                    <span>{fill(t.counter, { n: draft.length, max: CAPSULE_MAX })}</span>
                  </div>
                  <p role="alert" className="type-small mt-2 text-gold-light">
                    {error ? t.empty : ""}
                  </p>
                  <button type="submit" className={`${ghost} mt-2`}>
                    {t.seal}
                  </button>
                </form>
              )}
            </div>

            <button
              type="button"
              onClick={light}
              aria-disabled={!capsule || undefined}
              className={`mt-6 ${capsule ? "btn-gold btn-gold-lg" : `${ghost} opacity-80`} ${phase !== "idle" ? "invisible" : ""}`}
            >
              {capsule ? t.light : t.writeFirst}
            </button>
          </>
        )}
      </div>

      {/* La petite fenêtre : la lettre et la mission choisie */}
      {capsule && (
        <dialog
          ref={dialog}
          aria-labelledby={dialogTitle}
          className="avenir-dialog glass-panel m-auto w-[min(36rem,calc(100vw-2rem))] rounded-[1.5rem] bg-night p-[clamp(1.25rem,4vw,2rem)] text-start text-ivory"
        >
          <h3 id={dialogTitle} className="type-card-title text-gold-light">
            {t.dialogTitle}
          </h3>
          <p className="type-small mt-1 text-muted">
            {fill(t.sealedOn, { date })} · {t.openIn}
          </p>
          <p className="type-body mt-5 whitespace-pre-line italic text-ivory">{capsule.text}</p>
          <dl className="mt-5 border-t border-gold/20 pt-4">
            <dt className="type-small text-muted">{t.missionLabel}</dt>
            <dd className="type-body mt-1 text-ivory">{mission ? missionTitles[mission].title : t.noMission}</dd>
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="btn-gold">
              {t.close}
            </button>
            <button type="button" onClick={() => download(capsule.text, date, t, locale === "ar")} className={ghost}>
              {t.download}
            </button>
            <button type="button" onClick={erase} className={quiet}>
              {t.erase}
            </button>
          </div>
        </dialog>
      )}
    </div>
  );
}
