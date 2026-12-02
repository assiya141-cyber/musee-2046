import type { ReactNode } from "react";

import { localeLabels, locales, type Locale } from "@/i18n/config";

import { Exhibition } from "./exhibition";
import { Game } from "./game";
import { Guide } from "./guide";
import type { CommonText } from "./i18n/types";
import { Reveal } from "./reveal";
import { SceneFrame } from "./scene-frame";
import type { RoomData, RoomText } from "./types";

const link = "break-words text-gold-light underline underline-offset-4 hover:text-ivory";

/** Petit sélecteur de langue qui reste sur la salle (en attendant celui de l'en-tête). */
function LanguageSwitch({ locale, path, label }: { locale: Locale; path: string; label: string }) {
  return (
    <nav aria-label={label}>
      <ul className="flex items-center gap-1 rounded-full border border-gold/50 p-1">
        {locales.map((l) => (
          <li key={l}>
            <a
              href={`/${l}${path}`}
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

type Props = {
  locale: Locale;
  /** Identifiant de la salle dans l'adresse (/fr/salles/<slug>). */
  slug: string;
  title: string;
  /** « Salle 01 / 06 ». */
  eyebrow: string;
  data: RoomData;
  text: RoomText;
  c: CommonText;
  /** Contenu en plus dans la vitrine pour certaines œuvres. */
  extras?: Partial<Record<string, ReactNode>>;
};

/**
 * Une salle du musée, sur le modèle commun : scène 3D + guide Lumen, frise
 * et vitrine, jeu « Réel ou futur ? », sources.
 */
export function Room({ locale, slug, title, eyebrow, data, text, c, extras }: Props) {
  return (
    <>
      <header className="wrap flex flex-wrap items-end justify-between gap-6 pb-[clamp(2rem,4vw,3.5rem)] pt-[clamp(2.5rem,6vw,5rem)]">
        <div className="max-w-[46rem]">
          <p className="type-eyebrow flex items-center gap-[0.6em] text-gold">
            {eyebrow}
            <span aria-hidden className="h-px w-[5.2em] bg-gold/70" />
          </p>
          <h1 className="type-section mt-4 text-balance text-ivory-sheen">{title}</h1>
          <p className="type-lead mt-5 text-ivory-dim">{text.intro}</p>
        </div>
        <LanguageSwitch locale={locale} path={`/salles/${slug}`} label={c.languageLabel} />
      </header>

      <section aria-labelledby="scene-titre" className="bg-space py-[clamp(2.5rem,5vw,4.5rem)]">
        <div className="wrap grid items-start gap-[clamp(1.5rem,3vw,3rem)] lg:grid-cols-[1.25fr_1fr]">
          <div>
            <h2 id="scene-titre" className="sr-only">
              {c.scene.heading}
            </h2>
            <SceneFrame shape={data.shape} size="hero" label={text.sceneLabel} labels={c.scene} />
          </div>
          <Guide heading={c.guide.heading} t={text.guide} />
        </div>
      </section>

      <section aria-labelledby="expo-titre" className="border-t border-gold/20 py-[clamp(3rem,6vw,5rem)]">
        <div className="wrap">
          <h2 id="expo-titre" className="type-hall-title text-balance text-ivory-sheen">
            {c.exhibition.heading}
          </h2>
          <p className="type-lead mt-3 text-muted">{c.exhibition.intro}</p>
          <Exhibition data={data} text={text} c={c} extras={extras} />
        </div>
      </section>

      <div className="wrap py-[clamp(3rem,6vw,5rem)]">
        <Reveal>
          <Game t={c.game} items={text.game} />
        </Reveal>
      </div>

      <section aria-labelledby="sources-titre" className="border-t border-gold/20 py-[clamp(3rem,6vw,5rem)]">
        <div className="wrap">
          <h2 id="sources-titre" className="type-hall-title text-ivory-sheen">
            {c.sources.heading}
          </h2>
          <p className="type-body mt-3 max-w-[46rem] text-muted">{c.sources.intro}</p>
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <div>
              <h3 className="type-eyebrow text-gold">{c.sources.works}</h3>
              <ol className="type-small mt-4 grid gap-2.5 text-ivory-dim">
                {data.works.map((w) => (
                  <li key={w.id} className="flex gap-2">
                    <span className="font-latin text-gold">{w.year}</span>
                    <span>
                      {text.works[w.id].title} —{" "}
                      <a href={w.source.url} target="_blank" rel="noopener noreferrer" className={link}>
                        {w.source.name}
                      </a>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h3 className="type-eyebrow text-gold">{c.sources.photos}</h3>
              <ul className="type-small mt-4 grid gap-2.5 text-ivory-dim">
                {data.works.map((w) =>
                  w.era === "real" ? (
                    <li key={w.id}>
                      {text.works[w.id].title} —{" "}
                      <a href={w.photo.page} target="_blank" rel="noopener noreferrer" className={link}>
                        {w.photo.author}
                      </a>
                      {", "}
                      <a href={w.photo.licenseUrl} target="_blank" rel="noopener noreferrer license" className={link}>
                        {w.photo.license}
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
              <p className="type-small mt-5 text-muted">{c.sources.illustrations}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
