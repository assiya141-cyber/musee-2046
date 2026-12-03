"use client";

import { useSyncExternalStore, type ReactNode } from "react";

import { ArrowIcon } from "@/components/icons";
import "./avenir.css";

/**
 * « Descendre » : au chargement, seul le retour de 2046 est visible. Le reste
 * de la page apparaît au clic (exigence 14 : on revient doucement en 2026),
 * puis la page défile jusqu'à la première section et le focus clavier s'y pose.
 * Le choix est gardé pendant la visite (sessionStorage) : en revenant sur la
 * page, tout est déjà ouvert. Sans JavaScript, tout reste visible (<noscript>).
 */
const KEY = "musee2046.avenir.ouvert";
const CONTENT_ID = "avenir-suite";
const FIRST_ID = "monde";
/** Le titre de la première section reçoit le focus (lu par les lecteurs d'écran). */
const FOCUS_ID = "monde-titre";

const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function isOpen() {
  try {
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}
function open() {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // Navigation privée stricte : la page s'ouvre quand même, sans mémoire.
  }
  opened = true;
  listeners.forEach((fn) => fn());
}
/** Ouvert dans cet onglet, même si sessionStorage est refusé. */
let opened = false;
const useOpen = () => useSyncExternalStore(subscribe, () => opened || isOpen(), () => false);

/** Le bouton du hero : un vrai <button>, donc Entrée et Espace marchent d'office. */
export function RevealButton({ label }: { label: string }) {
  const isOpenNow = useOpen();

  const go = () => {
    open();
    // On attend que les sections soient affichées avant de défiler.
    requestAnimationFrame(() => {
      const target = document.getElementById(FIRST_ID);
      if (!target) return;
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
      document.getElementById(FOCUS_ID)?.focus({ preventScroll: true });
    });
  };

  return (
    <button type="button" onClick={go} aria-controls={CONTENT_ID} aria-expanded={isOpenNow} className="d1-btn-outline">
      {label}
      <ArrowIcon className="size-[1em] rotate-90" />
    </button>
  );
}

/** Le reste de la page, caché (hidden : ni vu, ni lu, ni atteint au clavier) avant le clic. */
export function RevealContent({ children }: { children: ReactNode }) {
  const isOpenNow = useOpen();
  return (
    <>
      <noscript>
        <style>{`#${CONTENT_ID}{display:block!important}`}</style>
      </noscript>
      <div id={CONTENT_ID} hidden={!isOpenNow} className="avenir-reveal">
        {children}
      </div>
    </>
  );
}
