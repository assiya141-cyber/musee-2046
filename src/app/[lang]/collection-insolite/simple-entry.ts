import type { Locale } from "@/i18n/config";

import { items } from "./data";
import ar from "./i18n/ar";
import en from "./i18n/en";
import fr from "./i18n/fr";
import { itemIds, type InsoliteTexts } from "./i18n/types";

const texts: Record<Locale, InsoliteTexts> = { fr, ar, en };

/**
 * La Collection insolite, résumée pour la version simplifiée du musée
 * (/[lang]/simple) : le titre, l'introduction, un lien vers la page, et
 * pour chaque objet son année, son titre et « L'essentiel » (une phrase
 * simple), avec un lien vers son cartel complet.
 */
export function insoliteForSimple(locale: Locale) {
  const t = texts[locale];
  const page = `/${locale}/collection-insolite`;
  return {
    title: t.navLabel,
    intro: t.intro,
    href: page,
    linkLabel: t.simpleLink,
    essentialLabel: t.gallery.essentialLabel,
    items: itemIds.map((id) => ({
      id,
      year: items[id].year,
      title: t.items[id].title,
      essential: t.items[id].essential,
      href: `${page}#cartel-${id}`,
    })),
  };
}
