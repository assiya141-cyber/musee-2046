import Link from "next/link";

import { CubeIcon, HomeIcon, TempleIcon } from "@/components/icons";
import { localeLabels, locales, type Locale } from "@/i18n/config";

import { SITE_NAME } from "./site-name";

const split = SITE_NAME.text.lastIndexOf(" ");
const nameStart = SITE_NAME.text.slice(0, split);
const nameEnd = SITE_NAME.text.slice(split + 1);

/**
 * En-tête PROVISOIRE des pages de la Personne 3.
 * Même aspect que l'en-tête de la page Collections (mêmes classes), mais :
 * - les liens ne dépendent pas de l'accueil (pas de `#about`) ;
 * - le choix de langue reste sur la page en cours.
 * À remplacer par l'en-tête commun dès que la Personne 1 l'aura rendu réutilisable.
 */
export function PageHeader({
  locale,
  path,
  labels,
}: {
  locale: Locale;
  /** Chemin de la page sans la langue, ex. "collection-insolite". */
  path: string;
  labels: {
    homeLabel: string;
    navLabel: string;
    languageLabel: string;
    home: string;
    collections: string;
    current: string;
  };
}) {
  const home = `/${locale}`;
  const items = [
    { href: home, label: labels.home, Icon: HomeIcon },
    { href: `${home}/collections`, label: labels.collections, Icon: CubeIcon },
  ];

  return (
    <header className="wrap pt-[clamp(1rem,2vw,2.2rem)] print:hidden">
      <div className="flex flex-wrap items-center gap-x-[clamp(1rem,3vw,3rem)] gap-y-4">
        <Link href={home} aria-label={labels.homeLabel} className="flex shrink-0 items-center gap-[clamp(0.6rem,0.9vw,1rem)]">
          <TempleIcon className="h-[clamp(2.1rem,2.8vw,3.1rem)] w-auto text-gold" />
          <span lang={SITE_NAME.lang} className="wordmark grid text-gold text-[clamp(1.1rem,1.35vw,1.55rem)] leading-[0.95]">
            <span>{nameStart}</span>
            <span>{nameEnd}</span>
          </span>
        </Link>

        <nav aria-label={labels.navLabel} className="order-last w-full lg:order-none lg:w-auto lg:flex-1">
          <ul className="flex flex-wrap items-center justify-center gap-x-[clamp(1rem,3.4vw,3.5rem)] gap-y-2">
            {items.map(({ href, label, Icon }) => (
              <li key={href}>
                <Link href={href} className="coll-nav-link group flex items-center gap-2 whitespace-nowrap">
                  <Icon className="hidden size-[1.05em] shrink-0 text-ivory/90 transition-colors group-hover:text-gold-light sm:block" />
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`${home}/${path}`} aria-current="page" className="coll-nav-link whitespace-nowrap">
                {labels.current}
              </Link>
            </li>
          </ul>
        </nav>

        <nav aria-label={labels.languageLabel} className="ms-auto">
          <ul className="type-ui flex items-center">
            {locales.map((l, i) => (
              <li key={l} className="flex items-center">
                {i > 0 && <span aria-hidden className="mx-3 h-4 w-px bg-ivory/35" />}
                <Link
                  href={`/${l}/${path}`}
                  hrefLang={l}
                  lang={l}
                  aria-current={l === locale ? "true" : undefined}
                  className="text-[0.95em] tracking-wide text-ivory transition-colors hover:text-gold-light aria-[current]:text-gold-light"
                >
                  <span aria-hidden>{localeLabels[l].short}</span>
                  <span className="sr-only">{localeLabels[l].native}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
