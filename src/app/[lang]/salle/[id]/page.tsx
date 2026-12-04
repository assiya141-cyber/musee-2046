import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";

import { CollectionsHeader } from "@/components/collections/collections-header";
import { HallCorridor } from "@/components/hall/hall-corridor";
import { NovaRobot } from "@/components/nova/nova-robot";
import { Timeline } from "@/components/timeline/timeline";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { hallIds, type Dictionary, type HallId } from "@/i18n/types";

import { novaCorridorPlace, novaHalls } from "@/app/[lang]/collections/_salle/nova";

import { hallHref, hallPieces, hasPieces, pieceHallOf, textsHref } from "../hall-data";
import { salleText } from "../i18n";

/** The five halls, prerendered in every language. */
export async function generateStaticParams() {
  return hallIds.filter(hasPieces).map((id) => ({ id }));
}

/*
 * The five halls are prerendered (above), so reaching one is instant; only
 * an unknown id waits for its 404. That wait is allowed here.
 */
export const instant = false;

/** The hall after this one, in the museum's order (back to the first after the last). */
function nextHall(id: HallId, locale: Locale, dict: Dictionary) {
  const n = hallIds[(hallIds.indexOf(id) + 1) % hallIds.length];
  return { id: n, title: dict.halls.items[n].title, href: hallHref(locale, n) };
}

const isHallId = (id: string): id is HallId => (hallIds as readonly string[]).includes(id);

export async function generateMetadata({ params }: PageProps<"/[lang]/salle/[id]">): Promise<Metadata> {
  const locale = await getLocale();
  const { id } = await params;
  if (!isHallId(id)) notFound();
  const dict = await getDictionary(locale);
  const t = salleText(locale);
  return {
    title: t.meta.title.replace("{hall}", dict.halls.items[id].title),
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}/salle/${id}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/salle/${id}`])),
    },
  };
}

/**
 * A hall (reference/DESIGN.md §4.3): reached from its display in the
 * rotunda (/collections). A long 3D gallery: the past on the left wall,
 * the memories of the future on the right; scrolling walks through time,
 * with the timeline at the foot of the screen.
 */
export default async function SallePage({ params }: PageProps<"/[lang]/salle/[id]">) {
  const locale = await getLocale();
  const { id } = await params;
  if (!isHallId(id)) notFound();
  // A hall without a corridor of pieces (humanity) lives in its own room.
  if (!hasPieces(id)) redirect(hallHref(locale, id));
  const dict = await getDictionary(locale);
  const t = salleText(locale);
  const home = `/${locale}`;

  return (
    <div className="relative isolate flex-1 bg-space">
      <div className="hall-header fixed inset-x-0 top-0 z-30">
        <CollectionsHeader
          locale={locale}
          t={dict.collections.nav}
          homeLabel={dict.header.homeLabel}
          navLabel={dict.header.navLabel}
          languageLabel={dict.header.languageLabel}
          tools={dict.header.tools}
          path={`/salle/${id}`}
          current={false}
        />
      </div>

      <main id="contenu">
        <HallCorridor
          locale={locale}
          hall={pieceHallOf(id)}
          hallTitle={dict.halls.items[id].title}
          pieces={hallPieces(id, locale)}
          t={t}
          eras={{ today: dict.timeline.today }}
          backHref={`${home}/collections`}
          textsHref={textsHref(locale, id)}
          otherHalls={hallIds.filter((h) => h !== id).map((h) => ({ id: h, title: dict.halls.items[h].title, href: hallHref(locale, h) }))}
          rank={{ n: hallIds.indexOf(id) + 1, total: hallIds.length }}
          next={nextHall(id, locale, dict)}
        />
      </main>

      <Timeline t={dict.timeline} />
      {/* NOVA, the guide: she presents this hall and walks the visitor to its pieces. */}
      <NovaRobot locale={locale} place={novaCorridorPlace(id, locale)} halls={novaHalls(dict, locale)} />
    </div>
  );
}
