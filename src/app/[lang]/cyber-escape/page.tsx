import type { Metadata } from "next";

import { pieces } from "@/content/pieces";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { PageHeader } from "../collection-insolite/_components/page-header";
import { EscapeGame } from "./_components/escape-game";
import { interceptedMessage } from "./_server/secrets";
import "./aman.css";
import { escapeFontVariables } from "./fonts";
import ar from "./i18n/ar";
import en from "./i18n/en";
import fr from "./i18n/fr";
import type { EscapeTexts } from "./i18n/types";
import { restoredMemoryIds } from "./locks";

const PATH = "cyber-escape";
const texts: Record<Locale, EscapeTexts> = { fr, ar, en };

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = texts[locale];
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}/${PATH}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/${PATH}`])),
    },
  };
}

/**
 * Cyber Escape Challenge (défi AMAN Technologies, Nuit de l'Info 2026).
 * A mission in three locks inside the museum: the visitor reopens the vault
 * where the memories of 2046 are kept, and gets three of the museum's own
 * future pieces back (the memory counter of the rest of the site goes up).
 *
 * The museum's header stays on top; below it, the section wears AMAN's
 * design language (aman.css). Answers are checked on the server (actions.ts).
 */
export default async function CyberEscapePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = texts[locale];

  const memories = restoredMemoryIds.map((id) => ({
    id,
    title: pieces.find((p) => p.id === id)?.title[locale] ?? id,
  }));

  return (
    <div className={`${escapeFontVariables} flex flex-1 flex-col bg-night`}>
      <div className="pb-[clamp(1rem,2vw,1.75rem)]">
        <PageHeader
          locale={locale}
          path={PATH}
          labels={{
            homeLabel: dict.header.homeLabel,
            navLabel: dict.header.navLabel,
            languageLabel: dict.header.languageLabel,
            home: dict.collections.nav.home,
            collections: dict.collections.nav.collections,
            current: t.navLabel,
          }}
        />
      </div>

      <main id="contenu" className="flex flex-1 flex-col">
        <EscapeGame
          locale={locale}
          t={t}
          intercepted={interceptedMessage(locale)}
          memories={memories}
          links={{ collections: `/${locale}/collections`, aiHall: `/${locale}/collections/ia` }}
        />
      </main>
    </div>
  );
}
