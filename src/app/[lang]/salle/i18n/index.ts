import type { Locale } from "@/i18n/config";

import ar from "./ar";
import en from "./en";
import fr from "./fr";
import type { SalleText } from "./types";

const texts: Record<Locale, SalleText> = { fr, ar, en };

/** The halls' texts in this language (server side: pass what the client needs as props). */
export function salleText(locale: Locale): SalleText {
  return texts[locale];
}

export type { SalleText };
