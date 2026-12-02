import type { Locale } from "@/i18n/config";

import ar from "./ar";
import en from "./en";
import fr from "./fr";
import type { VisiteText } from "./types";

const texts: Record<Locale, VisiteText> = { fr, ar, en };

export function visiteText(locale: Locale): VisiteText {
  return texts[locale];
}

export type { VisiteText };
