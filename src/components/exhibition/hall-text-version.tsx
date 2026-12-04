import Link from "next/link";

import { ArrowIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";

import { exhibitionUiTexts } from "./i18n";
import { RichText } from "./rich-text";
import type { DocBlock, Exhibit, ExhibitDocument, ExhibitItem, HallContent, HallDocument } from "./types";

/** What a hall has to read in this language. */
export type HallText =
  | { kind: "document"; data: HallDocument }
  | { kind: "structured"; data: HallContent }
  /** Approved in French, not yet translated into this language. */
  | { kind: "pending" }
  /** Not written yet. */
  | { kind: "preparing" };

export type Ui = (typeof exhibitionUiTexts)[Locale];

/**
 * The accessible text version of a hall, right under its 3D room on the
 * same page (#texte): every exhibition in full, as plain HTML (headings,
 * lists, tables, links), for the keyboard and screen readers. The room's
 * "Accessible text version" control leads here; "Back to the 3D hall"
 * leads back up.
 */
export function HallTextVersion({
  locale,
  hallNumber,
  hallTitle,
  path,
  text,
  roomHref = "#salle",
}: {
  locale: Locale;
  hallNumber: number;
  hallTitle: string;
  /** Path of the hall under the locale, e.g. "/collections/ia". */
  path: string;
  text: HallText;
  /** Where "Back to the 3D hall" leads: the room above (default), or the hall's corridor. */
  roomHref?: string;
}) {
  const ui = exhibitionUiTexts[locale];
  const exhibits = text.kind === "document" || text.kind === "structured" ? text.data.exhibits : [];

  return (
    <section id="texte" aria-labelledby="texte-titre" className="relative scroll-mt-4 bg-night pt-[clamp(3rem,6vw,5rem)]">
      <header className="wrap">
        <a href={roomHref} className="hall-corner">
          <ArrowIcon className={roomHref.startsWith("#") ? "size-[1.1em] -rotate-90" : "size-[1.1em] -scale-x-100 rtl:scale-x-100"} />
          {ui.room.backToRoom}
        </a>
        <div className="header-rule mt-[clamp(2rem,4vw,3rem)] max-w-[52rem] pb-[clamp(2rem,4vw,3rem)]">
          <p className="type-eyebrow text-gold-light">
            {ui.hallLabel(hallNumber)} · {hallTitle}
          </p>
          <h2 id="texte-titre" className="type-section text-gold mt-5">
            {ui.room.textVersion}
          </h2>
          <p className="type-lead mt-6 text-ivory-dim">{ui.room.textLead}</p>
        </div>
      </header>

      {exhibits.length > 0 && (
        <nav aria-label={ui.tocLabel} className="wrap mt-[clamp(2rem,4vw,3rem)]">
          <ol className="grid gap-[clamp(0.75rem,1.1vw,1.25rem)] sm:grid-cols-2 xl:grid-cols-4">
            {exhibits.map((ex) => (
              <li key={ex.id}>
                <a href={`#${ex.id}`} className="glass-card flex h-full items-start gap-4 rounded-[clamp(0.9rem,1.1vw,1.25rem)] p-5">
                  <span className="font-latin text-gold text-[clamp(1.4rem,1.8vw,1.9rem)] leading-none">{ex.number}</span>
                  <span className="type-card-title text-ivory">{ex.title}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      {text.kind === "document" && text.data.exhibits.map((ex) => <DocumentArticle key={ex.id} ex={ex} ui={ui} />)}
      {text.kind === "structured" && text.data.exhibits.map((ex) => <ExhibitArticle key={ex.id} ex={ex} ui={ui} />)}

      {text.kind === "pending" && (
        <Notice title={ui.pending.title} text={ui.pending.text}>
          <Link href={`/fr${path}#texte`} hrefLang="fr" className="btn-gold mt-8">
            <span lang="fr">{ui.pending.readInFrench}</span>
            <ArrowIcon className="size-[1em] rtl:-scale-x-100" />
          </Link>
        </Notice>
      )}
      {text.kind === "preparing" && <Notice title={ui.room.preparing.title} text={ui.room.preparing.text} />}

      <footer className="wrap py-[clamp(3rem,6vw,5rem)]">
        <Link href={`/${locale}/collections`} className="btn-gold">
          <ArrowIcon className="size-[1em] -scale-x-100 rtl:scale-x-100" />
          {ui.room.backToHall}
        </Link>
      </footer>
    </section>
  );
}

function Notice({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="wrap mt-[clamp(2rem,4vw,3rem)]">
      <div className="glass-panel max-w-[46rem] rounded-2xl p-[clamp(1.5rem,3vw,2.5rem)]">
        <h3 className="type-tagline text-gold-light">{title}</h3>
        <p className="type-body mt-4 text-ivory-dim">{text}</p>
        {children}
      </div>
    </div>
  );
}

/* ── A hall written in its own parts (Hall 1) ── */

function DocumentArticle({ ex, ui }: { ex: ExhibitDocument; ui: Ui }) {
  const titleId = `${ex.id}-title`;
  return (
    <article id={ex.id} aria-labelledby={titleId} className="wrap mt-[clamp(4rem,8vw,7rem)] scroll-mt-6">
      <header className="header-rule max-w-[58rem] pb-8">
        <p className="font-latin text-gold text-[clamp(2.2rem,3.4vw,3.4rem)] leading-none">{ex.number}</p>
        <h3 id={titleId} className="type-hall-title mt-4 text-ivory">
          {ex.title}
        </h3>
        <p className="type-small mt-4 text-muted">{ex.meta}</p>
      </header>

      <DocumentBody ex={ex} ui={ui} level={4} />
    </article>
  );
}

/**
 * An exhibition's parts and sources, as written (approved text, verbatim):
 * in the text version (headings h4), and in the panel a stele opens (h3).
 */
export function DocumentBody({ ex, ui, level }: { ex: ExhibitDocument; ui: Ui; level: 3 | 4 }) {
  const Heading = level === 3 ? "h3" : "h4";
  return (
    <>
      <div className="mt-10 max-w-[50rem] space-y-12">
        {ex.sections.map((section, i) => (
          <section key={i}>
            <Heading className="type-tagline text-gold-light">{section.title}</Heading>
            <div className="mt-5 space-y-4">
              {section.blocks.map((block, j) => (
                <DocBlockView key={j} block={block} />
              ))}
            </div>
          </section>
        ))}
      </div>

      <Sources sources={ex.sources} ui={ui} level={level} />
    </>
  );
}

function DocBlockView({ block }: { block: DocBlock }) {
  if ("p" in block) {
    return (
      <p className="type-body text-ivory-dim">
        <RichText text={block.p} />
      </p>
    );
  }
  if ("list" in block) {
    return (
      <ul className="space-y-3">
        {block.list.map((line, i) => (
          <li key={i} className="type-body relative ps-5 text-ivory-dim">
            <span aria-hidden className="absolute start-0 top-[0.62em] size-1.5 rotate-45 bg-gold" />
            <RichText text={line} />
          </li>
        ))}
      </ul>
    );
  }
  const { head, rows } = block.table;
  return (
    <div className="glass-panel overflow-x-auto rounded-2xl p-[clamp(1rem,2vw,1.6rem)]">
      <table className="type-small w-full border-collapse text-start">
        <thead>
          <tr>
            {head.map((cell, i) => (
              <th key={i} scope="col" className="pb-3 pe-4 text-start font-normal text-gold-light">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t border-gold/20 align-top">
              {row.map((cell, j) =>
                j === 0 ? (
                  <th key={j} scope="row" className="py-3 pe-4 text-start font-normal whitespace-nowrap text-gold-light">
                    <RichText text={cell} />
                  </th>
                ) : (
                  <td key={j} className="py-3 pe-4 text-ivory-dim">
                    <RichText text={cell} />
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ── A hall written in the shared fields (Hall 3) ── */

function ExhibitArticle({ ex, ui }: { ex: Exhibit; ui: Ui }) {
  const s = ui.sections;
  const titleId = `${ex.id}-title`;
  return (
    <article id={ex.id} aria-labelledby={titleId} className="wrap mt-[clamp(4rem,8vw,7rem)] scroll-mt-6">
      <header className="header-rule max-w-[58rem] pb-8">
        <p className="font-latin text-gold text-[clamp(2.2rem,3.4vw,3.4rem)] leading-none">{ex.number}</p>
        <h3 id={titleId} className="type-hall-title mt-4 text-ivory">
          {ex.title}
        </h3>
        <p className="type-small mt-4 text-muted">{ex.meta}</p>
        <p className="type-lead mt-6 text-ivory-dim">
          <RichText text={ex.intro} />
        </p>
      </header>

      <div className="mt-10 grid gap-x-[clamp(2.5rem,4vw,4.5rem)] gap-y-12 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,27rem)]">
        <div className="max-w-[50rem] space-y-12">
          <Block title={s.established}>
            <Items items={ex.established} />
          </Block>
          <Block title={s.people}>
            <Items items={ex.people} />
          </Block>
          <section className="glass-panel rounded-2xl p-[clamp(1.25rem,2.4vw,2rem)]">
            <h4 className="type-tagline text-gold-light">{s.meaning}</h4>
            <p className="type-body mt-4 text-ivory-dim">
              <RichText text={ex.meaning} />
            </p>
          </section>
          <Block title={s.nuances}>
            <Items items={ex.nuances} />
          </Block>
        </div>

        <aside className="space-y-8 self-start">
          <section className="glass-panel rounded-2xl p-[clamp(1.25rem,2.4vw,2rem)]">
            <h4 className="type-tagline text-gold-light">{s.timeline}</h4>
            <table className="type-small mt-5 w-full border-collapse text-start">
              <caption className="sr-only">{s.timeline}</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">{s.date}</th>
                  <th scope="col">{s.event}</th>
                </tr>
              </thead>
              <tbody>
                {ex.timeline.map((row, i) => (
                  <tr key={i} className="border-t border-gold/20 align-top">
                    <th scope="row" className="w-[38%] py-3 pe-4 text-start font-normal text-gold-light">
                      {row.date}
                    </th>
                    <td className="py-3 text-ivory-dim">
                      <RichText text={row.event} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="glass-panel rounded-2xl p-[clamp(1.25rem,2.4vw,2rem)]">
            <h4 className="type-tagline text-gold-light">{s.kinds}</h4>
            <div className="mt-5">
              <Items items={ex.kinds} />
            </div>
          </section>
        </aside>
      </div>

      <Sources sources={ex.sources} ui={ui} />
    </article>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="type-tagline text-gold-light">{title}</h4>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Items({ items }: { items: ExhibitItem[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item, i) => (
        <li key={i} className="type-body relative ps-5 text-ivory-dim">
          <span aria-hidden className="absolute start-0 top-[0.62em] size-1.5 rotate-45 bg-gold" />
          {item.lead && (
            <strong className="font-semibold text-ivory">
              <RichText text={item.lead} />
            </strong>
          )}
          {item.lead && item.text && " "}
          {item.text && <RichText text={item.text} />}
          {item.sub && (
            <ul className="mt-3 space-y-2 ps-1">
              {item.sub.map((line, j) => (
                <li key={j} className="relative ps-5">
                  <span aria-hidden className="absolute start-0 top-[0.7em] h-px w-2.5 bg-gold/70" />
                  <RichText text={line} />
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

function Sources({ sources, ui, level = 4 }: { sources: { label: string; href: string }[]; ui: Ui; level?: 3 | 4 }) {
  const Heading = level === 3 ? "h3" : "h4";
  return (
    <details className="glass-panel group mt-12 max-w-[58rem] rounded-2xl">
      <summary className="type-ui flex cursor-pointer list-none items-center justify-between gap-4 p-[clamp(1.1rem,2vw,1.6rem)] text-ivory hover:text-gold-light [&::-webkit-details-marker]:hidden">
        <Heading>{ui.sections.sources(sources.length)}</Heading>
        <span aria-hidden className="text-gold transition-transform duration-300 group-open:rotate-45 motion-reduce:transition-none">
          +
        </span>
      </summary>
      <ol className="type-small list-decimal space-y-3 px-[clamp(1.1rem,2vw,1.6rem)] pb-[clamp(1.1rem,2vw,1.6rem)] ps-[calc(clamp(1.1rem,2vw,1.6rem)+1.5em)] text-muted marker:text-gold">
        {sources.map((src) => (
          <li key={src.href}>
            <a
              href={src.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ivory-dim underline decoration-gold/50 underline-offset-4 transition-colors hover:text-gold-light"
            >
              <RichText text={src.label} />
              <span className="sr-only"> {ui.newTab}</span>
            </a>
          </li>
        ))}
      </ol>
    </details>
  );
}
