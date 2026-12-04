import type { Metadata } from "next";
import Link from "next/link";

import { CollectionsHeader } from "@/components/collections/collections-header";
import { ArrowIcon, DocumentIcon } from "@/components/icons";
import { MuseumRoom } from "@/components/museum/museum-room";
import { novaTexts } from "@/components/nova/i18n";
import { NovaRobot } from "@/components/nova/nova-robot";
import { RoomLoader } from "@/components/museum/room-loader";
import { locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { hallIds } from "@/i18n/types";

import { hallHref } from "../salle/hall-data";

import { SkyDrift } from "./sky-drift";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { collections } = await getDictionary(locale);
  return {
    title: collections.meta.title,
    description: collections.meta.description,
    alternates: {
      canonical: `/${locale}/collections`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/collections`])),
    },
  };
}

/**
 * "Explore the Museum": the 2046 hall (ph.png), the destination of the
 * journey from the homepage. One screen: the hall in 3D, seen in first
 * person, with the five exhibition displays in its curved wall; the visitor
 * looks around by dragging, and walks into a hall by choosing it: its
 * corridor of pieces (/[lang]/salle/<id>, via hallHref). The title
 * is inscribed above the middle display and each display is a link to its
 * hall (MuseumRoom lays them onto the 3D architecture). NOVA, the guide,
 * stands beside the visitor in a lower corner (NovaRobot). Two small
 * controls in the lower corners: back home, and the sources and credits.
 * No year slider here: the sky drifts slowly by itself (SkyDrift), and the
 * bottom of the screen is freed for the corners (.collections-hall in globals.css).
 */
export default async function CollectionsPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = dict.collections;
  const home = `/${locale}`;

  return (
    <div className="collections-hall relative isolate flex h-svh min-h-[28rem] flex-1 flex-col overflow-hidden bg-space">
      <CollectionsHeader
        locale={locale}
        t={t.nav}
        homeLabel={dict.header.homeLabel}
        navLabel={dict.header.navLabel}
        languageLabel={dict.header.languageLabel}
        tools={dict.header.tools}
      />

      <main id="contenu" className="absolute inset-0">
        <MuseumRoom
          label={t.sceneLabel}
          rtl={locale === "ar"}
          title={t.title}
          description={`${t.subtitle} ${t.intro.join(" ")}`}
          hallsLabel={t.cardsLabel}
          halls={hallIds.map((id) => ({ id, title: dict.halls.items[id].title, href: hallHref(locale, id) }))}
          lookHint={t.lookHint}
          recenter={t.recenter}
          finale={t.finale}
        />
        <NovaRobot label={novaTexts[locale].greet} welcome={novaTexts[locale].welcome} voice={novaTexts[locale].voice} rtl={locale === "ar"} />
      </main>

      <footer className="hall-corners wrap pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 pb-[clamp(0.9rem,2.4svh,1.6rem)]">
        <Link href={home} className="hall-corner pointer-events-auto">
          <ArrowIcon className="size-[1.1em] -scale-x-100 rtl:scale-x-100" />
          <span className="hall-corner-text">{t.backHome}</span>
        </Link>
        <Link href={`${home}#credits`} className="hall-corner pointer-events-auto">
          <DocumentIcon className="size-[1.1em]" />
          <span className="hall-corner-text">{t.credits}</span>
        </Link>
      </footer>

      <SkyDrift />

      <RoomLoader label={t.loading.label} lines={t.loading.lines} />
    </div>
  );
}
