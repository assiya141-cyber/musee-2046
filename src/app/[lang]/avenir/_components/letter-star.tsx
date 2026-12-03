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
/** Boutons et liens DESIGN1, comme sur l'accueil. */
const outline = "d1-btn-outline";
const quiet = "d1-link d1-strong px-1 py-2.5";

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

/** Couleurs DESIGN1 (DESIGN1.md §2) pour l'image téléchargée. */
const C = { night: "#000000", teal: "#111111", gold: "#6e6e73", goldLight: "#f5f5f7", ivory: "#f5f5f7", muted: "#86868b" };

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

/**
 * L'étoile du visiteur : une pièce éclairée dans la galerie sombre (DESIGN1 §1),
 * en porcelaine, avec la lumière bronze des pièces autour.
 */
function StarShape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" aria-hidden className={className}>
      <defs>
        <radialGradient id="avenir-star-halo">
          <stop offset="0%" stopColor="var(--d1-bronze)" stopOpacity="0.4" />
          <stop offset="100%" stopColor="var(--d1-bronze)" stopOpacity="0" />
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
      className="d1-media relative mx-auto max-w-[52rem] overflow-hidden px-[clamp(1.25rem,4vw,2.5rem)] pb-[clamp(1.75rem,4vw,2.5rem)] text-center"
    >
      {/* Les souvenirs du musée : des étoiles pâles qui scintillent à peine */}
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full text-[var(--d1-porcelain)]" preserveAspectRatio="none">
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
            className={`rounded-full p-1 text-[var(--d1-porcelain)] transition-transform duration-200 hover:scale-105 ${justLit ? "avenir-star" : ""}`}
          >
            <StarShape className="size-[clamp(6rem,14vw,8rem)]" />
          </button>
        )}
      </div>

      {/* Le point de lumière qui monte (décoratif) */}
      <span
        ref={dot}
        aria-hidden
        className={`avenir-dot pointer-events-none absolute inset-x-0 top-0 mx-auto size-3 rounded-full bg-[var(--d1-porcelain)] ${phase === "rising" ? "avenir-rising" : "hidden"}`}
      />

      <div className="relative">
        {lit ? (
          /* Après l'allumage */
          <div ref={litNote} tabIndex={-1} className={`flex flex-col items-center outline-none ${justLit ? "avenir-star-after" : ""}`}>
            <p className="d1-body d1-steel">{t.litText}</p>
            <p className="d1-feature mt-10 max-w-[18ch] text-balance">{t.final}</p>
            <Link href={home} className="d1-btn mt-10">
              <HomeIcon className="size-[1em]" />
              {t.home}
            </Link>
          </div>
        ) : (
          <>
            <div
              ref={panel}
              className={`d1-band mx-auto max-w-[40rem] rounded-[28px] p-[clamp(1.5rem,3vw,2.25rem)] shadow-[inset_0_1px_0_var(--d1-hairline)] ${phase !== "idle" ? "avenir-folding" : ""}`}
            >
              {capsule ? (
                /* La lettre est scellée */
                <div ref={sealedNote} tabIndex={-1} className="outline-none">
                  <p className="d1-card-title">{t.sealedTitle}</p>
                  <p className="d1-strong d1-steel mt-2">
                    {fill(t.sealedOn, { date })} · {t.openIn}
                  </p>
                  {open && <p className="d1-body mt-4 whitespace-pre-line">{capsule.text}</p>}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={`${outline} d1-btn-sm`}>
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
                  <label htmlFor={field} className="d1-label">
                    {t.fieldLabel}
                  </label>
                  <p className="d1-body d1-steel mt-2">{t.invitation}</p>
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
                    className="d1-body mt-4 w-full resize-y rounded-[20px] bg-[var(--d1-black)] p-4 text-[var(--d1-porcelain)] shadow-[inset_0_0_0_1px_var(--d1-graphite)] placeholder:text-[var(--d1-steel)] focus:shadow-[inset_0_0_0_1px_var(--d1-porcelain)]"
                  />
                  <div id={help} className="d1-strong d1-steel mt-3 flex flex-wrap justify-between gap-2">
                    <span>{t.privacy}</span>
                    <span className="d1-latin">{fill(t.counter, { n: draft.length, max: CAPSULE_MAX })}</span>
                  </div>
                  <p role="alert" className="d1-strong mt-2">
                    {error ? t.empty : ""}
                  </p>
                  <button type="submit" className={`${outline} mt-3`}>
                    {t.seal}
                  </button>
                </form>
              )}
            </div>

            <button
              type="button"
              onClick={light}
              aria-disabled={!capsule || undefined}
              className={`mt-8 ${capsule ? "d1-btn" : outline} ${phase !== "idle" ? "invisible" : ""}`}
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
          className="avenir-dialog d1-glass d1-glass-dark m-auto w-[min(36rem,calc(100vw-2rem))] rounded-[28px] p-[clamp(1.5rem,4vw,2.25rem)] text-start text-[var(--d1-porcelain)]"
        >
          <h3 id={dialogTitle} className="d1-card-title">
            {t.dialogTitle}
          </h3>
          <p className="d1-strong d1-steel mt-2">
            {fill(t.sealedOn, { date })} · {t.openIn}
          </p>
          <p className="d1-body mt-5 whitespace-pre-line">{capsule.text}</p>
          <dl className="mt-5 border-t border-[var(--d1-hairline)] pt-4">
            <dt className="d1-strong d1-steel">{t.missionLabel}</dt>
            <dd className="d1-body mt-1">{mission ? missionTitles[mission].title : t.noMission}</dd>
          </dl>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className="d1-btn">
              {t.close}
            </button>
            <button type="button" onClick={() => download(capsule.text, date, t, locale === "ar")} className={outline}>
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
