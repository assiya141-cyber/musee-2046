import type { EditionYear } from "../data";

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
    edition: (n: number) => string;
    participants: (formatted: string) => string;
    officialTitle: string;
    officialSlogan: string;
    source: string;
    /** Résumé de chaque thème, en langage simple, dans la langue de la page. */
    summaries: Record<EditionYear, string>;
  };
  tonight: { heading: string; title: string; text: string };
  sources: {
    heading: string;
    intro: string;
    bulletin: string;
    index: string;
    newTab: string;
    /** Affiché après une source en français, sur les pages AR et EN. */
    inFrench: string;
  };
  outro: { heading: string; text: string; insolite: string; collections: string };
};
