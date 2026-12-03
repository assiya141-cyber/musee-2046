import type { SummaryYear } from "../data";

/**
 * Forme commune des textes de la page « Exposition éphémère ».
 * Chaque fichier de langue est vérifié avec `satisfies ExpoTexts`.
 */
export type ExpoTexts = {
  meta: { title: string; description: string };
  /** Nom de cette page dans le menu de l'en-tête. */
  navLabel: string;
  banner: {
    label: string;
    onlyOneNight: string;
    /** Mots autour des deux dates : « Du » … « au » … */
    from: string;
    to: string;
    permanentNote: string;
  };
  eyebrow: string;
  title: string;
  intro: string;
  founders: string;
  figures: {
    heading: string;
    firstParticipants: string;
    latestParticipants: string;
    latestSchools: string;
    editions: string;
  };
  timeline: {
    heading: string;
    intro: string;
    eras: {
      beginnings: { title: string; text: string };
      humanist: { title: string; text: string };
    };
    /** Numéro d'édition : « 18e édition », « 18th edition », « الدورة 18 » (voir EditionLabel). */
    edition: {
      word: string;
      suffix: (n: number) => string;
      /** Suffixe en exposant (1re, 18e). */
      superscript: boolean;
      /** Le mot avant le numéro (arabe). */
      wordFirst: boolean;
    };
    participants: (formatted: string) => string;
    officialTitle: string;
    officialSlogan: string;
    source: string;
    /** Note de l'édition 2020 (source : `sources.pandemic` de data.ts). */
    pandemic: string;
    /** Résumé de chaque thème, en langage simple (2007 et 2008 : slogan affiché tel quel). */
    summaries: Record<SummaryYear, string>;
  };
  tonight: { heading: string; title: string; text: string };
  sources: {
    heading: string;
    intro: string;
    bulletin: string;
    index: string;
    pandemic: string;
    newTab: string;
    /** Affiché après une source en français, sur les pages AR et EN. */
    inFrench: string;
  };
  /** Le tunnel du temps : la scène 3D du haut de la page. */
  tunnel: {
    /** Indicateur sous l'introduction. */
    scroll: string;
    /** Lien d'évitement vers la frise. */
    skip: string;
    /** Description de la scène et de ses données (pour les lecteurs d'écran). */
    sceneLabel: string;
    legend: string;
    listLabel: string;
    seeInTimeline: string;
    /** Annonce après le choix d'une année : « {year} », « {edition} », « {participants} ». */
    announce: string;
    portalEyebrow: string;
  };
  /** `avenir` : bouton principal, étape suivante de la visite. */
  outro: { heading: string; text: string; avenir: string; insolite: string; collections: string };
};
