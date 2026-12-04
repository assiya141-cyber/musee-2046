import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { CollectionsHeader } from "@/components/collections/collections-header";
import { MakersBlock } from "@/components/hall/makers-block";
import { PHOTO_HEIGHT, PHOTO_WIDTH, piecePhotoSrc } from "@/components/hall/piece-photos";
import { ArrowIcon } from "@/components/icons";
import { locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { hallIds } from "@/i18n/types";

import { hallPieces, pieceHallOf } from "../salle/hall-data";
import { salleText } from "../salle/i18n";
import { simpleText } from "./i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = simpleText(locale);
  return {
    title: t.meta.title,
    description: t.meta.description,
    alternates: {
      canonical: `/${locale}/simple`,
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}/simple`])),
    },
  };
}

/** A piece's AI-generated picture (piece-photos.ts), said as such; nothing if it has none. */
function PiecePhoto({ id, alt, note }: { id: string; alt: string; note: string }) {
  const src = piecePhotoSrc(id);
  if (!src) return null;
  return (
    <figure className="mb-5">
      <Image
        src={src}
        alt={alt}
        width={PHOTO_WIDTH}
        height={PHOTO_HEIGHT}
        sizes="(min-width: 1024px) 24rem, 100vw"
        className="aspect-video w-full rounded-[20px] bg-black object-cover"
      />
      <figcaption className="type-small mt-2 text-ivory-3">{note}</figcaption>
    </figure>
  );
}

/**
 * The accessible version (reference/DESIGN.md §10.1): the whole museum as
 * plain, semantic HTML, with the same identity on the night colour. The
 * six halls, the thirty-six pieces with their years, tags and sources. No 3D,
 * no motion. Linked from every header ("Version accessible"); the 3D pages
 * send the visitor here when the device has no WebGL.
 */
export default async function SimplePage() {
  const locale = await getLocale();
  const dict = await getDictionary(locale);
  const t = simpleText(locale);
  const s = salleText(locale);
  const home = `/${locale}`;

  return (
    <div className="relative flex-1 bg-night">
      <CollectionsHeader
        locale={locale}
        t={dict.collections.nav}
        homeLabel={dict.header.homeLabel}
        navLabel={dict.header.navLabel}
        languageLabel={dict.header.languageLabel}
        tools={dict.header.tools}
        path="/simple"
        current={false}
      />

      <main id="contenu" className="wrap pb-24 pt-[calc(var(--header-h)+7rem)]">
        <h1 className="type-display-l text-ivory-sheen">{t.title}</h1>
        <div className="mt-6 space-y-4">
          {t.intro.map((p) => (
            <p key={p} className="type-body text-ivory">
              {p}
            </p>
          ))}
        </div>

        <nav aria-labelledby="sommaire" className="mt-10">
          <h2 id="sommaire" className="type-overline">
            {t.contents}
          </h2>
          <ol className="mt-3 flex flex-wrap gap-2.5">
            {hallIds.map((id) => (
              <li key={id}>
                <a href={`#salle-${id}`} className="hall-corner">
                  {dict.halls.items[id].title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        {hallIds.map((id) => {
          const pieces = hallPieces(id, locale);
          const hall = dict.halls.items[id];
          const field = s.fields[pieceHallOf(id)];
          return (
            <section key={id} id={`salle-${id}`} aria-labelledby={`salle-${id}-titre`} className="mt-16 scroll-mt-40 border-t border-line pt-10">
              <h2 id={`salle-${id}-titre`} className="type-section text-ivory">
                {hall.title}
              </h2>
              <p className="type-body mt-3 text-ivory-2">{hall.description}</p>
              <p className="mt-4">
                <Link href={`${home}/salle/${id}`} className="hall-corner">
                  {t.enter3d.replace("{hall}", hall.title)}
                  <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
                </Link>
              </p>

              {(["archive", "futur"] as const).map((kind) => (
                <div key={kind} className="mt-10">
                  <h3 className="type-overline">{kind === "archive" ? t.archive : t.futur}</h3>
                  <ol className="mt-4 grid gap-5 lg:grid-cols-3">
                    {pieces
                      .filter((p) => p.kind === kind)
                      .map((p) => (
                        <li key={p.id}>
                          <article aria-labelledby={`piece-${p.id}`} className="glass h-full p-6">
                            <PiecePhoto id={p.id} alt={s.card.image.replace("{title}", p.title).replace("{year}", String(p.year))} note={s.card.aiImage} />
                            <p className="type-overline">
                              {p.year} · {field} · {p.place}
                            </p>
                            <p className="mt-3">
                              <span className="piece-tag" data-kind={p.kind}>
                                {p.kind === "archive" ? s.tags.archive : s.tags.futur}
                              </span>
                            </p>
                            <h4 id={`piece-${p.id}`} className="type-title mt-3 text-ivory">
                              {p.title}
                            </h4>
                            <p className="type-body mt-3 text-ivory-2">{p.text}</p>
                            <h5 className="type-overline piece-card-rule mt-5">{s.card.why}</h5>
                            <p className="type-body mt-2 text-ivory">{p.why}</p>
                            {p.makers ? (
                              <div className="mt-5">
                                <MakersBlock makers={p.makers} era={p.kind} t={s.makers} links heading="h5" headingClass="piece-card-rule" />
                              </div>
                            ) : null}
                            {p.future2046 ? (
                              <p className="type-body mt-4 text-ivory-2">
                                <strong className="font-semibold text-gold-light">{t.in2046}</strong> {p.future2046}
                              </p>
                            ) : null}
                            {p.source ? (
                              <p className="type-small mt-4 text-ivory-3">
                                {s.card.source}{" "}
                                <a href={p.source.url} target="_blank" rel="noopener noreferrer" className="underline decoration-gold/50 underline-offset-4 hover:text-gold-light">
                                  {p.source.label}
                                </a>
                              </p>
                            ) : null}
                          </article>
                        </li>
                      ))}
                  </ol>
                </div>
              ))}
            </section>
          );
        })}

        <section aria-labelledby="fin" className="mt-20 border-t border-line pt-10">
          <h2 id="fin" className="type-section text-gold">
            {t.closing.title}
          </h2>
          <p className="type-body mt-4 text-ivory">{t.closing.text}</p>
          <div className="mt-6 flex flex-wrap gap-4">
            <Link href={`${home}/visite`} className="btn-gold">
              {t.closing.tour}
              <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
            </Link>
            <Link href={home} className="btn-outline">
              {t.closing.home}
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}
