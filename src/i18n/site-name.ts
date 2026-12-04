import type { Locale } from "./config";

/**
 * The museum's name in each language: header, footer, tab title, logo.
 * One place, so the name never differs from one page to another.
 */
export const siteName: Record<Locale, string> = {
  fr: "Musée 2046",
  en: "Museum 2046",
  ar: "متحف 2046",
};

/** The word written on the top arc of the round logo (the year goes on the bottom arc). */
export const badgeWord: Record<Locale, string> = {
  fr: "MUSÉE",
  en: "MUSEUM",
  ar: "متحف",
};

/** The main navigation's link to the museum's exit, /avenir (added by D1Bars on every page). */
export const avenirNav: Record<Locale, string> = {
  fr: "Construire l’avenir",
  en: "Build the future",
  ar: "ابنِ المستقبل",
};
