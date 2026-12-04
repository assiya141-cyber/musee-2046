import Link from "next/link";

import { salleText } from "@/app/[lang]/salle/i18n";
import { MuseumBadge } from "@/components/icons";
import { localeLabels, locales, type Locale } from "@/i18n/config";
import { badgeWord, siteName } from "@/i18n/site-name";

import { d1Text } from "./text";

/**
 * DESIGN1 footer: what the museum is, what is real and what is imagined
 * (the two tags, with the way to every source), how it is accessible, what
 * it keeps about you, and the languages. `#about` and `#credits` are the
 * anchors the other pages link to.
 */
export function D1Footer({ locale }: { locale: Locale }) {
  const t = d1Text(locale).footer;
  const tags = salleText(locale).tags;
  const home = `/${locale}`;

  return (
    <footer aria-label={t.label} className="d1-footer">
      <div className="mx-auto max-w-[1200px] px-5 pb-8 pt-20 md:pt-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          {/* The museum: its mark, its promise, the years it covers, what it is. */}
          <div className="lg:col-span-4 lg:pe-6">
            <Link href={home} className="inline-flex items-center gap-4 rounded-[10px] text-[var(--d1-porcelain)]">
              <MuseumBadge word={badgeWord[locale]} arabic={locale === "ar"} idPrefix="logo-footer" className="size-20" />
              <span className="d1-card-title !text-[1.3125rem]">{siteName[locale]}</span>
            </Link>
            <p className="d1-body mt-4 max-w-[32ch]">{t.tagline}</p>
            <p aria-hidden className="d1-footer-years d1-latin mt-8">
              <span dir="ltr" className="inline-block">
                <span className="d1-steel">2006</span> <span className="d1-steel">→</span> <span className="d1-future">2046</span>
              </span>
            </p>
            <section id="about" aria-labelledby="f-about" className="mt-10 scroll-mt-16">
              <h2 id="f-about" className="d1-strong">
                {t.about.heading}
              </h2>
              <p className="d1-body d1-steel mt-3 max-w-[46ch]">{t.about.text}</p>
            </section>
          </div>

          <div className="grid gap-10 sm:grid-cols-2 lg:col-span-8 lg:grid-cols-3 lg:gap-8">
            <section id="credits" aria-labelledby="f-credits" className="d1-footer-col scroll-mt-16">
              <h2 id="f-credits" className="d1-strong">
                {t.sources.heading}
              </h2>
              <dl className="d1-body d1-steel mt-4 grid gap-4">
                <div>
                  <dt>
                    <span className="d1-badge" data-kind="archive">
                      {tags.archive}
                    </span>
                  </dt>
                  <dd className="mt-1.5">{t.sources.archive}</dd>
                </div>
                <div>
                  <dt>
                    <span className="d1-badge" data-kind="futur">
                      {tags.futur}
                    </span>
                  </dt>
                  <dd className="mt-1.5">{t.sources.futur}</dd>
                </div>
              </dl>
              <p className="mt-4">
                <Link href={`${home}/simple`} className="d1-link d1-body">
                  {t.sources.all}
                </Link>
              </p>
              <ul className="d1-strong d1-steel mt-5 grid gap-2 !font-normal">
                {t.sources.credits.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="f-access" className="d1-footer-col">
              <h2 id="f-access" className="d1-strong">
                {t.access.heading}
              </h2>
              <p className="d1-body d1-steel mt-4">{t.access.text}</p>
              <p className="mt-4">
                <Link href={`${home}/simple`} className="d1-link d1-body">
                  {t.access.simple}
                </Link>
              </p>
            </section>

            <section aria-labelledby="f-privacy" className="d1-footer-col sm:col-span-2 lg:col-span-1">
              <h2 id="f-privacy" className="d1-strong">
                {t.privacy.heading}
              </h2>
              <p className="d1-body d1-steel mt-4">{t.privacy.text}</p>
            </section>
          </div>
        </div>

        <div className="d1-footer-bottom mt-16 flex flex-wrap items-center justify-between gap-4 pt-6">
          <p className="d1-caption d1-steel">{t.legal}</p>
          <nav aria-label={t.languages}>
            <ul className="d1-lang-capsule">
              {locales.map((l) => (
                <li key={l}>
                  <Link href={`/${l}`} hrefLang={l} lang={l} aria-current={l === locale ? "true" : undefined}>
                    {localeLabels[l].native}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
