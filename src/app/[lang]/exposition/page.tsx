import type { Metadata } from "next";
import Link from "next/link";

import { ArrowIcon } from "@/components/icons";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { PageHeader } from "../collection-insolite/_components/page-header";
import { EditionLabel, editionPlain } from "./_components/edition-label";
import { TunnelSection, type TunnelYear } from "./_components/tunnel/tunnel-section";
import { archiveUrl, editionNumber, editions, editionYears, eras, keyFigures, opening, sources, type EditionYear } from "./data";
import ar from "./i18n/ar";
import en from "./i18n/en";
import fr from "./i18n/fr";
import type { ExpoTexts } from "./i18n/types";

const PATH = "exposition";
const texts: Record<Locale, ExpoTexts> = { fr, ar, en };

/** Chiffres occidentaux en arabe, comme sur le reste du site ; anglais britannique, comme les textes. */
const intlLocale = (locale: Locale) => ({ fr: "fr", ar: "ar-u-nu-latn", en: "en-GB" })[locale];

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

const linkClass = "text-sky-link underline-offset-4 hover:underline";

/** Lien vers une source externe (en français), annoncé aux lecteurs d'écran. */
function SourceLink({ href, children, t, locale }: { href: string; children: React.ReactNode; t: ExpoTexts; locale: Locale }) {
  return (
    <>
      <a href={href} hrefLang="fr" target="_blank" rel="noopener noreferrer" className={`break-words ${linkClass}`}>
        {children}
        <span className="sr-only"> {t.sources.newTab}</span>
      </a>
      {locale !== "fr" && <span className="text-steel"> ({t.sources.inFrench})</span>}
    </>
  );
}

/**
 * Exposition éphémère (exigence 9) : « 20 ans de la Nuit de l'Info » (exigence 17),
 * ouverte une seule nuit. Frise vérifiée sur les pages officielles (exigence 16).
 */
export default async function ExpositionPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = texts[locale];
  const home = `/${locale}`;
  const number = new Intl.NumberFormat(intlLocale(locale));
  const date = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Paris" });

  const figures = [
    { value: keyFigures.firstParticipants, label: t.figures.firstParticipants },
    { value: keyFigures.latestParticipants, label: t.figures.latestParticipants },
    { value: keyFigures.latestSchools, label: t.figures.latestSchools },
    { value: keyFigures.editions, label: t.figures.editions },
  ];

  /** Le texte principal d'une année : le résumé du thème, ou le slogan officiel (2007, 2008). */
  const editionBody = (year: EditionYear) =>
    year === 2007 || year === 2008 ? (
      // Slogan seulement : il devient le texte principal de l'année.
      <p className="mt-2">
        <span className="type-small block text-steel">{t.timeline.officialSlogan}</span>
        <q lang="fr" dir="ltr" className="type-body mt-1 inline-block text-porcelain">
          {editions[year].officialTitle}
        </q>
      </p>
    ) : (
      <p className="type-body mt-2 text-porcelain">{t.timeline.summaries[year]}</p>
    );

  /** 2020 : l'édition s'est tenue à distance (bulletin 1024 n° 17, article du bureau de la Nuit de l'info). */
  const editionNote = (year: EditionYear) =>
    year === 2020 ? (
      <p className="type-small mt-2 text-steel">
        {t.timeline.pandemic}{" "}
        <SourceLink href={sources.pandemic} t={t} locale={locale}>
          {t.timeline.source}
          <span className="sr-only"> {year}</span>
        </SourceLink>
      </p>
    ) : undefined;

  /** Les cartes du tunnel du temps, une par édition. */
  const tunnelYears: TunnelYear[] = editionYears.map((year) => {
    const n = editionNumber(year);
    const participants = t.timeline.participants(number.format(editions[year].participants));
    return {
      year,
      count: editions[year].participants,
      edition: <EditionLabel n={n} t={t.timeline.edition} />,
      body: editionBody(year),
      participants,
      note: editionNote(year),
      announce: t.tunnel.announce
        .replace("{year}", String(year))
        .replace("{edition}", editionPlain(n, t.timeline.edition))
        .replace("{participants}", participants),
    };
  });

  const renderEdition = (year: EditionYear) => {
    const e = editions[year];
    return (
      <li key={year} id={`edition-${year}`} className="relative scroll-mt-6 ps-7 pb-[clamp(1.75rem,3vw,2.5rem)] last:pb-2">
        <span aria-hidden className="absolute -start-[5.5px] top-[0.7em] size-2.5 rotate-45 bg-steel" />
        <h4 className="flex flex-wrap items-baseline gap-x-3">
          <span className="font-latin type-tagline text-porcelain">{year}</span>
          <span className="type-small text-steel">
            <EditionLabel n={editionNumber(year)} t={t.timeline.edition} />
          </span>
        </h4>
        {editionBody(year)}
        {e.kind === "theme" && e.officialTitle && (
          <p className="type-small mt-2 text-steel">
            <span className="block">{t.timeline.officialTitle}</span>
            <q lang="fr" dir="ltr" className="mt-1 inline-block text-steel">
              {e.officialTitle}
            </q>
          </p>
        )}
        {editionNote(year)}
        <p className="type-small mt-2 flex flex-wrap gap-x-4 gap-y-1 text-steel">
          <span>{t.timeline.participants(number.format(e.participants))}</span>
          <span>
            <SourceLink href={archiveUrl(year)} t={t} locale={locale}>
              {t.timeline.source}
              <span className="sr-only"> {year}</span>
            </SourceLink>
          </span>
        </p>
      </li>
    );
  };

  const eraBlocks = [
    { id: "debuts", years: eras.beginnings, ...t.timeline.eras.beginnings },
    { id: "humaniste", years: eras.humanist, ...t.timeline.eras.humanist },
  ];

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
        {/* En haut : le tunnel du temps en 3D, plein écran, avec le titre (h1) par-dessus.
            La frise HTML, plus bas, reste la référence (lecteurs d'écran, sources). */}
        <TunnelSection
          hero={{
            eyebrow: t.eyebrow,
            title: t.title,
            intro: t.intro,
            banner: (
              // Le bandeau : une exposition d'une seule nuit.
              <div className="mt-[clamp(1rem,3svh,1.5rem)] border-s border-graphite ps-5">
                <p className="type-eyebrow text-porcelain">
                  {t.banner.label} · {t.banner.onlyOneNight}
                </p>
                <p className="type-small mt-2 text-steel">
                  {t.banner.from} <time dateTime={opening.start}>{date.format(new Date(opening.start))}</time> {t.banner.to}{" "}
                  <time dateTime={opening.end}>{date.format(new Date(opening.end))}</time>
                </p>
                <p className="type-small mt-1 text-steel">{t.banner.permanentNote}</p>
              </div>
            ),
          }}
          years={tunnelYears}
          portal={{ title: t.tonight.title, text: t.tonight.text, cta: t.outro.avenir, href: `${home}/avenir` }}
          rtl={locale === "ar"}
          t={t.tunnel}
        />

        <div className="wrap">
          {/* Les fondateurs */}
          <p className="type-body mt-[clamp(3rem,6vw,5rem)] max-w-[48rem] border-s border-graphite ps-5 text-steel">{t.founders}</p>

          {/* Chiffres clés */}
          <section aria-labelledby="chiffres-titre" className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]">
            <h2 id="chiffres-titre" className="type-hall-title text-balance text-porcelain">
              {t.figures.heading}
            </h2>
            <dl className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
              {figures.map((f) => (
                <div key={f.label} className="flex flex-col-reverse justify-end gap-2 rounded-[28px] bg-charcoal-stage p-[clamp(1rem,2vw,1.5rem)] shadow-[inset_0_1px_0_var(--hairline)]">
                  <dt className="type-small text-steel">{f.label}</dt>
                  <dd className="type-section font-latin text-porcelain tabular-nums">{number.format(f.value)}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* La frise */}
          <section aria-labelledby="frise-titre" className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]">
            <h2 id="frise-titre" className="type-hall-title text-balance text-porcelain">
              {t.timeline.heading}
            </h2>
            <p className="type-body mt-4 max-w-[44rem] text-steel">{t.timeline.intro}</p>

            {eraBlocks.map((era) => (
              <div key={era.id} className="mt-[clamp(2.5rem,5vw,4rem)] max-w-[52rem]">
                <h3 className="type-tagline text-balance text-porcelain">{era.title}</h3>
                <p className="type-body mt-2 text-steel">{era.text}</p>
                <ol className="mt-6 border-s border-graphite">{era.years.map(renderEdition)}</ol>
              </div>
            ))}

            {/* 2026 : l'édition en cours */}
            <div className="bg-charcoal-stage shadow-[inset_0_1px_0_var(--hairline)] mt-[clamp(2.5rem,5vw,4rem)] max-w-[52rem] rounded-[28px] p-[clamp(1.25rem,2.5vw,2.25rem)]">
              <h3 className="type-eyebrow text-porcelain">{t.tonight.heading}</h3>
              <p className="type-hall-title mt-4 text-balance text-porcelain">{t.tonight.title}</p>
              <p className="type-body mt-3 text-steel">{t.tonight.text}</p>
            </div>
          </section>

          {/* Fin de visite */}
          <section aria-labelledby="suite-titre" className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]">
            <h2 id="suite-titre" className="type-hall-title text-balance text-porcelain">
              {t.outro.heading}
            </h2>
            <p className="type-lead mt-4 max-w-[40rem] text-steel">{t.outro.text}</p>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <Link href={`${home}/avenir`} className="btn-gold">
                {t.outro.avenir}
                <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
              </Link>
              <Link href={`${home}/collection-insolite`} className="nav-link">
                {t.outro.insolite}
              </Link>
              <Link href={`${home}/collections`} className="nav-link">
                {t.outro.collections}
              </Link>
            </div>
          </section>

          {/* Sources */}
          <section id="sources" aria-labelledby="sources-titre" className="mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]">
            <h2 id="sources-titre" className="type-hall-title text-balance text-porcelain">
              {t.sources.heading}
            </h2>
            <p className="type-body mt-4 text-steel">{t.sources.intro}</p>
            <ul className="type-small mt-6 grid max-w-[52rem] gap-3">
              {[
                { href: sources.bulletin, label: t.sources.bulletin },
                { href: sources.index, label: t.sources.index },
                { href: sources.pandemic, label: t.sources.pandemic },
              ].map((s) => (
                <li key={s.href} className="flex gap-3">
                  <span aria-hidden className="mt-[0.55em] size-1.5 shrink-0 rotate-45 bg-steel" />
                  <span>
                    <SourceLink href={s.href} t={t} locale={locale}>
                      {s.label}
                    </SourceLink>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </div>
  );
}
