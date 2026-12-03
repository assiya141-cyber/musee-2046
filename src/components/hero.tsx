import Image from "next/image";
import Link from "next/link";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/types";

import courtyard from "../../public/images/courtyard.webp";
import { HallCards } from "./hall-cards";
import { ArrowIcon, MouseIcon } from "./icons";
import { GlobeSlot } from "./globe/globe-slot";
import { JourneyLink } from "./journey/journey-link";

/**
 * First screen, built on the reference (Museum 2046.png): the courtyard
 * photo, the HTML type on the start side, the 3D Earth above the
 * courtyard floor and the five hall cards along the foot. The site header
 * is drawn over it (see page.tsx), so the hero reserves its height.
 *
 * From `lg` up the hero is one screen tall, stacked in four bands that
 * share the height: header · stage (text + globe) · scroll cue · cards.
 * The globe is sized by the stage band, never by the screen width,
 * so it cannot run into the cue or the cards on wide or short screens.
 *
 * The photo only ever covers one screen and fades into the night colour
 * at its foot, which is also where the halls section begins: no seam.
 *
 * In Arabic the photo is mirrored and every position is logical, so the
 * whole composition flips.
 */
export function Hero({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const { hero } = dict;

  return (
    <div className="relative isolate flex flex-col overflow-hidden bg-abyss lg:h-svh lg:min-h-[36rem]">
      {/* Photo plate: one screen high, framed from the top so the roof curve stays in view. */}
      <div aria-hidden className="hero-plate absolute inset-x-0 top-0 -z-10 h-svh lg:h-full">
        <Image
          src={courtyard}
          alt=""
          fill
          preload
          quality={90}
          sizes="100vw"
          placeholder="blur"
          className="object-cover object-[50%_32%] rtl:-scale-x-100"
        />
        <div className="hero-shade absolute inset-0" />
      </div>

      <div aria-hidden className="h-(--header-h) shrink-0" />

      {/* Stage band: text on the start side, the Earth above the courtyard floor. */}
      <div className="relative flex min-h-0 flex-1 flex-col lg:block">
        <section aria-labelledby="hero-title" className="wrap relative z-10">
          <div className="max-w-[38rem] pt-[clamp(1rem,calc(22svh-7rem),6.5rem)] lg:max-w-[40%]">
            <p className="type-eyebrow flex flex-wrap items-center gap-[0.45em] text-ivory-dim">
              {hero.eyebrow.map((word, i) => (
                <span key={word} className="flex items-center gap-[0.45em]">
                  {i > 0 && <span aria-hidden>•</span>}
                  {word}
                </span>
              ))}
              <span aria-hidden className="ms-[0.2em] h-px w-[5.2em] bg-gold/70" />
            </p>

            <h1 id="hero-title" className="type-hero mt-[clamp(0.9rem,2.4svh,2rem)]">
              <span className="text-ivory-sheen block">{hero.title}</span>
              {/* "2046" is drawn in the Latin serif in every language, as in the wordmark. */}
              <span className="text-gold font-latin hero-2046 -mt-[0.1em] block text-[1.17em]">2046</span>
            </h1>

            <p className="type-tagline mt-[clamp(0.6rem,1.4svh,1.25rem)] text-ivory">
              {hero.tagline[0]}
              <br />
              {hero.tagline[1]}
            </p>

            <div className="mt-[clamp(1rem,2.8svh,2rem)] flex flex-wrap items-center gap-4">
              {/* Travels to the 2046 hall (the journey); a plain link without JavaScript. */}
              <JourneyLink href={`/${locale}/collections`} className="btn-gold btn-gold-lg">
                {hero.primaryCta}
                <ArrowIcon className="size-[1.1em] rtl:-scale-x-100" />
              </JourneyLink>
              {/* The guided tour (also the G key, from anywhere). */}
              <Link href={`/${locale}/visite`} className="btn-outline">
                {hero.tourCta}
              </Link>
              {/* "Watch Trailer" stays hidden until the video exists. */}
            </div>
          </div>
        </section>

        {/* The Earth: height comes from the stage band, width from the canvas aspect;
            centred where the reference places its centrepiece (54 % across). The scene
            refits itself to any aspect. In Arabic only its position mirrors: the globe
            itself keeps true geography and turns west to east. */}
        <div className="relative mx-auto mt-8 aspect-square w-[min(88%,26rem)] lg:absolute lg:bottom-0 lg:top-[1.5svh] lg:start-[54.5%] lg:mt-0 lg:aspect-[1.05] lg:w-auto lg:max-w-[36%] lg:-translate-x-1/2 lg:rtl:translate-x-1/2">
          <GlobeSlot id="home" label={hero.sceneLabel} />
        </div>
      </div>

      {/* Scroll cue band, between the globe and the cards. */}
      <div className="relative z-10 hidden h-[clamp(3.25rem,9svh,5.5rem)] shrink-0 justify-center lg:flex">
        <a
          href="#halls"
          className="type-small flex flex-col items-center justify-end gap-[clamp(0.2rem,0.8svh,0.5rem)] text-ivory-dim transition-colors hover:text-gold-light"
        >
          <MouseIcon className="h-[clamp(1.4rem,3.2svh,1.9rem)] w-auto" />
          {hero.scroll}
          <span aria-hidden className="h-[clamp(0.75rem,2.2svh,1.5rem)] w-px bg-ivory/50" />
        </a>
      </div>

      <div className="wrap relative z-10 shrink-0 pb-[clamp(1.25rem,7.5svh,4.5rem)] pt-[clamp(1.5rem,1.2svh,1.5rem)] lg:pt-[clamp(0.5rem,1.2svh,1rem)]">
        <HallCards t={dict.halls} />
      </div>
    </div>
  );
}
