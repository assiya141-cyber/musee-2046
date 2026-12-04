import type { Locale } from "@/i18n/config";

import type { BuilderId, MemoryId, MissionId } from "../data";

/**
 * Forme commune des textes de la page « Le futur commence maintenant ».
 * Chaque langue est vérifiée avec `satisfies AvenirText` : un texte oublié est une erreur au build.
 */
export type AvenirText = {
  meta: { title: string; description: string };
  languageLabel: string;
  /** Nom accessible des boutons d'écoute ; {title} est remplacé. */
  listen: string;

  hero: {
    eyebrow: string;
    title: string;
    sentence: string;
    /** Nom accessible de la frise animée. */
    timelineLabel: string;
    /** Lu par les lecteurs d'écran à la place de l'animation. */
    timelineText: string;
    now: string;
    /** Sous 2046, au départ de la frise. */
    seen: string;
    scroll: string;
    /** Nom de la liste des étapes, visible sous le hero avant « Descendre ». */
    program: string;
  };

  vote: {
    eyebrow: string;
    /** Lu à voix haute et dans les métadonnées. */
    heading: string;
    /** Le titre en trois morceaux : le 2e (« en 2046 ») est en orange futur. */
    headingParts: [string, string, string];
    intro: string;
    futureBadge: string;
    /** Lien court vers la source du souvenir (le nom complet est lu par les lecteurs d'écran). */
    source: string;
    sdgLabel: string;
    choose: string;
    chosen: string;
    /** L'encadré « Ton choix » de l'en-tête. */
    yourChoice: string;
    notChosen: string;
    /** L'encadré « Aujourd'hui » : le fait réel actuel. */
    today: string;
    privacy: string;
    sdgNote: string;
    sdgNames: Record<number, string>;
    items: Record<MemoryId, { title: string; text: string; today: string }>;
  };

  builders: {
    eyebrow: string;
    heading: string;
    intro: string;
    realBadge: string;
    source: string;
    items: Record<BuilderId, { label: string; title: string; text: string }>;
  };

  missions: {
    eyebrow: string;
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

  /** Fin de la visite : la lettre pour 2046 devient l'étoile du visiteur. */
  letter: {
    eyebrow: string;
    heading: string;
    intro: string;
    /** La lettre */
    fieldLabel: string;
    invitation: string;
    placeholder: string;
    /** {n} et {max} sont remplacés. */
    counter: string;
    privacy: string;
    seal: string;
    empty: string;
    sealedTitle: string;
    /** {date} est remplacé. */
    sealedOn: string;
    openIn: string;
    reread: string;
    hide: string;
    erase: string;
    /** L'étoile */
    light: string;
    writeFirst: string;
    /** Nom accessible du bouton-étoile. */
    starName: string;
    litText: string;
    final: string;
    home: string;
    /** La petite fenêtre */
    dialogTitle: string;
    missionLabel: string;
    noMission: string;
    download: string;
    close: string;
    imageTitle: string;
    imageFooter: string;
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
