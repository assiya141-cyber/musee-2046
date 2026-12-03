import type { Metadata } from "next";
import Link from "next/link";

import { ArrowIcon, HomeIcon } from "@/components/icons";
import { SiteHeader } from "@/components/site-header";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { salleIds, type SalleId } from "../salles/data";
import { getSallesText } from "../salles/i18n/types";
import { SalleIcon } from "../salles/salle-icons";
import { BuilderIcon, MissionIcon } from "./_components/builder-icons";
import { Capsule } from "./_components/capsule";
import { ExitSummary } from "./_components/exit-summary";
import { HeroTimeline } from "./_components/hero-timeline";
import { Missions } from "./_components/missions";
import { Vote } from "./_components/vote";
import { builderIds, builders, memories, memoryIds, missionIds, missionLinks, sdgSource, SOURCES_CHECKED, type MissionId } from "./data";
import { getAvenirText } from "./i18n/types";

const PATH = "avenir";
/** Chiffres occidentaux en arabe, comme sur le reste du site. */
const intlLocale: Record<Locale, string> = { fr: "fr-FR", ar: "ar-u-nu-latn", en: "en-GB" };
const link = "break-words text-gold-light underline underline-offset-4 hover:text-ivory";
const section = "wrap py-[clamp(3.5rem,8vw,6.5rem)]";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getAvenirText(locale);
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}/${PATH}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/${PATH}`])),
    },
  };
}

/** Sélecteur de langue qui reste sur cette page (celui de l'en-tête ramène à l'accueil). */
function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-1 rounded-full border border-gold/50 p-1">
        {locales.map((l) => (
          <li key={l}>
            <a
              href={`/${l}/${PATH}`}
              hrefLang={l}
              lang={l}
              aria-current={l === locale ? "page" : undefined}
              className="type-ui block rounded-full px-3 py-1.5 text-ivory transition-colors hover:text-gold-light aria-[current=page]:bg-gold aria-[current=page]:text-abyss"
            >
              <span aria-hidden>{localeLabels[l].short}</span>
              <span className="sr-only">{localeLabels[l].native}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Fin du musée : « Le futur commence maintenant ». Le visiteur revient de 2046
 * à 2026 (exigences 10, 14), choisit le monde qu'il veut (11, 17), découvre qui
 * construit l'avenir (4, 5, 16), choisit une mission concrète (12, 13), écrit à
 * 2046 (18), puis sort du musée (crédits et sources).
 */
export default async function AvenirPage() {
  const locale = await getLocale();
  const [dict, t, salles] = await Promise.all([getDictionary(locale), getAvenirText(locale), getSallesText(locale)]);
  const home = `/${locale}`;
  const salleHref = (id: SalleId) => `/${locale}/salles/${id}`;
  const checked = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long" }).format(new Date(SOURCES_CHECKED));

  const salleIcons = Object.fromEntries(salleIds.map((id) => [id, <SalleIcon key={id} id={id} className="size-10" />])) as Record<SalleId, React.ReactNode>;
  const salleLinks = Object.fromEntries(salleIds.map((id) => [id, { title: salles.salles[id].title, href: salleHref(id) }])) as Record<
    SalleId,
    { title: string; href: string }
  >;
  const missionIcons = Object.fromEntries(missionIds.map((id) => [id, <MissionIcon key={id} id={id} className="size-10" />])) as Record<
    MissionId,
    React.ReactNode
  >;
  const links = Object.fromEntries(missionIds.map((id) => [id, missionLinks[id][locale]])) as Record<MissionId, string>;

  return (
    <div className="relative flex-1 bg-night text-ivory">
      <SiteHeader locale={locale} t={dict.header} hallLinks={salleIds.map((id) => ({ href: salleHref(id), label: salles.salles[id].title }))} />

      <main id="contenu">
        <div aria-hidden className="h-(--header-h)" />

        {/* 1. Le retour de 2046 à 2026 */}
        <section aria-labelledby="titre" className="bg-space">
          <div className="wrap flex min-h-[calc(100svh-var(--header-h))] flex-col items-center justify-center gap-[clamp(2rem,5vh,3.5rem)] py-12 text-center">
            <div className="self-end">
              <LanguageSwitch locale={locale} label={t.languageLabel} />
            </div>
            <div>
              <p className="type-eyebrow text-gold">{t.hero.eyebrow}</p>
              <h1 id="titre" className="type-section mt-4 text-balance text-ivory-sheen">
                {t.hero.title}
              </h1>
            </div>
            <HeroTimeline label={t.hero.timelineLabel} text={t.hero.timelineText} now={t.hero.now} />
            <p className="type-lead max-w-[40rem] text-balance text-ivory-dim">{t.hero.sentence}</p>
            <a href="#monde" className="btn-gold">
              {t.hero.scroll}
              <ArrowIcon className="size-[1.1em] rotate-90" />
            </a>
          </div>
        </section>

        {/* 2. Quel monde voulons-nous en 2046 ? */}
        <section id="monde" aria-labelledby="monde-titre" className="scroll-mt-(--header-h) border-t border-gold/20">
          <div className={section}>
            <h2 id="monde-titre" className="type-hall-title text-balance text-ivory-sheen">
              {t.vote.heading}
            </h2>
            <p className="type-lead mt-3 text-muted">{t.vote.intro}</p>
            <Vote t={t.vote} sdgSource={sdgSource[locale]} icons={salleIcons} salles={salleLinks} />
          </div>
        </section>

        {/* 3. Comment construire ce futur ? */}
        <section aria-labelledby="batir-titre" className="border-t border-gold/20 bg-space">
          <div className={section}>
            <h2 id="batir-titre" className="type-hall-title text-balance text-ivory-sheen">
              {t.builders.heading}
            </h2>
            <p className="type-lead mt-3 text-muted">{t.builders.intro}</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
              {builderIds.map((id) => {
                const b = t.builders.items[id];
                return (
                  <li key={id} className="glass-card flex flex-col rounded-[1.1rem] p-5">
                    <BuilderIcon id={id} className="size-11 text-gold" />
                    <h3 className="type-eyebrow mt-4 text-gold">{b.label}</h3>
                    <p className="type-card-title mt-2 text-ivory">{b.title}</p>
                    <p className="type-small mt-2 text-ivory-dim">{b.text}</p>
                    <p className="type-small mt-auto pt-4 text-muted">
                      <span className="italic">{t.builders.realBadge}</span> · <span className="font-latin">{builders[id].year}</span> ·{" "}
                      <a href={builders[id].source.url} target="_blank" rel="noopener noreferrer" className={link}>
                        {t.builders.source}
                      </a>
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* 4. Choisissez votre mission */}
        <section aria-labelledby="mission-titre" className="border-t border-gold/20">
          <div className={section}>
            <h2 id="mission-titre" className="type-hall-title text-balance text-ivory-sheen">
              {t.missions.heading}
            </h2>
            <p className="type-lead mt-3 text-muted">{t.missions.intro}</p>
            <Missions t={t.missions} links={links} icons={missionIcons} />
          </div>
        </section>

        {/* 5. Un message de 2026 pour 2046 */}
        <section aria-labelledby="capsule-titre" className="border-t border-gold/20 bg-space">
          <div className={`${section} text-center`}>
            <h2 id="capsule-titre" className="type-hall-title text-balance text-ivory-sheen">
              {t.capsule.heading}
            </h2>
            <p className="type-lead mx-auto mt-3 max-w-[40rem] text-muted">{t.capsule.intro}</p>
            <div className="mt-8 text-start">
              <Capsule t={t.capsule} locale={locale} />
            </div>
          </div>
        </section>

        {/* 6. Sortie du musée */}
        <section aria-labelledby="sortie-titre" className="border-t border-gold/20">
          <div className={section}>
            <p className="type-eyebrow text-gold">{t.exit.eyebrow}</p>
            <h2 id="sortie-titre" className="type-hall-title mt-3 text-ivory-sheen">
              {t.exit.heading}
            </h2>
            <div className="mt-8">
              <ExitSummary t={t.exit} title={t.meta.title} missionTitles={t.missions.items} voteTitles={t.vote.items} />
            </div>
            <Link href={home} className="btn-gold btn-gold-lg mt-8">
              <HomeIcon className="size-[1.1em]" />
              {t.exit.home}
            </Link>

            <div className="mt-[clamp(3rem,6vw,4.5rem)] grid gap-10 border-t border-gold/20 pt-10 lg:grid-cols-[1fr_2fr]">
              <div>
                <h3 className="type-eyebrow text-gold">{t.exit.creditsHeading}</h3>
                <p className="type-body mt-3 text-ivory">{t.exit.team}</p>
                <p className="type-small mt-1 text-muted">{t.exit.members}</p>
              </div>
              <div>
                <h3 className="type-eyebrow text-gold">{t.exit.sourcesHeading}</h3>
                <p className="type-small mt-2 text-muted">{t.exit.checked.replace("{date}", checked)}</p>
                <div className="type-small mt-4 grid gap-6 text-ivory-dim md:grid-cols-2">
                  <div>
                    <h4 className="text-gold-light">{t.exit.sourcesGroups.builders}</h4>
                    <ul className="mt-2 grid gap-1.5">
                      {builderIds.map((id) => (
                        <li key={id}>
                          {t.builders.items[id].title} —{" "}
                          <a href={builders[id].source.url} target="_blank" rel="noopener noreferrer" className={link}>
                            {builders[id].source.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                    <h4 className="mt-5 text-gold-light">{t.exit.sourcesGroups.sdg}</h4>
                    <p className="mt-2">
                      <a href={sdgSource[locale].url} target="_blank" rel="noopener noreferrer" className={link}>
                        {sdgSource[locale].name}
                      </a>
                    </p>
                  </div>
                  <div>
                    <h4 className="text-gold-light">{t.exit.sourcesGroups.memories}</h4>
                    <ul className="mt-2 grid gap-1.5">
                      {memoryIds.map((id) => (
                        <li key={id}>
                          {t.vote.items[id].title} —{" "}
                          <a href={memories[id].source.url} target="_blank" rel="noopener noreferrer" className={link}>
                            {memories[id].source.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                    <h4 className="mt-5 text-gold-light">{t.exit.sourcesGroups.missions}</h4>
                    <ul className="mt-2 grid gap-1.5">
                      {missionIds.map((id) => (
                        <li key={id}>
                          {t.missions.items[id].title} —{" "}
                          <a href={links[id]} target="_blank" rel="noopener noreferrer" className={link}>
                            {t.missions.items[id].link}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
