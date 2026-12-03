import { D1Bars } from "@/components/d1/d1-header";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";
import type { Dictionary } from "@/i18n/types";

import { HeaderSpacer } from "./header-spacer";

/**
 * En-tête des pages Collection insolite, Exposition éphémère et Construire l'avenir.
 * Ce sont les deux barres communes de DESIGN1 (DESIGN1.md §6.1–6.2), les mêmes que
 * sur les Collections et les Salles : la marque, les liens, les langues (qui restent
 * sur la page en cours), puis les outils communs (souvenirs, visite guidée, A+…).
 * Elles sont posées au-dessus de la page ; HeaderSpacer leur garde exactement leur place
 * (hauteur mesurée), pour que le contenu commence toujours dessous.
 *
 * `tools` est facultatif : sans lui, les textes des outils viennent du dictionnaire commun
 * (la page Construire l'avenir, gérée par une autre membre, ne le passe pas).
 */
export async function PageHeader({
  locale,
  path,
  labels,
  tools,
}: {
  locale: Locale;
  /** Chemin de la page sans la langue, ex. "collection-insolite". */
  path: string;
  labels: {
    homeLabel: string;
    navLabel: string;
    languageLabel: string;
    home: string;
    collections: string;
    current: string;
  };
  tools?: Dictionary["header"]["tools"];
}) {
  const home = `/${locale}`;
  const toolTexts = tools ?? (await getDictionary(locale)).header.tools;
  return (
    <>
      <D1Bars
        overlay
        locale={locale}
        path={`/${path}`}
        homeLabel={labels.homeLabel}
        navLabel={labels.navLabel}
        languageLabel={labels.languageLabel}
        tools={toolTexts}
        items={[
          { href: home, label: labels.home },
          { href: `${home}/collections`, label: labels.collections },
          { href: `${home}/${path}`, label: labels.current, current: true },
        ]}
      />
      <HeaderSpacer />
    </>
  );
}
