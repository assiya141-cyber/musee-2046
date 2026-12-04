"use client";

import type { ReactNode } from "react";

import { useRestored } from "@/components/memories/memory-store";

/**
 * Le conteneur de la page /avenir. Il indique en attribut combien de souvenirs
 * le visiteur a restaurés : avenir.css masque le compteur « 0 / 15 » de la
 * barre commune quand il vaut 0, sur cette page seulement (la barre et le
 * compteur, fichiers communs, ne sont pas modifiés).
 */
export function AvenirRoot({ children }: { children: ReactNode }) {
  const restored = useRestored();
  return (
    <div className="d1 avenir-page relative flex-1" data-memories={restored.length}>
      {children}
    </div>
  );
}
