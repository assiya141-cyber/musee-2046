"use client";

import { useEffect, useId, useState } from "react";

/**
 * Une étiquette de cartel (« Type · Découverte », « Origine · Hasard heureux ») avec son
 * explication dans une info-bulle. Elle remplace la section « Comment lire un cartel ».
 *
 * Accessibilité (WCAG 1.4.13) :
 * - c'est un vrai bouton : on l'atteint au clavier (Tab) ;
 * - l'explication s'affiche au survol ET au focus, et reste visible quand la souris passe dessus ;
 * - Échap la ferme ; au toucher, un appui l'ouvre, un second la ferme ;
 * - les lecteurs d'écran l'entendent toujours, même fermée (`aria-describedby`).
 */
export function TermTooltip({ label, value, hint }: { label: string; value: string; hint: string }) {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const open = (hover || focus || pinned) && !dismissed;

  // Échap ferme l'info-bulle, où que soit le focus.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setDismissed(true);
      setPinned(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => {
        setHover(true);
        setDismissed(false);
      }}
      onMouseLeave={() => setHover(false)}
    >
      <button
        type="button"
        aria-describedby={id}
        onFocus={() => {
          setFocus(true);
          setDismissed(false);
        }}
        onBlur={() => {
          setFocus(false);
          setPinned(false);
        }}
        onClick={() => {
          setPinned((p) => !p);
          setDismissed(false);
        }}
        className="type-small flex cursor-help items-center gap-2 rounded-full border border-graphite px-3 py-1 transition-colors hover:border-porcelain"
      >
        <span className="text-steel">{label}</span>
        <span className="text-porcelain">{value}</span>
      </button>
      {/* L'espace sous la bulle fait partie de la zone survolée : la souris peut y passer sans la fermer. */}
      <span
        role="tooltip"
        id={id}
        hidden={!open}
        className="absolute bottom-full start-0 z-20 w-max max-w-[min(18rem,80vw)] pb-2"
      >
        <span className="glass-panel type-small block rounded-[20px] px-4 py-3 text-porcelain">{hint}</span>
      </span>
    </span>
  );
}
