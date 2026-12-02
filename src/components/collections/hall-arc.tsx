import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";

import type { Locale } from "@/i18n/config";
import { hallIds, type Dictionary } from "@/i18n/types";

import { ArrowIcon } from "../icons";
import { hallPhotos } from "./assets";

/**
 * The five hall cards of the 2046 hall, standing in an arc on the floor of
 * the hall (collections-living-museum-reference.png). Each card opens its hall's section on
 * the homepage until the hall pages exist.
 *
 * The arc is a per-card turn towards the middle (`--arc`: -2 … 2 from the
 * centre), mirrored in Arabic through `--arc-dir`, never by flipping the
 * card; the outer cards stand tallest and the middle one lowest (`--rise`),
 * as in the reference. Below `lg` the cards become a horizontal row that snaps.
 */
/** How much lower each card's top stands, by its distance from the middle: the middle one keeps clear of the Earth, but never so low that its text no longer fits (short screens). */
const RISE = ["min(13svh, 40svh - 15rem)", "4.5svh", "0svh"];
/** The outer cards stand nearer the visitor, so their feet are a little lower. */
const DROP = ["0svh", "0.8svh", "2svh"];

export function HallArc({ locale, t, titles }: {
  locale: Locale;
  t: Dictionary["collections"];
  titles: Dictionary["halls"]["items"];
}) {
  return (
    <ul aria-label={t.cardsLabel} className="hall-arc">
      {hallIds.map((id, i) => {
        const photo = hallPhotos[id];
        return (
          <li key={id} className="hall-arc-item" style={{ "--arc": i - 2, "--rise": RISE[Math.abs(i - 2)], "--drop": DROP[Math.abs(i - 2)], "--i": i } as CSSProperties}>
            <Link href={`/${locale}#hall-${id}`} className="coll-card group">
              <span className="coll-card-photo">
                <Image
                  src={photo.src}
                  alt=""
                  fill
                  sizes="(min-width: 64rem) 18vw, 72vw"
                  placeholder="blur"
                  className="object-cover transition-transform duration-700 ease-[var(--ease-arrive)] group-hover:scale-[1.05] group-focus-visible:scale-[1.05]"
                />
                {photo.placeholder && (
                  <span aria-hidden className="placeholder-tag absolute start-2 top-2">
                    {t.placeholder}
                  </span>
                )}
              </span>
              <span className="flex shrink-0 flex-col items-center px-[8%] pb-[9%] text-center">
                <span className="type-coll-card-title text-ivory">
                  <span className="font-latin">{String(i + 1).padStart(2, "0")}.</span> {titles[id].title}
                </span>
                <span className="type-coll-card-text mt-[0.5em] text-ivory-dim">{t.teasers[id]}</span>
                <span aria-hidden className="coll-card-button mt-[clamp(0.75rem,2.2svh,1.4rem)]">
                  {t.explore}
                  <ArrowIcon className="size-[1.05em] rtl:-scale-x-100" />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
