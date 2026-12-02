import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ArrowIcon } from "@/components/icons";
import { SiteHeader } from "@/components/site-header";
import { locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

import { getCommonText } from "../_room/i18n/types";
import { Room } from "../_room/room";
import { isSalleId, salleIds, type SalleId } from "../data";
import { getSallesText } from "../i18n/types";
import { rooms } from "../rooms";

/** Les six pages sont construites à l'avance, dans chaque langue. */
export function generateStaticParams() {
  return salleIds.map((salle) => ({ salle }));
}

async function readSalle(params: PageProps<"/[lang]/salles/[salle]">["params"]): Promise<SalleId> {
  const { salle } = await params;
  if (!isSalleId(salle)) notFound();
  return salle;
}

export async function generateMetadata(props: PageProps<"/[lang]/salles/[salle]">): Promise<Metadata> {
  const salle = await readSalle(props.params);
  const locale = await getLocale();
  const t = await getSallesText(locale);
  return {
    title: t.salles[salle].title,
    description: t.salles[salle].intro,
    alternates: {
      canonical: `/${locale}/salles/${salle}`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/salles/${salle}`])),
    },
  };
}

/** Numéros des salles en chiffres occidentaux dans toutes les langues, comme sur l'accueil. */
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Une salle du musée, sur le modèle commun (../_room/) : scène 3D et
 * guide, frise et vitrine 2006–2046, jeu, sources ; puis la salle
 * précédente et la suivante, dans l'ordre de visite.
 */
export default function SallePage(props: PageProps<"/[lang]/salles/[salle]">) {
  // La salle vient de l'adresse : sa lecture reste dans <Suspense> pour que la navigation soit instantanée.
  return (
    <Suspense fallback={<div className="flex-1 bg-night" />}>
      <SalleContent params={props.params} />
    </Suspense>
  );
}

async function SalleContent({ params }: { params: PageProps<"/[lang]/salles/[salle]">["params"] }) {
  const salle = await readSalle(params);
  const locale = await getLocale();
  const [dict, t, c, room] = await Promise.all([
    getDictionary(locale),
    getSallesText(locale),
    getCommonText(locale),
    rooms[salle]().then((load) => load(locale)),
  ]);

  const index = salleIds.indexOf(salle);
  const previous = salleIds[index - 1];
  const next = salleIds[index + 1];
  const href = (id: SalleId) => `/${locale}/salles/${id}`;

  return (
    <div className="relative flex-1 bg-night text-ivory">
      <SiteHeader locale={locale} t={dict.header} hallLinks={salleIds.map((id) => ({ href: href(id), label: t.salles[id].title }))} />

      <main id="contenu">
        <div aria-hidden className="h-(--header-h)" />

        <Room
          locale={locale}
          slug={salle}
          title={t.salles[salle].title}
          eyebrow={`${t.hallLabel} ${pad(index + 1)} / ${pad(salleIds.length)}`}
          data={room.data}
          text={room.text}
          c={c}
          extras={room.extras}
        />

        <nav aria-label={t.navLabel} className="border-t border-gold/20 py-[clamp(2.5rem,5vw,4rem)]">
          <ul className="wrap grid gap-6 sm:grid-cols-3 sm:items-center">
            <li>
              {previous && (
                <Link href={href(previous)} rel="prev" className="nav-link group flex items-center gap-3">
                  <ArrowIcon className="size-[1.1em] shrink-0 -scale-x-100 text-gold rtl:scale-x-100" />
                  <span>
                    <span className="type-small block text-muted">{t.previous}</span>
                    {t.salles[previous].title}
                  </span>
                </Link>
              )}
            </li>
            <li className="sm:text-center">
              <Link href={`/${locale}`} className="type-ui text-gold-light underline underline-offset-4 hover:text-ivory">
                {t.backHome}
              </Link>
            </li>
            <li className="sm:justify-self-end">
              {next && (
                <Link href={href(next)} rel="next" className="btn-gold">
                  <span>
                    <span className="sr-only">{t.next} — </span>
                    {t.salles[next].title}
                  </span>
                  <ArrowIcon className="size-[1.1em] shrink-0 rtl:-scale-x-100" />
                </Link>
              )}
            </li>
          </ul>
        </nav>
      </main>
    </div>
  );
}
