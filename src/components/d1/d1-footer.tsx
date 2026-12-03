import Link from "next/link";

import { salleText } from "@/app/[lang]/salle/i18n";
import { TempleIcon } from "@/components/icons";
import { localeLabels, locales, type Locale } from "@/i18n/config";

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
      <div className="mx-auto max-w-[1200px] px-5 pb-10 pt-16">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href={home} className="d1-navlink flex items-center gap-2 !text-[1.0625rem] !text-[var(--d1-porcelain)]" lang="en">
            <TempleIcon aria-hidden className="h-5 w-auto" />
            <span className="d1-label">Museum 2046</span>
          </Link>
          <p className="d1-strong d1-steel">{t.tagline}</p>
        </div>

        <div className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          <section id="about" aria-labelledby="f-about" className="scroll-mt-16">
            <h2 id="f-about" className="d1-label">
              {t.about.heading}
            </h2>
            <p className="d1-body d1-steel mt-3">{t.about.text}</p>
          </section>

          <section id="credits" aria-labelledby="f-credits" className="scroll-mt-16">
            <h2 id="f-credits" className="d1-label">
              {t.sources.heading}
            </h2>
            <dl className="d1-body d1-steel mt-3 grid gap-3">
              <div>
                <dt className="inline">
                  <span className="d1-badge" data-kind="archive">
                    {tags.archive}
                  </span>
                </dt>{" "}
                <dd className="inline">{t.sources.archive}</dd>
              </div>
              <div>
                <dt className="inline">
                  <span className="d1-badge" data-kind="futur">
                    {tags.futur}
                  </span>
                </dt>{" "}
                <dd className="inline">{t.sources.futur}</dd>
              </div>
            </dl>
            <p className="mt-3">
              <Link href={`${home}/simple`} className="d1-link d1-body">
                {t.sources.all}
              </Link>
            </p>
            <ul className="d1-body d1-steel mt-4 grid gap-1.5">
              {t.sources.credits.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="f-access">
            <h2 id="f-access" className="d1-label">
              {t.access.heading}
            </h2>
            <p className="d1-body d1-steel mt-3">{t.access.text}</p>
            <p className="mt-3">
              <Link href={`${home}/simple`} className="d1-link d1-body">
                {t.access.simple}
              </Link>
            </p>
          </section>

          <section aria-labelledby="f-privacy">
            <h2 id="f-privacy" className="d1-label">
              {t.privacy.heading}
            </h2>
            <p className="d1-body d1-steel mt-3">{t.privacy.text}</p>
          </section>
        </div>

        <div className="d1-footer-bottom mt-12 flex flex-wrap items-center justify-between gap-4 pt-6">
          <p className="d1-caption d1-steel">{t.legal}</p>
          <nav aria-label={t.languages}>
            <ul className="flex items-center gap-4">
              {locales.map((l) => (
                <li key={l}>
                  <Link
                    href={`/${l}`}
                    hrefLang={l}
                    lang={l}
                    aria-current={l === locale ? "true" : undefined}
                    className="d1-navlink aria-[current]:font-semibold"
                  >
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
