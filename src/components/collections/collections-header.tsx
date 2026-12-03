import { D1Bars } from "@/components/d1/d1-header";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

/**
 * Header of the collections, the halls, the guided tour and the accessible
 * version: the DESIGN1 two bars (DESIGN1.md §6.1–6.2), laid over the page,
 * so the identity carries across the whole museum.
 */
export function CollectionsHeader({ locale, t, homeLabel, navLabel, languageLabel, tools, path = "/collections", current = true }: {
  locale: Locale;
  t: Dictionary["collections"]["nav"];
  homeLabel: string;
  navLabel: string;
  languageLabel: string;
  tools: Dictionary["header"]["tools"];
  /** Page the language switch keeps the visitor on (default: the 2046 hall). */
  path?: string;
  /** Whether this page is the Collections page itself. */
  current?: boolean;
}) {
  const home = `/${locale}`;
  return (
    <D1Bars
      overlay
      locale={locale}
      path={path}
      homeLabel={homeLabel}
      navLabel={navLabel}
      languageLabel={languageLabel}
      tools={tools}
      items={[
        { href: home, label: t.home },
        { href: `${home}/collections`, label: t.collections, current },
        { href: `${home}/visite`, label: t.visit, current: path === "/visite" },
      ]}
    />
  );
}
