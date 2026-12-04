"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import type { Locale } from "@/i18n/config";

import type { SalleText } from "@/app/[lang]/salle/i18n/types";

import type { HallPiece } from "./corridor-layout";
import { MakersBlock } from "./makers-block";
import { drawPieceArt, fontsOf } from "./piece-art";
import { cachedPiecePhoto, loadPiecePhoto, piecePhotoSrc } from "./piece-photos";

/**
 * A piece's card (reference/DESIGN.md §7.2): a .glass panel, 440px wide,
 * on the end side (right; left in Arabic). In this order: the overline
 * (year · field · place) and the piece's tag, the title, the 16:9 picture,
 * the story, why it matters, who is behind it (content/makers.ts), the
 * buttons (Écouter, Voir en 2046, close), the source.
 *
 * A dialog that does not trap: the hall stays usable around it. It takes
 * the focus (its title) when it opens; Escape closes it and the page puts
 * the focus back on the piece.
 *
 * The picture plays the scan line (1.05s) when a memory is restored, and
 * when "Voir en 2046" swaps in the piece's 2046 version.
 */

const SPEECH_LANG: Record<Locale, string> = { fr: "fr-FR", ar: "ar", en: "en" };

type Scan = { from: "faded" | "today" | "2046"; key: number } | null;

function PieceImage({ piece, tag, rtl, in2046, scan, label }: { piece: HallPiece; tag: string; rtl: boolean; in2046: boolean; scan: Scan; label: string }) {
  const under = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);

  // Draw what is shown now (over) and what it replaces (under), then again once the faces and the pictures are loaded.
  useLayoutEffect(() => {
    const underIn2046 = scan?.from === "2046";
    const draw = () => {
      const fonts = fontsOf(rtl);
      const o = over.current?.getContext("2d");
      if (o) drawPieceArt(o, piece, { tag, rtl, fonts, in2046, photo: cachedPiecePhoto(piece.id, in2046) });
      const u = under.current?.getContext("2d");
      if (u && scan) drawPieceArt(u, piece, { tag, rtl, fonts, in2046: underIn2046, photo: cachedPiecePhoto(piece.id, underIn2046) });
    };
    draw();
    void document.fonts.ready.then(draw);
    void Promise.all([loadPiecePhoto(piece.id, in2046), scan ? loadPiecePhoto(piece.id, underIn2046) : null]).then(draw);
  }, [piece, tag, rtl, in2046, scan]);

  return (
    <div className="piece-card-image" data-from={scan?.from} key={scan?.key ?? "still"} data-scan={scan ? "" : undefined}>
      {scan ? <canvas ref={under} width={1280} height={720} aria-hidden className="piece-card-under" /> : null}
      <canvas ref={over} width={1280} height={720} role="img" aria-label={label} className="piece-card-over" />
      {scan ? <span aria-hidden className="piece-card-scan" /> : null}
    </div>
  );
}

export function PieceCard({
  piece,
  t,
  locale,
  field,
  restoredNow,
  onClose,
}: {
  piece: HallPiece;
  t: SalleText;
  locale: Locale;
  field: string;
  /** The memory was restored by opening this card: play the scan line. */
  restoredNow: boolean;
  onClose: () => void;
}) {
  const rtl = locale === "ar";
  const titleId = useId();
  const title = useRef<HTMLHeadingElement>(null);
  const [in2046, setIn2046] = useState(false);
  const [scan, setScan] = useState<Scan>(restoredNow ? { from: "faded", key: 1 } : null);
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const tag = piece.kind === "archive" ? t.tags.archive : t.tags.futur;
  const overline = `${piece.year} · ${field} · ${piece.place}`;

  // Takes the focus when it opens (and when it shows another piece).
  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, [piece.id]);

  // Escape closes it, from anywhere in the hall.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Stops reading when the card closes.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  const listen = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const parts = [overline, piece.title, piece.text, `${t.card.why}. ${piece.why}`];
    if (in2046 && piece.future2046) parts.push(`${t.card.future}. ${piece.future2046}`);
    const u = new SpeechSynthesisUtterance(parts.join(". "));
    u.lang = SPEECH_LANG[locale];
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale));
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  };

  const toggle2046 = () => {
    setScan({ from: in2046 ? "2046" : "today", key: Date.now() });
    setIn2046((v) => !v);
  };

  return (
    <section role="dialog" aria-labelledby={titleId} className="piece-card glass" data-kind={piece.kind}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="type-overline">{overline}</p>
        <span className="piece-tag" data-kind={piece.kind}>
          {tag}
        </span>
      </div>
      <h2 id={titleId} ref={title} tabIndex={-1} className="type-title mt-3 text-ivory outline-none">
        {piece.title}
      </h2>

      <PieceImage
        piece={piece}
        tag={tag}
        rtl={rtl}
        in2046={in2046}
        scan={scan}
        label={t.card.image.replace("{title}", piece.title).replace("{year}", String(in2046 ? 2046 : piece.year))}
      />
      {piecePhotoSrc(piece.id, in2046) ? <p className="type-small mt-2 text-ivory-3">{t.card.aiImage}</p> : null}

      {in2046 && piece.future2046 ? (
        <div className="piece-card-2046" aria-live="polite">
          <p className="type-overline">{t.card.future}</p>
          <p className="type-body mt-1 text-ivory">{piece.future2046}</p>
        </div>
      ) : null}

      <p className="type-body mt-4 text-ivory-2">{piece.text}</p>

      <h3 className="type-overline piece-card-rule mt-5">{t.card.why}</h3>
      <p className="type-body mt-2 text-ivory">{piece.why}</p>

      {piece.makers ? (
        <div className="mt-5">
          <MakersBlock makers={piece.makers} era={piece.kind} t={t.makers} links heading="h3" headingClass="piece-card-rule" />
        </div>
      ) : null}

      <div className="mt-5 flex flex-wrap items-center gap-2.5">
        {canSpeak ? (
          <button type="button" onClick={listen} aria-pressed={speaking} className="piece-card-btn">
            <span aria-hidden>{speaking ? "■" : "▶"}</span>
            {speaking ? t.card.stop : t.card.listen}
          </button>
        ) : null}
        {piece.future2046 ? (
          <button type="button" onClick={toggle2046} aria-pressed={in2046} className="piece-card-btn">
            {in2046 ? t.card.seeToday : t.card.see2046}
          </button>
        ) : null}
        <button type="button" onClick={onClose} aria-label={t.card.close} className="piece-card-btn piece-card-close ms-auto">
          <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
          </svg>
        </button>
      </div>

      {piece.source ? (
        <p className="type-small mt-4 text-ivory-3">
          {t.card.source}{" "}
          <a href={piece.source.url} target="_blank" rel="noopener noreferrer" className="underline decoration-gold/50 underline-offset-4 hover:text-gold-light">
            {piece.source.label}
          </a>
        </p>
      ) : null}
    </section>
  );
}
