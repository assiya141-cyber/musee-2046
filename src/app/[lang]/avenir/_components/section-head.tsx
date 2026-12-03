import type { ReactNode } from "react";

import type { Locale } from "@/i18n/config";

import { ListenButton } from "./listen";

type Props = {
  /** id du <h2>, relié à la section par aria-labelledby. */
  id: string;
  /** Surtitre « Étape n · … » */
  eyebrow: string;
  intro: string;
  /** Le titre en texte simple, pour la lecture à voix haute. */
  speak: string;
  locale: Locale;
  /** « Écouter : {title} » */
  listen: string;
  /** Le titre peut recevoir le focus (après « Descendre »). */
  focusable?: boolean;
  children: ReactNode;
};

/**
 * En-tête de section : surtitre « Étape n », grand titre, bouton d'écoute et
 * phrase d'introduction. Même hiérarchie partout sur la page (DESIGN1 §3.2).
 */
export function SectionHead({ id, eyebrow, intro, speak, locale, listen, focusable, children }: Props) {
  return (
    <div>
      <p className="d1-strong d1-steel d1-reveal">{eyebrow}</p>
      <div className="d1-reveal mt-3 flex items-start gap-4">
        <h2 id={id} tabIndex={focusable ? -1 : undefined} className="d1-section min-w-0 text-balance outline-none!">
          {children}
        </h2>
        <ListenButton locale={locale} label={listen} title={speak} text={[intro]} className="mt-[0.4em]" />
      </div>
      <p className="d1-lead d1-steel d1-reveal mt-5 max-w-[40rem]">{intro}</p>
    </div>
  );
}
