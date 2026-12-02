/**
 * Supported languages. French is the default; Arabic is right-to-left.
 * Shared by the proxy (redirects), the root layout (<html lang dir>) and
 * the language switcher.
 */

export const locales = ["fr", "ar", "en"] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "fr";

/** Remembers the visitor's last choice; read by the proxy on `/`. */
export const LOCALE_COOKIE = "NEXT_LOCALE";

export function isLocale(value: string | undefined): value is Locale {
  return (locales as readonly string[]).includes(value ?? "");
}

export type Direction = "ltr" | "rtl";

export function directionOf(locale: Locale): Direction {
  return locale === "ar" ? "rtl" : "ltr";
}

/** Labels for the switcher: short code shown, full native name for assistive tech. */
export const localeLabels: Record<Locale, { short: string; native: string }> = {
  fr: { short: "FR", native: "Français" },
  ar: { short: "AR", native: "العربية" },
  en: { short: "EN", native: "English" },
};
