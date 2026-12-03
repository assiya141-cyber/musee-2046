import type { Metadata } from "next";
import Link from "next/link";

import { ArrowIcon } from "@/components/icons";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { PageHeader } from "./_components/page-header";
import { StorySection } from "./_components/story/story-section";
import { items } from "./data";
import ar from "./i18n/ar";
import en from "./i18n/en";
import fr from "./i18n/fr";
import { itemIds, type InsoliteTexts } from "./i18n/types";

const PATH = "collection-insolite";
const texts: Record<Locale, InsoliteTexts> = { fr, ar, en };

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

/** Petit losange doré, comme dans les listes de la page d'accueil. */
function Diamond() {
  return (
    <span
      aria-hidden
      className="mt-[0.55em] size-1.5 shrink-0 rotate-45 bg-steel"
    />
  );
}

/**
 * Collection insolite (exigence 8) : sept réussites réelles de 2006 à 2026,
 * chacune avec son type (exigence 3), son origine humaine (exigence 4),
 * son histoire (exigence 5) et ses sources vérifiables (exigence 16).
 */
export default async function CollectionInsolitePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = texts[locale];
  const home = `/${locale}`;

  return (
    <div className="bg-gallery-black relative flex-1">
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
        tools={dict.header.tools}
      />

      <main id="contenu" className="pb-[clamp(4rem,9vw,8rem)]">
        {/* Les histoires se racontent dans le cabinet : le titre (h1), puis les sept cartels courts,
            à côté de la scène 3D qui reste à l'écran (exigences 5, 8, 15, 18). */}
        <StorySection
          locale={locale}
          hero={{ eyebrow: t.eyebrow, title: t.title, intro: t.intro }}
          t={{ cabinet: t.cabinet, story: t.story }}
          labels={{
            yearLabel: t.gallery.yearLabel,
            placeLabel: t.gallery.placeLabel,
            archiveTag: t.legend.archiveTag,
            sourceLink: t.gallery.sourceLink,
            cartel: {
              essential: t.gallery.essentialLabel,
              readMore: t.gallery.readMore,
              readLess: t.gallery.readLess,
              listen: t.gallery.listen,
              stop: t.gallery.stop,
              surprise: t.gallery.surpriseLabel,
              note: t.gallery.noteLabel,
            },
          }}
          pieces={itemIds.map((id, i) => {
            const item = items[id];
            const it = t.items[id];
            return {
              id,
              num: String(i + 1).padStart(2, "0"),
              year: item.year,
              title: it.title,
              short: it.short,
              place: it.place,
              essential: it.essential,
              story: it.story,
              surprise: it.surprise,
              note: it.note,
              kind: { label: t.legend.kindLabel, value: t.legend.kinds[item.kind], hint: t.legend.kindHints[item.kind] },
              origin: {
                label: t.legend.originLabel,
                value: t.legend.origins[item.origin].name,
                hint: t.legend.origins[item.origin].hint,
              },
            };
          })}
        />

        <div className="wrap">
          {/* Les souvenirs qui s'effacent (exigence 14) */}
          <p className="type-body mt-[clamp(2rem,4vw,3rem)] max-w-[48rem] border-s border-graphite ps-5 text-steel">
            {t.memory}
          </p>

          {/* Fin de salle */}
          <section
            aria-labelledby="suite-titre"
            className="mt-[clamp(2rem,4vw,3.5rem)] border-t border-hairline pt-[clamp(1.5rem,3vw,2.5rem)]"
          >
            <h2
              id="suite-titre"
              className="type-hall-title text-balance text-porcelain"
            >
              {t.outro.heading}
            </h2>
            <p className="type-lead mt-4 max-w-[40rem] text-steel">
              {t.outro.text}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href={`${home}/exposition`} className="btn-gold">
                {t.outro.exposition}
                <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
              </Link>
              <Link href={`${home}/collections`} className="nav-link">
                {t.outro.collections}
              </Link>
              <Link href={home} className="nav-link">
                {t.outro.home}
              </Link>
            </div>
          </section>

          {/* Sources */}
          <section
            id="sources"
            aria-labelledby="sources-titre"
            className="mt-[clamp(2rem,4vw,3.5rem)] border-t border-hairline pt-[clamp(1.5rem,3vw,2.5rem)]"
          >
            <h2
              id="sources-titre"
              className="type-hall-title text-balance text-porcelain"
            >
              {t.sources.heading}
            </h2>
            <p className="type-body mt-4 text-steel">{t.sources.intro}</p>

            <ol className="mt-6 grid gap-x-8 gap-y-5 md:grid-cols-2 lg:grid-cols-3">
              {itemIds.map((id) => (
                <li key={id} id={`sources-${id}`} className="scroll-mt-6">
                  <h3 className="type-ui text-porcelain">
                    <a href={`#cartel-${id}`} className="hover:text-porcelain">
                      {t.items[id].title}
                    </a>
                  </h3>
                  <ul className="type-small mt-2 grid gap-2">
                    {items[id].sources.map((source, s) => (
                      <li key={source.url} className="flex gap-3">
                        <Diamond />
                        <span>
                          <a
                            href={source.url}
                            hrefLang={source.lang}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="break-words text-sky-link underline-offset-4 hover:underline"
                          >
                            {t.items[id].sources[s]}
                            <span className="sr-only"> {t.sources.newTab}</span>
                          </a>
                          {source.lang !== locale && (
                            <span className="text-steel">
                              {" "}
                              ({t.sources.languages[source.lang]})
                            </span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </main>
    </div>
  );
}
