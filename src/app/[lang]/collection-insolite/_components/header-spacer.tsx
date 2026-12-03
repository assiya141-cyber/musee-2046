"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Garde la place de l'en-tête DESIGN1, posé au-dessus de la page (D1Bars, mode `overlay`).
 * Avant la mesure (et côté serveur) : la hauteur commune `--header-h` de DESIGN1.
 * Ensuite : la vraie hauteur des barres, mesurée en direct (texte agrandi avec A+,
 * écran étroit…), pour que le contenu commence toujours juste dessous.
 * Les barres doivent être l'élément juste avant celui-ci.
 */
export function HeaderSpacer() {
  const ref = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const bars = ref.current?.previousElementSibling;
    if (!(bars instanceof HTMLElement)) return;
    const observer = new ResizeObserver(() => setHeight(bars.offsetHeight));
    observer.observe(bars);
    return () => observer.disconnect();
  }, []);

  return <div ref={ref} aria-hidden className="h-(--header-h) print:hidden" style={height ? { height } : undefined} />;
}
