"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import type { SalleText } from "@/app/[lang]/salle/i18n/types";
import type { VisiteText } from "@/app/[lang]/visite/i18n/types";
import { stationsOf, type HallPiece } from "@/components/hall/corridor-layout";
import { HallCorridor } from "@/components/hall/hall-corridor";
import { restoreMemory } from "@/components/memories/memory-store";
import { MuseumRoom, type HallLink } from "@/components/museum/museum-room";
import { RoomLoader } from "@/components/museum/room-loader";
import type { PieceHall } from "@/content/pieces";
import type { Locale } from "@/i18n/config";
import type { HallId } from "@/i18n/types";

/**
 * The guided tour (/[lang]/visite, reference/PROMPT-redesign.md phase 6):
 * the rotunda, then each hall piece by piece, in year order. Each stop
 * opens the piece's card and, if "Lire à voix haute" is on, reads it.
 * Playing moves on by itself (after the reading, or after a reading time);
 * previous / next move by hand; G plays and pauses (it also starts the
 * tour from any page).
 *
 * Each memory of the future the tour shows is restored, as if the visitor
 * had opened it.
 */

export type TourHall = { id: HallId; title: string; pieceHall: PieceHall; pieces: HallPiece[] };

type Stop = { kind: "rotunda" } | { kind: "piece"; hall: TourHall; piece: HallPiece };

const SPEECH_LANG: Record<Locale, string> = { fr: "fr-FR", ar: "ar", en: "en" };

export function TourPlayer({
  locale,
  halls,
  t,
  salle,
  room,
  eras,
}: {
  locale: Locale;
  halls: TourHall[];
  t: VisiteText;
  salle: SalleText;
  /** What the rotunda stop needs (the same as /collections). */
  room: {
    label: string;
    title: string;
    description: string;
    hallsLabel: string;
    halls: HallLink[];
    finale: { message: string; close: string };
    loading: { label: string; lines: readonly string[] };
  };
  eras: { today: string };
}) {
  const stops = useMemo<Stop[]>(
    () => [{ kind: "rotunda" }, ...halls.flatMap((hall) => stationsOf(hall.pieces).map((st) => ({ kind: "piece" as const, hall, piece: st.piece })))],
    [halls],
  );
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [sound, setSound] = useState(false);
  const [cardOpen, setCardOpen] = useState(true);
  const [restoredNow, setRestoredNow] = useState<string | null>(null);
  const [ended, setEnded] = useState(false);
  const stop = stops[index];
  const total = stops.length;

  const go = useCallback(
    (i: number) => {
      const next = Math.min(total - 1, Math.max(0, i));
      const s = stops[next];
      setIndex(next);
      setCardOpen(true);
      setEnded(false);
      setRestoredNow(s.kind === "piece" && s.piece.kind === "futur" && restoreMemory(s.piece.id) ? s.piece.id : null);
    },
    [stops, total],
  );

  const togglePlay = useCallback(() => setPlaying((p) => !p), []);

  // G plays and pauses here; arriving from another page with #play starts at once.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== "g" && e.key !== "G") || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement | null)?.closest("input, textarea, select, [contenteditable='true']")) return;
      e.preventDefault();
      togglePlay();
    };
    window.addEventListener("keydown", onKey);
    // The URL is read once the page is on screen (it is not known on the server).
    let raf = 0;
    if (location.hash === "#play") {
      history.replaceState(null, "", location.pathname);
      raf = requestAnimationFrame(() => setPlaying(true));
    }
    return () => {
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(raf);
    };
  }, [togglePlay]);

  // What a stop says.
  const title = stop.kind === "rotunda" ? t.rotunda.title : `${stop.piece.title}, ${stop.piece.year}`;
  const spoken =
    stop.kind === "rotunda"
      ? `${t.rotunda.title}. ${t.rotunda.text}`
      : [
          `${stop.piece.year} · ${salle.fields[stop.hall.pieceHall]} · ${stop.piece.place}`,
          stop.piece.title,
          stop.piece.text,
          `${salle.card.why}. ${stop.piece.why}`,
        ].join(". ");

  // Reading aloud (if on) and moving on (if playing).
  useEffect(() => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    let timer = 0;
    let cancelled = false;
    const advance = () => {
      if (cancelled || !playing) return;
      if (index >= total - 1) {
        setPlaying(false);
        setEnded(true);
      } else go(index + 1);
    };
    if (sound && synth) {
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = SPEECH_LANG[locale];
      const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale));
      if (voice) u.voice = voice;
      u.onend = () => {
        timer = window.setTimeout(advance, 1200);
      };
      synth.cancel();
      synth.speak(u);
    } else if (playing) {
      // A reading time: about 60 ms a character, between 7 and 20 seconds.
      timer = window.setTimeout(advance, Math.min(20000, Math.max(7000, spoken.length * 60)));
    }
    return () => {
      cancelled = true;
      clearTimeout(timer);
      synth?.cancel();
    };
  }, [index, playing, sound, spoken, locale, total, go]);

  const live = ended ? t.end : t.live.replace("{n}", String(index + 1)).replace("{total}", String(total)).replace("{title}", title);
  const pickPiece = useCallback(
    (id: string) => {
      const i = stops.findIndex((s) => s.kind === "piece" && s.piece.id === id);
      if (i >= 0) go(i);
    },
    [stops, go],
  );
  const closeCard = useCallback(() => {
    setCardOpen(false);
    setPlaying(false);
  }, []);

  return (
    <>
      {stop.kind === "rotunda" ? (
        <div className="absolute inset-0">
          <MuseumRoom
            label={room.label}
            rtl={locale === "ar"}
            title={room.title}
            description={room.description}
            hallsLabel={room.hallsLabel}
            halls={room.halls}
            finale={room.finale}
          />
          <RoomLoader label={room.loading.label} lines={room.loading.lines as [string, string, string, string]} />
          <section aria-labelledby="tour-rotonde" className="tour-panel glass">
            <h2 id="tour-rotonde" className="type-title text-ivory">
              {t.rotunda.title}
            </h2>
            <p className="type-body mt-3 text-ivory">{t.rotunda.text}</p>
          </section>
        </div>
      ) : (
        <HallCorridor
          key={stop.hall.id}
          locale={locale}
          hall={stop.hall.pieceHall}
          hallTitle={stop.hall.title}
          pieces={stop.hall.pieces}
          t={salle}
          eras={eras}
          backHref={`/${locale}/collections`}
          otherHalls={[]}
          tour={{ pieceId: stop.piece.id, cardOpen, restoredNow: restoredNow === stop.piece.id, onClose: closeCard, onPick: pickPiece }}
        />
      )}

      <div role="group" aria-labelledby="tour-title" className="tour-controls glass">
        <div className="min-w-0">
          <h1 id="tour-title" className="type-overline">
            {t.title}
          </h1>
          <p className="type-small mt-1 truncate text-ivory">
            {t.controls.step.replace("{n}", String(index + 1)).replace("{total}", String(total))}
            {stop.kind === "piece" ? ` · ${stop.hall.title}` : ""}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => go(index - 1)} disabled={index === 0} className="piece-card-btn" aria-label={t.controls.previous}>
            <span aria-hidden className="inline-block rtl:-scale-x-100">◀</span>
          </button>
          <button type="button" onClick={togglePlay} aria-pressed={playing} aria-keyshortcuts="G" className="piece-card-btn tour-play">
            <span aria-hidden>{playing ? "❚❚" : "▶"}</span>
            {playing ? t.controls.pause : t.controls.play}
          </button>
          <button type="button" onClick={() => go(index + 1)} disabled={index === total - 1} className="piece-card-btn" aria-label={t.controls.next}>
            <span aria-hidden className="inline-block rtl:-scale-x-100">▶</span>
          </button>
        </div>
        <label className="tour-sound type-small">
          <input type="checkbox" checked={sound} onChange={(e) => setSound(e.target.checked)} />
          {t.controls.sound}
        </label>
        <p className="sr-only">{t.controls.shortcut}</p>
      </div>

      <p aria-live="polite" className="sr-only">
        {live}
      </p>
    </>
  );
}
