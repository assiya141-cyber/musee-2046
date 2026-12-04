"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";

import { ArrowIcon } from "@/components/icons";
import "./avenir.css";

/**
 * « Descendre » : au chargement, seul le retour de 2046 est visible. Le reste
 * de la page apparaît au clic (exigence 14 : on revient doucement en 2026),
 * puis la page défile jusqu'à la première section et le focus clavier s'y pose.
 * Chaque chargement repart du hero. Seule exception : un lien qui vise une
 * section de la suite (ex. /fr/avenir#monde) l'ouvre directement.
 * Sans JavaScript, tout reste visible (<noscript>).
 */
const CONTENT_ID = "avenir-suite";
const FIRST_ID = "monde";
/** Le titre de la première section reçoit le focus (lu par les lecteurs d'écran). */
const FOCUS_ID = "monde-titre";

/** Ouvert dans cette page (remis à zéro à chaque chargement). */
let opened = false;
const listeners = new Set<() => void>();
function subscribe(fn: () => void) {
  listeners.add(fn);
  window.addEventListener("hashchange", fn);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("hashchange", fn);
  };
}
/** Vrai si l'adresse vise une section cachée (#monde, #mission-titre…). */
function hashInside() {
  const id = decodeURIComponent(location.hash.slice(1));
  return id !== "" && !!document.getElementById(CONTENT_ID)?.querySelector(`[id="${CSS.escape(id)}"]`);
}
function open() {
  opened = true;
  listeners.forEach((fn) => fn());
}
const useOpen = () => useSyncExternalStore(subscribe, () => opened || hashInside(), () => false);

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
  // En quittant la page (navigation interne), on referme : le prochain passage repart du hero.
  useEffect(
    () => () => {
      opened = false;
    },
    [],
  );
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
