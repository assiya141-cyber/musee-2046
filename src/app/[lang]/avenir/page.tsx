import type { Metadata } from "next";
import Link from "next/link";

import { ArrowIcon } from "@/components/icons";
import { locales, type Locale } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { PageHeader } from "../collection-insolite/_components/page-header";
import { LetterTo2046 } from "./_components/letter-to-2046";
import { RepairVisual } from "./_components/repair-visual";
import { actions, featuredAction, groupIds, groups, LETTER_MAX } from "./data";
import ar from "./i18n/ar";
import en from "./i18n/en";
import fr from "./i18n/fr";
import type { AvenirTexts } from "./i18n/types";

const PATH = "avenir";
const texts: Record<Locale, AvenirTexts> = { fr, ar, en };
/** Chiffres occidentaux en arabe ; anglais britannique, comme les textes. */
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

const sectionClass = "mt-[clamp(3rem,6vw,5rem)] border-t border-hairline pt-[clamp(2rem,4vw,3.5rem)]";
const linkClass = "text-sky-link underline-offset-4 hover:underline";

/**
 * Fin de la visite : « Construire l'avenir » (exigence 13). Conclut la grande histoire
 * (exigences 10, 14), montre un futur optimiste mais lucide (exigence 11) et guide les
 * Nuitudiants vers des actions concrètes et vérifiées (exigences 12, 16).
 */
export default async function AvenirPage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = texts[locale];
  const home = `/${locale}`;

  return (
    <div className="bg-gallery-black relative flex-1 print:bg-white">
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

      <main id="contenu" className="wrap pb-[clamp(4rem,9vw,8rem)] print:p-0">
        {/* Le texte de fin de la grande histoire */}
        <header className="max-w-[48rem] pt-[clamp(3rem,7vw,6rem)] print:hidden">
          <p className="type-eyebrow text-porcelain">{t.eyebrow}</p>
          <h1 className="type-section mt-5 text-balance text-porcelain">{t.title}</h1>
          {t.story.map((p, i) => (
            <p key={i} className={`type-lead mt-6 ${i === t.story.length - 1 ? "text-porcelain" : "text-steel"}`}>
              {p}
            </p>
          ))}
        </header>

        {/* Vu du futur (imaginé) */}
        <aside aria-label={t.future.label} className="bg-charcoal-stage shadow-[inset_0_1px_0_var(--hairline)] mt-[clamp(2.5rem,5vw,4rem)] max-w-[52rem] rounded-[28px] p-[clamp(1.25rem,2.5vw,2.25rem)] print:hidden">
          {/* Le futur imaginé : l'étiquette « Souvenir du futur » de DESIGN1 (orange sur brun). */}
          <p>
            <span className="piece-tag" data-kind="futur">
              {t.future.label}
            </span>
          </p>
          <p className="type-body mt-4 italic text-steel">{t.future.text}</p>
        </aside>

        {/* Les actions */}
        <section aria-labelledby="actions-titre" className={`${sectionClass} print:hidden`}>
          <h2 id="actions-titre" className="type-hall-title text-balance text-porcelain">
            {t.actions.heading}
          </h2>
          <p className="type-body mt-4 max-w-[44rem] text-steel">{t.actions.intro}</p>

          {/* Une seule grille, dans l'ordre des groupes. La dernière carte prend toute la
              largeur de sa ligne pour ne jamais rester seule (2 colonnes : 3 lignes + 1 ;
              3 colonnes : 2 lignes + 1). */}
          <ul className="mt-8 grid items-stretch gap-[clamp(1rem,2vw,1.5rem)] md:grid-cols-2 lg:grid-cols-3">
            {groupIds
              .flatMap((g) => groups[g].map((id) => ({ g, id })))
              .map(({ g, id }) => {
                const a = actions[id];
                const it = t.actions.items[id];
                const links = (
                  <>
                    <p className="type-ui mt-auto pt-5">
                      <a href={a.url} target="_blank" rel="noopener noreferrer" className={`break-words ${linkClass}`}>
                        {it.link}
                        <span className="sr-only"> {t.actions.newTab}</span>
                      </a>
                    </p>
                    <p className="type-small mt-1 text-steel">({it.language})</p>
                    {a.museum && it.museum && (
                      <p className="type-small mt-3 text-steel">
                        {t.actions.inMuseum}{" "}
                        <Link href={a.museum(locale)} className={linkClass}>
                          {it.museum}
                        </Link>
                      </p>
                    )}
                  </>
                );
                const eyebrow = <p className="type-eyebrow text-porcelain">{t.actions.groups[g]}</p>;

                return (
                  <li key={id} className="md:last:col-span-2 lg:last:col-span-3">
                    {id === featuredAction ? (
                      // Carte éditoriale de fin de section : 2 colonnes sur ordinateur, empilée sur mobile.
                      // La grille suit le sens de lecture : les colonnes s'inversent seules en arabe.
                      <article
                        aria-labelledby={`action-${id}`}
                        className="bg-charcoal-stage shadow-[inset_0_1px_0_var(--hairline)] h-full rounded-[28px] p-[clamp(1.5rem,3vw,2.75rem)] lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-center lg:gap-x-[clamp(2rem,4vw,4rem)]"
                      >
                        <div>
                          {eyebrow}
                          <h3 id={`action-${id}`} className="type-hall-title mt-3 text-balance text-porcelain">
                            {it.title}
                          </h3>
                          <div aria-hidden className="card-niche mt-6 grid aspect-[4/3] w-full max-w-[16rem] place-items-center rounded-2xl">
                            <RepairVisual className="w-[82%]" />
                          </div>
                        </div>
                        <div className="mt-6 flex flex-col lg:mt-0">
                          <p className="type-lead max-w-[40rem] text-steel">{it.text}</p>
                          {links}
                        </div>
                      </article>
                    ) : (
                      <article aria-labelledby={`action-${id}`} className="bg-charcoal-stage shadow-[inset_0_1px_0_var(--hairline)] flex h-full flex-col rounded-[28px] p-[clamp(1.25rem,2vw,1.75rem)]">
                        {eyebrow}
                        <h3 id={`action-${id}`} className="type-tagline mt-3 text-balance text-porcelain">
                          {it.title}
                        </h3>
                        <p className="type-body mt-3 text-steel">{it.text}</p>
                        {links}
                      </article>
                    )}
                  </li>
                );
              })}
          </ul>
        </section>

        {/* Ma lettre à 2046 */}
        <section aria-labelledby="lettre-titre" className={`${sectionClass} print:m-0 print:border-0 print:p-0`}>
          <div className="print:hidden">
            <h2 id="lettre-titre" className="type-hall-title text-balance text-porcelain">
              {t.letter.heading}
            </h2>
            <p className="type-body mt-4 max-w-[44rem] text-steel">{t.letter.intro}</p>
          </div>
          <div className="mt-8 max-w-[52rem] print:mt-0">
            <LetterTo2046 t={t.letter} intlLocale={intlLocale(locale)} max={LETTER_MAX} />
          </div>
        </section>

        {/* Dernier mot */}
        <section aria-labelledby="fin-titre" className={`${sectionClass} print:hidden`}>
          <h2 id="fin-titre" className="type-hall-title text-balance text-porcelain">
            {t.outro.heading}
          </h2>
          <p className="type-lead mt-4 max-w-[40rem] text-steel">{t.outro.text}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <Link href={home} className="btn-gold">
              {t.outro.restart}
              <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
            </Link>
            <Link href={`${home}/collections`} className="nav-link">
              {t.outro.collections}
            </Link>
            <Link href={`${home}/collection-insolite`} className="nav-link">
              {t.outro.insolite}
            </Link>
            <Link href={`${home}/exposition`} className="nav-link">
              {t.outro.exposition}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
