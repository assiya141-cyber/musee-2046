"use client";

import { useEffect, useId, useSyncExternalStore } from "react";

import type { Locale } from "@/i18n/config";

/**
 * Petit bouton rond « Écouter » (exigence 15 : accessible au plus grand nombre).
 * Lit le titre et le texte qui l'accompagnent avec la synthèse vocale du
 * navigateur (Web Speech API), dans la langue de la page. Un clic lit, un
 * second clic arrête ; un seul texte est lu à la fois sur toute la page.
 * Si le navigateur ne sait pas lire, le bouton n'apparaît pas.
 */
const SPEECH_LANG: Record<Locale, string> = { fr: "fr-FR", ar: "ar-SA", en: "en-US" };

/** Le bouton en train de lire (un seul pour toute la page). */
let current: string | null = null;
const listeners = new Set<() => void>();
function setCurrent(id: string | null) {
  current = id;
  listeners.forEach((fn) => fn());
}
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const noSubscribe = () => () => {};

/** Relie les morceaux par un point, sauf s'ils finissent déjà par une ponctuation. */
function joinParts(parts: string[]) {
  return parts
    .filter(Boolean)
    .map((p) => p.trim())
    .reduce((all, p) => (all === "" ? p : /[.!?…:؟]$/.test(all) ? `${all} ${p}` : `${all}. ${p}`), "");
}

type Props = {
  locale: Locale;
  /** Nom accessible, ex. « Écouter : {title} ». */
  label: string;
  /** Le titre lu en premier, et repris dans le nom du bouton. */
  title: string;
  /** Les textes lus après le titre. */
  text?: string[];
  className?: string;
};

export function ListenButton({ locale, label, title, text = [], className = "" }: Props) {
  const id = useId();
  const supported = useSyncExternalStore(noSubscribe, () => "speechSynthesis" in window, () => false);
  const playing = useSyncExternalStore(subscribe, () => current === id, () => false);

  // Si le bouton disparaît pendant la lecture (page quittée), la voix s'arrête.
  useEffect(
    () => () => {
      if (current === id) {
        window.speechSynthesis.cancel();
        setCurrent(null);
      }
    },
    [id],
  );

  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    synth.cancel();
    if (playing) {
      setCurrent(null);
      return;
    }
    const u = new SpeechSynthesisUtterance(joinParts([title, ...text]));
    u.lang = SPEECH_LANG[locale];
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(locale));
    if (voice) u.voice = voice;
    // Chaque lecture ne remet à zéro que son propre bouton.
    u.onend = u.onerror = () => {
      if (current === id) setCurrent(null);
    };
    setCurrent(id);
    synth.speak(u);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={label.replace("{title}", title)}
      className={`avenir-listen ${className}`}
    >
      {playing ? (
        <svg aria-hidden viewBox="0 0 16 16" className="size-3">
          <rect x="3" y="3" width="10" height="10" rx="1.5" fill="currentColor" />
        </svg>
      ) : (
        <svg aria-hidden viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="size-4">
          <path d="M3.5 7.5h2.5l4-3.5v12l-4-3.5H3.5z" />
          <path d="M13 7.2a4 4 0 0 1 0 5.6M15.3 5a7 7 0 0 1 0 10" />
        </svg>
      )}
    </button>
  );
}
