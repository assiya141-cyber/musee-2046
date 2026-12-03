import type { Locale } from "@/i18n/config";

import type { BuilderId, MemoryId, MissionId } from "../data";

/**
 * Forme commune des textes de la page « Le futur commence maintenant ».
 * Chaque langue est vérifiée avec `satisfies AvenirText` : un texte oublié est une erreur au build.
 */
export type AvenirText = {
  meta: { title: string; description: string };
  languageLabel: string;

  hero: {
    eyebrow: string;
    title: string;
    sentence: string;
    /** Nom accessible de la frise animée. */
    timelineLabel: string;
    /** Lu par les lecteurs d'écran à la place de l'animation. */
    timelineText: string;
    now: string;
    scroll: string;
  };

  vote: {
    heading: string;
    intro: string;
    futureBadge: string;
    /** « selon » + nom de la source. */
    according: string;
    sdgLabel: string;
    choose: string;
    chosen: string;
    resultHeading: string;
    /** {title}, {sdg} et {name} sont remplacés. */
    result: string;
    privacy: string;
    sdgNote: string;
    sdgNames: Record<number, string>;
    items: Record<MemoryId, { title: string; text: string }>;
  };

  builders: {
    heading: string;
    intro: string;
    realBadge: string;
    source: string;
    items: Record<BuilderId, { label: string; title: string; text: string }>;
  };

  missions: {
    heading: string;
    intro: string;
    flip: string;
    back: string;
    stepsLabel: string;
    choose: string;
    chosen: string;
    linkLabel: string;
    items: Record<MissionId, { title: string; teaser: string; steps: [string, string, string]; link: string; language?: string }>;
  };

  capsule: {
    heading: string;
    intro: string;
    fieldLabel: string;
    placeholder: string;
    /** {n} et {max} sont remplacés. */
    counter: string;
    privacy: string;
    seal: string;
    sealing: string;
    sealedTitle: string;
    /** {date} est remplacé. */
    sealedOn: string;
    openIn: string;
    download: string;
    erase: string;
    reread: string;
    hide: string;
    empty: string;
    imageTitle: string;
    imageFooter: string;
  };

  /** Fin de la visite : le visiteur allume son étoile. */
  star: {
    eyebrow: string;
    heading: string;
    intro: string;
    /** Nom accessible du ciel. */
    skyLabel: string;
    button: string;
    /** Nom de l'étoile quand aucune mission n'est choisie. */
    starAlone: string;
    /** {mission} est remplacé. */
    starMission: string;
    final: string;
    home: string;
  };

  /** Petit lien tout en bas : sources et remerciements. */
  credits: {
    summary: string;
    teamHeading: string;
    team: string;
    members: string;
    sourcesHeading: string;
    /** {date} est remplacé. */
    checked: string;
    sourcesGroups: { sdg: string; memories: string; builders: string; missions: string };
  };
};

const loaders: Record<Locale, () => Promise<AvenirText>> = {
  fr: () => import("./fr").then((m) => m.default),
  ar: () => import("./ar").then((m) => m.default),
  en: () => import("./en").then((m) => m.default),
};

export function getAvenirText(locale: Locale): Promise<AvenirText> {
  return loaders[locale]();
}
