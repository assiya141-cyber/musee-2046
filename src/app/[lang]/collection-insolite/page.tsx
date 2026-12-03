import type { Metadata } from "next";
import Link from "next/link";

import { ArrowIcon } from "@/components/icons";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { CabinetSection } from "./_components/cabinet/cabinet-section";
import { CartelStory } from "./_components/cartel-story";
import { PageHeader } from "./_components/page-header";
import { items } from "./data";
import ar from "./i18n/ar";
import en from "./i18n/en";
import fr from "./i18n/fr";
import {
  itemIds,
  type ItemKind,
  type ItemOrigin,
  type InsoliteTexts,
} from "./i18n/types";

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
  const kinds = Object.keys(t.legend.kinds) as ItemKind[];
  const origins = Object.keys(t.legend.origins) as ItemOrigin[];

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
        {/* En haut : le cabinet des curiosités en 3D, plein écran, avec le titre (h1) par-dessus ;
            juste dessous, les sept boutons et le petit cartel. Les cartels HTML restent plus bas. */}
        <CabinetSection
          hero={{ eyebrow: t.eyebrow, title: t.title, intro: t.intro }}
          t={t.cabinet}
          essentialLabel={t.gallery.essentialLabel}
          pieces={itemIds.map((id, i) => ({
            id,
            num: String(i + 1).padStart(2, "0"),
            year: items[id].year,
            title: t.items[id].title,
            place: t.items[id].place,
            essential: t.items[id].essential,
            object: t.cabinet.objects[id],
          }))}
        />

        <div className="wrap">
          {/* Les souvenirs qui s'effacent (exigence 14) */}
          <p className="type-body mt-[clamp(2.5rem,5vw,4rem)] max-w-[48rem] border-s border-graphite ps-5 text-steel">
            {t.memory}
          </p>

          {/* Légende des étiquettes */}
          <section
            aria-labelledby="legende-titre"
            className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]"
          >
            <h2
              id="legende-titre"
              className="type-hall-title text-balance text-porcelain"
            >
              {t.legend.heading}
            </h2>
            <p className="type-body mt-4 max-w-[40rem] text-steel">
              {t.legend.intro}
            </p>

            <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,16rem)_1fr]">
              <div>
                <h3 className="type-eyebrow text-porcelain">{t.legend.kindLabel}</h3>
                <ul className="type-body mt-4 grid gap-2 text-porcelain">
                  {kinds.map((k) => (
                    <li key={k} className="flex gap-3">
                      <Diamond />
                      {t.legend.kinds[k]}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="type-eyebrow text-porcelain">
                  {t.legend.originLabel}
                </h3>
                <dl className="type-body mt-4 grid gap-x-8 gap-y-3 sm:grid-cols-2">
                  {origins.map((o) => (
                    <div key={o} className="flex gap-3">
                      <Diamond />
                      <div>
                        <dt className="text-porcelain">
                          {t.legend.origins[o].name}
                        </dt>
                        <dd className="text-steel">
                          {t.legend.origins[o].hint}
                        </dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </section>

          {/* La vitrine : les cartels */}
          <section
            aria-labelledby="vitrine-titre"
            className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]"
          >
            <h2
              id="vitrine-titre"
              className="type-hall-title text-balance text-porcelain"
            >
              {t.gallery.heading}
            </h2>

            <ol className="mt-8 grid gap-[clamp(1.25rem,2.5vw,2rem)] lg:grid-cols-2">
              {itemIds.map((id, i) => {
                const item = items[id];
                const it = t.items[id];
                return (
                  <li key={id} id={`cartel-${id}`} className="scroll-mt-6">
                    <article
                      aria-labelledby={`cartel-${id}-titre`}
                      className="bg-charcoal-stage shadow-[inset_0_1px_0_var(--hairline)] flex h-full flex-col rounded-[28px] p-[clamp(1.25rem,2.5vw,2.25rem)]"
                    >
                      <p className="type-small flex flex-wrap items-baseline gap-x-3 gap-y-1 text-steel">
                        <span aria-hidden className="font-latin text-porcelain">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>
                          <span className="sr-only">
                            {t.gallery.yearLabel}{" "}
                          </span>
                          <span className="font-latin text-porcelain">
                            {item.year}
                          </span>
                        </span>
                        <span aria-hidden>·</span>
                        <span>
                          <span className="sr-only">
                            {t.gallery.placeLabel}{" "}
                          </span>
                          {it.place}
                        </span>
                      </p>

                      <h3
                        id={`cartel-${id}-titre`}
                        className="type-tagline mt-3 text-balance text-porcelain"
                      >
                        {it.title}
                      </h3>

                      <dl className="type-small mt-4 flex flex-wrap gap-2">
                        <div className="flex items-center gap-2 rounded-full border border-graphite px-3 py-1">
                          <dt className="text-steel">{t.legend.kindLabel}</dt>
                          <dd className="text-porcelain">
                            {t.legend.kinds[item.kind]}
                          </dd>
                        </div>
                        <div className="flex items-center gap-2 rounded-full border border-graphite px-3 py-1">
                          <dt className="text-steel">{t.legend.originLabel}</dt>
                          <dd className="text-porcelain">
                            {t.legend.origins[item.origin].name}
                          </dd>
                        </div>
                      </dl>

                      {/* L'essentiel, puis l'histoire repliée et la lecture à voix haute (exigence 15). */}
                      <CartelStory
                        id={id}
                        locale={locale}
                        title={it.title}
                        essential={it.essential}
                        story={it.story}
                        surprise={it.surprise}
                        note={it.note}
                        labels={{
                          essential: t.gallery.essentialLabel,
                          readMore: t.gallery.readMore,
                          readLess: t.gallery.readLess,
                          listen: t.gallery.listen,
                          stop: t.gallery.stop,
                          surprise: t.gallery.surpriseLabel,
                          note: t.gallery.noteLabel,
                        }}
                      />

                      <a
                        href={`#sources-${id}`}
                        className="type-ui mt-auto self-start pt-6 text-sky-link underline-offset-4 hover:underline"
                      >
                        {t.gallery.sourceLink}
                        <span className="sr-only"> : {it.title}</span>
                      </a>
                    </article>
                  </li>
                );
              })}
            </ol>
          </section>

          {/* Fin de salle */}
          <section
            aria-labelledby="suite-titre"
            className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]"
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
            className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]"
          >
            <h2
              id="sources-titre"
              className="type-hall-title text-balance text-porcelain"
            >
              {t.sources.heading}
            </h2>
            <p className="type-body mt-4 text-steel">{t.sources.intro}</p>

            <ol className="mt-8 grid gap-6 md:grid-cols-2">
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
