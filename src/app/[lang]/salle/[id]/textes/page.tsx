import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { hallText } from "@/app/[lang]/collections/_salle/hall-room-page";
import { CollectionsHeader } from "@/components/collections/collections-header";
import { HallTextVersion } from "@/components/exhibition/hall-text-version";
import { exhibitionUiTexts } from "@/components/exhibition/i18n";
import { locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { hallIds } from "@/i18n/types";

import { HALLS_WITH_TEXTS, hasTexts } from "../../hall-data";

export async function generateStaticParams() {
  return HALLS_WITH_TEXTS.map((id) => ({ id }));
}

/* Only the halls with texts are prerendered; any other id waits for its 404. */
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/[lang]/salle/[id]/textes">): Promise<Metadata> {
  const locale = await getLocale();
  const { id } = await params;
  if (!hasTexts(id)) notFound();
  const dict = await getDictionary(locale);
  const path = `/salle/${id}/textes`;
  return {
    title: `${exhibitionUiTexts[locale].room.textVersion} · ${dict.halls.items[id].title}`,
    description: exhibitionUiTexts[locale].lead,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
    },
  };
}

/**
 * A hall's written exhibitions (the texts the team approved for its old
 * room, kept when the halls moved to their corridors): every exhibition in
 * full, as plain HTML, linked from the corridor's entrance.
 */
export default async function HallTextsPage({ params }: PageProps<"/[lang]/salle/[id]/textes">) {
  const locale = await getLocale();
  const { id } = await params;
  if (!hasTexts(id)) notFound();
  const dict = await getDictionary(locale);
  const path = `/salle/${id}/textes`;

  return (
    <div className="relative isolate flex flex-1 flex-col bg-night">
      <CollectionsHeader
        locale={locale}
        t={dict.collections.nav}
        homeLabel={dict.header.homeLabel}
        navLabel={dict.header.navLabel}
        languageLabel={dict.header.languageLabel}
        tools={dict.header.tools}
        path={path}
        current={false}
      />
      {/* The header floats over the page: the text starts below it. */}
      <main id="contenu" className="pt-[var(--header-h)]">
        <h1 className="sr-only">{dict.halls.items[id].title}</h1>
        <HallTextVersion
          locale={locale}
          hallNumber={hallIds.indexOf(id) + 1}
          hallTitle={dict.halls.items[id].title}
          path={path}
          text={hallText(id, locale)}
          roomHref={`/${locale}/salle/${id}`}
        />
      </main>
    </div>
  );
}
