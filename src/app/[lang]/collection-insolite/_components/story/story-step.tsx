import type { Locale } from "@/i18n/config";

import type { ItemId } from "../../i18n/types";
import { CartelStory } from "../cartel-story";
import { TermTooltip } from "../term-tooltip";

/** Ce qu'une étape affiche d'une pièce (préparé par la page, côté serveur). */
export type StoryPiece = {
  id: ItemId;
  /** « 01 » à « 07 ». */
  num: string;
  year: number;
  title: string;
  /** Nom court, pour l'étiquette sous la pièce (« Ingenuity »). */
  short: string;
  place: string;
  essential: string;
  story: readonly string[];
  surprise: string;
  note?: string;
  kind: { label: string; value: string; hint: string };
  origin: { label: string; value: string; hint: string };
};

export type StoryStepLabels = {
  yearLabel: string;
  placeLabel: string;
  archiveTag: string;
  sourceLink: string;
  cartel: {
    essential: string;
    readMore: string;
    readLess: string;
    listen: string;
    stop: string;
    surprise: string;
    note: string;
  };
};

/**
 * Le cartel court d'une histoire (DESIGN1 §6.10, carte opaque) :
 * numéro · année · lieu, étiquettes (ARCHIVE, Type, Origine avec info-bulle), titre,
 * « L'essentiel », puis « Lire l'histoire complète » (aria-expanded) et « Écouter »,
 * et le lien vers les sources. Le titre reçoit le focus quand on arrive par un chapitre.
 */
export function StoryStep({ piece, labels, locale, active }: { piece: StoryPiece; labels: StoryStepLabels; locale: Locale; active: boolean }) {
  return (
    <article
      aria-labelledby={`cartel-${piece.id}-titre`}
      data-active={active || undefined}
      className="w-full rounded-[28px] bg-charcoal-stage p-[clamp(1.25rem,2vw,1.75rem)] shadow-[inset_0_1px_0_var(--hairline)] motion-safe:opacity-45 motion-safe:transition-opacity motion-safe:duration-[400ms] motion-safe:data-active:opacity-100"
    >
      <p className="type-small flex flex-wrap items-baseline gap-x-3 gap-y-1 text-steel">
        <span aria-hidden className="font-latin text-porcelain">
          {piece.num}
        </span>
        <span>
          <span className="sr-only">{labels.yearLabel} </span>
          <span className="font-latin text-porcelain">{piece.year}</span>
        </span>
        <span aria-hidden>·</span>
        <span>
          <span className="sr-only">{labels.placeLabel} </span>
          {piece.place}
        </span>
      </p>

      <ul className="mt-3 flex flex-wrap items-center gap-2">
        <li>
          <span className="piece-tag" data-kind="archive">
            {labels.archiveTag}
          </span>
        </li>
        <li>
          <TermTooltip label={piece.kind.label} value={piece.kind.value} hint={piece.kind.hint} />
        </li>
        <li>
          <TermTooltip label={piece.origin.label} value={piece.origin.value} hint={piece.origin.hint} />
        </li>
      </ul>

      <h3 id={`cartel-${piece.id}-titre`} tabIndex={-1} className="type-card-title mt-3 text-balance text-porcelain outline-none">
        {piece.title}
      </h3>

      <CartelStory
        id={piece.id}
        locale={locale}
        title={piece.title}
        essential={piece.essential}
        story={piece.story}
        surprise={piece.surprise}
        note={piece.note}
        labels={labels.cartel}
        after={
          <a href={`#sources-${piece.id}`} className="type-ui ms-1 text-sky-link underline-offset-4 hover:underline">
            {labels.sourceLink}
            <span className="sr-only"> : {piece.title}</span>
          </a>
        }
      />
    </article>
  );
}
