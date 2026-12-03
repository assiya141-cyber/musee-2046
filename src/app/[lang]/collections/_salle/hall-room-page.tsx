import type { Metadata } from "next";

import { CollectionsHeader } from "@/components/collections/collections-header";
import { HallTextVersion, type HallText } from "@/components/exhibition/hall-text-version";
import { exhibitionUiTexts } from "@/components/exhibition/i18n";
import { steleCards } from "@/components/exhibition/stele-card";
import { StelePanels } from "@/components/exhibition/stele-panels";
import { RoomVisit } from "@/components/museum/room-visit";
import { NovaRobot } from "@/components/nova/nova-robot";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { hallIds, type HallId } from "@/i18n/types";

import { iaContent } from "../ia/i18n";
import { medecineContent } from "../medecine/i18n";
import { novaHallPlace, novaHalls } from "./nova";
import { hallPath } from "./slugs";

/** What each hall has to read, in this language (approved texts only). */
function hallText(id: HallId, locale: Locale): HallText {
  if (id === "ai") {
    const data = iaContent[locale];
    return data ? { kind: "document", data } : { kind: "pending" };
  }
  if (id === "medicine") {
    const data = medecineContent[locale];
    return data ? { kind: "structured", data } : { kind: "pending" };
  }
  return { kind: "preparing" };
}

export async function hallMetadata(id: HallId): Promise<Metadata> {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const path = hallPath(id);
  return {
    title: dict.halls.items[id].title,
    description: exhibitionUiTexts[locale].lead,
    alternates: {
      canonical: `/${locale}${path}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])),
    },
  };
}

/**
 * One hall of the museum, its page: the hall's room in 3D, entered through
 * its display (RoomVisit), and right below it, on the same page, the
 * accessible text version of its exhibitions (HallTextVersion, #texte).
 * NOVA, the guide, stands in the room and presents this hall (NovaRobot).
 */
export async function HallRoomPage({ id }: { id: HallId }) {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const ui = exhibitionUiTexts[locale];
  const path = hallPath(id);
  const number = hallIds.indexOf(id) + 1;
  const title = dict.halls.items[id].title;
  // Hall 1's steles: its approved exhibitions (in French while not translated).
  const steleDoc = id === "ai" ? (iaContent[locale] ?? iaContent.fr) : null;
  const steleInFrench = id === "ai" && !iaContent[locale];
  const text = hallText(id, locale);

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
      />

      <main id="contenu">
        <section id="salle" aria-labelledby="salle-titre" className="relative h-svh min-h-[28rem] overflow-hidden bg-space">
          <RoomVisit
            hallId={id}
            rtl={locale === "ar"}
            label={ui.room.sceneLabel(title)}
            eyebrow={ui.hallLabel(number)}
            title={title}
            backLabel={ui.room.backToHall}
            backHref={`/${locale}/collections`}
            textLabel={ui.room.textVersion}
            lookHint={dict.collections.lookHint}
            recenter={dict.collections.recenter}
            steles={steleDoc ? steleCards(steleDoc) : undefined}
            steleTexts={
              steleDoc
                ? { label: ui.steles.label, discover: ui.steles.discover, inFrench: steleInFrench ? ui.steles.inFrench : undefined }
                : undefined
            }
          />
          <NovaRobot
            locale={locale}
            place={novaHallPlace(id, text)}
            halls={novaHalls(dict, locale)}
            rotundaHref={`/${locale}/collections`}
          />
        </section>

        {steleDoc && <StelePanels locale={locale} doc={steleDoc} inFrench={steleInFrench} />}

        <HallTextVersion locale={locale} hallNumber={number} hallTitle={title} path={path} text={text} />
      </main>
    </div>
  );
}
