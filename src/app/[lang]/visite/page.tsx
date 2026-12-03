import type { Metadata } from "next";

import { CollectionsHeader } from "@/components/collections/collections-header";
import { TourPlayer } from "@/components/tour/tour-player";
import { locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { hallIds } from "@/i18n/types";

import { hallPieces, pieceHallOf } from "../salle/hall-data";
import { salleText } from "../salle/i18n";
import { visiteText } from "./i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = visiteText(locale);
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}/visite`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/visite`])),
    },
  };
}

/** The guided tour: the rotunda, then the five halls piece by piece (TourPlayer). */
export default async function VisitePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const c = dict.collections;
  const home = `/${locale}`;

  return (
    <div className="relative isolate flex h-svh min-h-[28rem] flex-1 flex-col overflow-hidden bg-space">
      <div className="hall-header fixed inset-x-0 top-0 z-30">
        <CollectionsHeader
          locale={locale}
          t={c.nav}
          homeLabel={dict.header.homeLabel}
          navLabel={dict.header.navLabel}
          languageLabel={dict.header.languageLabel}
          tools={dict.header.tools}
          path="/visite"
          current={false}
        />
      </div>
      <main id="contenu" className="absolute inset-0">
        <TourPlayer
          locale={locale}
          halls={hallIds.map((id) => ({ id, title: dict.halls.items[id].title, pieceHall: pieceHallOf(id), pieces: hallPieces(id, locale) }))}
          t={visiteText(locale)}
          salle={salleText(locale)}
          room={{
            label: c.sceneLabel,
            title: c.title,
            description: `${c.subtitle} ${c.intro.join(" ")}`,
            hallsLabel: c.cardsLabel,
            halls: hallIds.map((id) => ({ id, title: dict.halls.items[id].title, href: `${home}/salle/${id}` })),
            finale: c.finale,
            loading: c.loading,
          }}
          eras={{ today: dict.timeline.today }}
        />
      </main>
    </div>
  );
}
