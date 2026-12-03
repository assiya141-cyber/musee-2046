"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { HomeIcon } from "@/components/icons";

import type { AvenirText } from "../i18n/types";
import "./avenir.css";
import { useAvenir } from "./store";

type Props = {
  t: AvenirText["star"];
  missionTitles: AvenirText["missions"]["items"];
  home: string;
};

/** Petites étoiles fixes du ciel (positions en %, toujours les mêmes : pas d'écart serveur / navigateur). */
const SKY = Array.from({ length: 42 }, (_, i) => ({
  x: (i * 37.3 + 11) % 100,
  y: (i * 23.7 + 7) % 100,
  r: i % 5 === 0 ? 1.4 : 0.8,
  o: 0.25 + ((i * 13) % 5) / 12,
}));

/**
 * « Allumez votre étoile » : dernier geste de la visite. Un seul bouton ;
 * l'étoile s'allume avec le nom de la mission choisie (lue sur l'appareil),
 * puis la phrase finale et le retour au musée. Rien n'est envoyé.
 */
export function LightStar({ t, missionTitles, home }: Props) {
  const { mission } = useAvenir();
  const [lit, setLit] = useState(false);
  const after = useRef<HTMLDivElement>(null);
  const missionTitle = mission ? missionTitles[mission].title : null;

  const light = () => {
    setLit(true);
    // Le bouton disparaît : le focus passe à la phrase finale, lue par les lecteurs d'écran.
    requestAnimationFrame(() => after.current?.focus());
  };

  return (
    <div className="relative mx-auto flex min-h-[24rem] max-w-[52rem] flex-col items-center justify-center overflow-hidden rounded-[1.5rem] border border-gold/20 bg-abyss/60 px-5 py-12 text-center">
      <svg aria-hidden className="pointer-events-none absolute inset-0 size-full text-ice" preserveAspectRatio="none">
        {SKY.map((s, i) => (
          <circle key={i} cx={`${s.x}%`} cy={`${s.y}%`} r={s.r} fill="currentColor" opacity={s.o} />
        ))}
      </svg>

      {!lit ? (
        <button type="button" onClick={light} className="btn-gold btn-gold-lg relative">
          {t.button}
        </button>
      ) : (
        <div className="relative flex flex-col items-center">
          <svg
            role="img"
            aria-label={missionTitle ? t.starMission.replace("{mission}", missionTitle) : t.starAlone}
            viewBox="0 0 120 120"
            className="avenir-star size-32 text-gold-light"
          >
            <defs>
              <radialGradient id="avenir-star-halo">
                <stop offset="0%" stopColor="currentColor" stopOpacity="0.35" />
                <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="60" cy="60" r="58" fill="url(#avenir-star-halo)" />
            <path d="M60 18C63 50 70 57 102 60 70 63 63 70 60 102 57 70 50 63 18 60 50 57 57 50 60 18Z" fill="currentColor" />
          </svg>
          {missionTitle && (
            <p aria-hidden className="avenir-star type-ui mt-3 text-gold-light">
              {missionTitle}
            </p>
          )}

          <div ref={after} tabIndex={-1} className="avenir-star-after mt-8 flex flex-col items-center outline-none">
            <p className="type-tagline max-w-[32rem] text-balance text-ivory">{t.final}</p>
            <Link href={home} className="btn-gold mt-8">
              <HomeIcon className="size-[1.1em]" />
              {t.home}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
