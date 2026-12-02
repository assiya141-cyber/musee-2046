import type { Locale } from "@/i18n/config";

import ar from "./ar";
import en from "./en";
import fr from "./fr";
import type { SimpleText } from "./types";

const texts: Record<Locale, SimpleText> = { fr, ar, en };

export function simpleText(locale: Locale): SimpleText {
  return texts[locale];
}
