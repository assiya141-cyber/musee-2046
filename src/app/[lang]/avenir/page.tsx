import type { Metadata } from "next";
import type { StaticImageData } from "next/image";

import { hallPhotos } from "@/components/collections/assets";
import { D1Bars } from "@/components/d1/d1-header";
import "@/components/d1/d1.css";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { salleIds, type SalleId } from "../salles/data";
import { getSallesText } from "../salles/i18n/types";
import { BuilderIcon, MissionIcon } from "./_components/builder-icons";
import { AvenirRoot } from "./_components/avenir-root";
import { HeroTimeline } from "./_components/hero-timeline";
import { LetterStar } from "./_components/letter-star";
import { ListenButton } from "./_components/listen";
import { Missions } from "./_components/missions";
import { RevealButton, RevealContent } from "./_components/reveal";
import { SectionHead } from "./_components/section-head";
import { Vote, VoteChoice } from "./_components/vote";
import { builderIds, builders, memories, memoryIdsBySdg, memoryToday, missionIds, missionLinks, sdgSource, SOURCES_CHECKED, type MissionId } from "./data";
import { getAvenirText } from "./i18n/types";

const PATH = "avenir";
/** Chiffres occidentaux en arabe, comme sur le reste du site. */
const intlLocale: Record<Locale, string> = { fr: "fr-FR", ar: "ar-u-nu-latn", en: "en-GB" };
/** Conteneur et rythme des sections, comme sur l'accueil (DESIGN1 §4.1). */
const inner = "mx-auto max-w-[1200px] px-5";
/** Plus d'air entre les sections : 88 px sur téléphone → 144 px sur ordinateur (échelle DESIGN1). */
const band = "py-[clamp(5.5rem,11vw,9rem)]";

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

/**
 * Fin du musée : « Le futur commence maintenant ». Le visiteur revient de 2046
 * à 2026 (exigences 10, 14), choisit le monde qu'il veut (11, 17), découvre qui
 * construit l'avenir (4, 5, 16), choisit une mission concrète (12, 13), puis
 * écrit une lettre à 2046 qui devient son étoile dans le ciel des souvenirs (13, 14, 18).
 * Les sources restent consultables tout en bas, dans un lien repliable (16).
 *
 * Habillage DESIGN1 (DESIGN1.md), comme l'accueil : classes `d1-*` et en-tête
 * D1Bars. Pas de pied de page commun ici : la page finit sur l'étoile.
 * Au chargement, seul le hero est visible ; « Descendre » ouvre la suite (reveal.tsx).
 */
export default async function AvenirPage() {
  const locale = await getLocale();
  const [dict, t, salles] = await Promise.all([getDictionary(locale), getAvenirText(locale), getSallesText(locale)]);
  const home = `/${locale}`;
  const salleHref = (id: SalleId) => `/${locale}/salles/${id}`;
  const checked = new Intl.DateTimeFormat(intlLocale[locale], { dateStyle: "long" }).format(new Date(SOURCES_CHECKED));
  const nav = dict.collections.nav;

  /** Photo de chaque salle (la salle « society » utilise l'image « humanity » de l'accueil). */
  const sallePhotos = Object.fromEntries(salleIds.map((id) => [id, hallPhotos[id === "society" ? "humanity" : id].src])) as Record<
    SalleId,
    StaticImageData
  >;
  const listenProps = { locale, listen: t.listen };
  const salleLinks = Object.fromEntries(salleIds.map((id) => [id, { title: salles.salles[id].title, href: salleHref(id) }])) as Record<
    SalleId,
    { title: string; href: string }
  >;
  const missionIcons = Object.fromEntries(missionIds.map((id) => [id, <MissionIcon key={id} id={id} className="size-8" />])) as Record<
    MissionId,
    React.ReactNode
  >;
  const links = Object.fromEntries(missionIds.map((id) => [id, missionLinks[id][locale]])) as Record<MissionId, string>;

  return (
    <AvenirRoot>
      <D1Bars
        locale={locale}
        path={`/${PATH}`}
        homeLabel={dict.header.homeLabel}
        navLabel={dict.header.navLabel}
        languageLabel={dict.header.languageLabel}
        tools={dict.header.tools}
        items={[
          { href: home, label: nav.home },
          { href: `${home}/collections`, label: nav.collections },
          { href: `${home}/visite`, label: nav.visit },
        ]}
      />

      <main id="contenu">
        {/* 1. Le retour de 2046 à 2026 */}
        <section aria-labelledby="titre" className="avenir-hero relative overflow-hidden">
          {/* Plus bas que l'écran : on aperçoit le début de la suite (« Au programme ») sous le hero. */}
          <div className={`${inner} relative flex min-h-[min(calc(100svh-12rem),46rem)] flex-col items-center justify-center gap-[clamp(1.75rem,4vh,2.75rem)] py-14 text-center`}>
            <div>
              <p className="d1-strong d1-steel">{t.hero.eyebrow}</p>
              <h1 id="titre" className="d1-hero mx-auto mt-3 max-w-[18ch] text-balance">
                {t.hero.title}
              </h1>
            </div>
            <HeroTimeline label={t.hero.timelineLabel} text={t.hero.timelineText} now={t.hero.now} seen={t.hero.seen} />
            <p className="d1-lead d1-steel max-w-[40rem] text-balance">{t.hero.sentence}</p>
            <div className="flex items-center gap-3">
              <ListenButton locale={locale} label={t.listen} title={t.hero.title} text={[t.hero.sentence]} />
              <RevealButton label={t.hero.scroll} />
            </div>
          </div>
        </section>

        {/* Le début de la suite, visible dès le chargement : les étapes de l'épilogue (visite guidée, exigences 6 et 12). */}
        <nav aria-label={t.hero.program} className="d1-band border-t border-[var(--d1-hairline)]">
          <div className={`${inner} py-6`}>
            <p className="d1-strong d1-steel">{t.hero.program}</p>
            <ol className="mt-3 flex flex-wrap gap-x-8 gap-y-2">
              {[t.vote.eyebrow, t.builders.eyebrow, t.missions.eyebrow, t.letter.eyebrow].map((step) => (
                <li key={step} className="d1-strong">
                  {step}
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <RevealContent>
          {/* 2. Quel monde veux-tu en 2046 ? */}
          <section id="monde" aria-labelledby="monde-titre" className={`avenir-light d1-band ${band}`}>
            <div className={inner}>
              <div className="grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <SectionHead
                  id="monde-titre"
                  eyebrow={t.vote.eyebrow}
                  intro={t.vote.intro}
                  speak={t.vote.heading}
                  focusable
                  {...listenProps}
                >
                  {t.vote.headingParts[0]}
                  <span className="d1-future avenir-em">{t.vote.headingParts[1]}</span>
                  {t.vote.headingParts[2]}
                </SectionHead>
                <VoteChoice t={t.vote} />
              </div>
              <Vote t={t.vote} locale={locale} listen={t.listen} sdgSource={sdgSource[locale]} photos={sallePhotos} salles={salleLinks} />
            </div>
          </section>

          {/* 3. Qui construit l'avenir ? */}
          <section aria-labelledby="batir-titre" className={`d1-band-black ${band}`}>
            <div className={inner}>
              <SectionHead id="batir-titre" eyebrow={t.builders.eyebrow} intro={t.builders.intro} speak={t.builders.heading} {...listenProps}>
                {t.builders.heading}
              </SectionHead>
              <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {builderIds.map((id) => {
                  const b = t.builders.items[id];
                  return (
                    <li key={id} className="avenir-card d1-reveal relative flex flex-col p-7">
                      <ListenButton locale={locale} label={t.listen} title={b.title} text={[b.text]} className="avenir-card-listen" />
                      <BuilderIcon id={id} className="size-8" />
                      <p className="d1-strong d1-steel mt-5">{b.label}</p>
                      <h3 className="d1-label avenir-card-title mt-2">{b.title}</h3>
                      <p className="d1-body d1-steel mt-3">{b.text}</p>
                      <p className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2 pt-6">
                        <span className="d1-badge" data-kind="archive">
                          {t.builders.realBadge} <span className="d1-latin">{builders[id].year}</span>
                        </span>
                        <a href={builders[id].source.url} target="_blank" rel="noopener noreferrer" className="d1-link d1-strong">
                          {t.builders.source}
                        </a>
                      </p>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* 4. Choisis ta mission */}
          <section aria-labelledby="mission-titre" className={`avenir-light d1-band ${band}`}>
            <div className={inner}>
              <SectionHead id="mission-titre" eyebrow={t.missions.eyebrow} intro={t.missions.intro} speak={t.missions.heading} {...listenProps}>
                {t.missions.heading}
              </SectionHead>
              <Missions t={t.missions} links={links} icons={missionIcons} locale={locale} listen={t.listen} />
            </div>
          </section>

          {/* 5. Allume ton étoile : la lettre pour 2046 devient l'étoile du visiteur */}
          <section aria-labelledby="etoile-titre" className={`avenir-hero relative overflow-hidden ${band}`}>
            <div className={`${inner} relative text-center`}>
              <p className="d1-strong d1-steel d1-reveal">{t.letter.eyebrow}</p>
              <div className="d1-reveal mt-3 flex items-center justify-center gap-3">
                <h2 id="etoile-titre" className="d1-section text-balance">
                  {t.letter.heading}
                </h2>
                <ListenButton locale={locale} label={t.listen} title={t.letter.heading} text={[t.letter.intro]} />
              </div>
              <p className="d1-lead d1-steel d1-reveal mx-auto mt-5 max-w-[40rem] text-balance">{t.letter.intro}</p>
              <div className="mt-14">
                <LetterStar t={t.letter} missionTitles={t.missions.items} locale={locale} home={home} />
              </div>
            </div>
          </section>

        {/* Sources et remerciements : un petit lien discret, tout en bas */}
        <div className={`${inner} pb-12`}>
          <details className="d1-details">
            <summary className="d1-strong d1-steel">{t.credits.summary}</summary>
            <div className="mt-6 grid gap-10 pb-4 lg:grid-cols-[1fr_2fr]">
              <div>
                <h2 className="d1-label">{t.credits.teamHeading}</h2>
                <p className="d1-body mt-3">{t.credits.team}</p>
                <p className="d1-strong d1-steel mt-1">{t.credits.members}</p>
              </div>
              <div>
                <h2 className="d1-label">{t.credits.sourcesHeading}</h2>
                <p className="d1-strong d1-steel mt-2">{t.credits.checked.replace("{date}", checked)}</p>
                <div className="d1-body d1-steel mt-5 grid gap-8 md:grid-cols-2">
                  <div>
                    <h3 className="d1-strong text-[var(--d1-porcelain)]">{t.credits.sourcesGroups.builders}</h3>
                    <ul className="mt-2 grid gap-1.5">
                      {builderIds.map((id) => (
                        <li key={id}>
                          {t.builders.items[id].title} —{" "}
                          <a href={builders[id].source.url} target="_blank" rel="noopener noreferrer" className="d1-link break-words">
                            {builders[id].source.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                    <h3 className="d1-strong mt-6 text-[var(--d1-porcelain)]">{t.credits.sourcesGroups.sdg}</h3>
                    <p className="mt-2">
                      <a href={sdgSource[locale].url} target="_blank" rel="noopener noreferrer" className="d1-link break-words">
                        {sdgSource[locale].name}
                      </a>
                    </p>
                  </div>
                  <div>
                    <h3 className="d1-strong text-[var(--d1-porcelain)]">{t.credits.sourcesGroups.memories}</h3>
                    <ul className="mt-2 grid gap-1.5">
                      {memoryIdsBySdg.map((id) => (
                        <li key={id}>
                          {t.vote.items[id].title} —{" "}
                          <a href={memories[id].source.url} target="_blank" rel="noopener noreferrer" className="d1-link break-words">
                            {memories[id].source.name}
                          </a>
                          {memoryToday[id] !== memories[id].source && (
                            <>
                              {" · "}
                              <a href={memoryToday[id].url} target="_blank" rel="noopener noreferrer" className="d1-link break-words">
                                {memoryToday[id].name}
                              </a>
                            </>
                          )}
                        </li>
                      ))}
                    </ul>
                    <h3 className="d1-strong mt-6 text-[var(--d1-porcelain)]">{t.credits.sourcesGroups.missions}</h3>
                    <ul className="mt-2 grid gap-1.5">
                      {missionIds.map((id) => (
                        <li key={id}>
                          {t.missions.items[id].title} —{" "}
                          <a href={links[id]} target="_blank" rel="noopener noreferrer" className="d1-link break-words">
                            {t.missions.items[id].link}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </div>
        </RevealContent>
      </main>
    </AvenirRoot>
  );
}
