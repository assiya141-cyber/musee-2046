"use client";

import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

import type { Locale } from "@/i18n/config";

/**
 * Le cœur d'un cartel, pensé pour l'accessibilité cognitive (exigence 15) :
 *
 * - « L'essentiel » : une phrase courte et simple, toujours visible ;
 * - l'histoire complète, repliée derrière un vrai bouton (aria-expanded).
 *   Elle reste dans la page : l'attribut `hidden` la cache aux yeux et aux
 *   lecteurs d'écran tant qu'elle est fermée ;
 * - « Écouter » : lit le titre, l'essentiel puis l'histoire avec la voix du
 *   navigateur (speechSynthesis), dans la langue de la page. Sans cette
 *   fonction dans le navigateur, le bouton n'apparaît pas.
 */

/** La langue de la voix, comme dans les cartes des salles (src/components/hall/piece-card.tsx). */
const SPEECH_LANG: Record<Locale, string> = { fr: "fr-FR", ar: "ar", en: "en" };

/* ── Un seul cartel parle à la fois : l'identifiant de celui qui parle ── */

let speakingId: string | null = null;
const listeners = new Set<() => void>();
function setSpeaking(id: string | null) {
  speakingId = id;
  listeners.forEach((l) => l());
}
function subscribeSpeaking(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
const getSpeaking = () => speakingId;

const noSubscription = () => () => {};
const hasSpeech = () => "speechSynthesis" in window;

export function CartelStory({
  id,
  locale,
  title,
  essential,
  story,
  surprise,
  note,
  labels,
  after,
}: {
  id: string;
  locale: Locale;
  title: string;
  essential: string;
  story: readonly string[];
  surprise: string;
  note?: string;
  labels: {
    essential: string;
    readMore: string;
    readLess: string;
    listen: string;
    stop: string;
    surprise: string;
    note: string;
  };
  /** Sur la même ligne que les boutons (ex. le lien vers les sources). */
  after?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Faux sur le serveur : le bouton « Écouter » n'apparaît que si le navigateur sait lire.
  const canSpeak = useSyncExternalStore(noSubscription, hasSpeech, () => false);
  const speaking = useSyncExternalStore(subscribeSpeaking, getSpeaking, () => null) === id;
  const storyId = `histoire-${id}`;

  // La lecture s'arrête si le cartel disparaît (on quitte la page).
  useEffect(
    () => () => {
      if (getSpeaking() === id) {
        window.speechSynthesis?.cancel();
        setSpeaking(null);
      }
    },
    [id],
  );

  const listen = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (speaking) {
      setSpeaking(null);
      return;
    }
    // Un morceau par paragraphe : les longues lectures sont parfois coupées par le navigateur.
    const parts = [`${title}. ${essential}`, ...story];
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale));
    parts.forEach((text, i) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = SPEECH_LANG[locale];
      if (voice) u.voice = voice;
      if (i === parts.length - 1) u.onend = () => getSpeaking() === id && setSpeaking(null);
      u.onerror = () => getSpeaking() === id && setSpeaking(null);
      synth.speak(u);
    });
    setSpeaking(id);
  };

  return (
    <>
      {/* L'essentiel, toujours visible. */}
      <div className="mt-4 border-s border-graphite ps-4">
        <p className="type-eyebrow text-porcelain">{labels.essential}</p>
        <p className="type-body mt-1.5 max-w-[65ch] text-porcelain">{essential}</p>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          aria-expanded={open}
          aria-controls={storyId}
          onClick={() => setOpen((v) => !v)}
          className="type-ui rounded-full border border-graphite px-4 py-1.5 text-porcelain transition-colors hover:border-porcelain aria-expanded:border-porcelain aria-expanded:text-porcelain"
        >
          {open ? labels.readLess : labels.readMore}
          <span className="sr-only"> : {title}</span>
        </button>
        {canSpeak && (
          <button
            type="button"
            onClick={listen}
            className="type-ui rounded-full border border-graphite px-4 py-1.5 text-porcelain transition-colors hover:border-porcelain"
          >
            {speaking ? labels.stop : labels.listen}
            <span className="sr-only"> : {title}</span>
          </button>
        )}
        {after}
      </div>

      {/* L'histoire complète : dans la page, cachée tant qu'elle est repliée. */}
      <div id={storyId} hidden={!open} className="mt-5">
        <div className="space-y-4">
          {story.map((p) => (
            <p key={p} className="type-body max-w-[65ch] text-steel">
              {p}
            </p>
          ))}
        </div>
        <div className="mt-5 border-s border-graphite ps-4">
          <h4 className="type-eyebrow text-porcelain">{labels.surprise}</h4>
          <p className="type-body mt-3 max-w-[65ch] text-porcelain">{surprise}</p>
        </div>
        {note && (
          <p className="type-body mt-4 max-w-[65ch] text-steel">
            <strong className="font-semibold text-steel">{labels.note} </strong>
            {note}
          </p>
        )}
      </div>
    </>
  );
}
