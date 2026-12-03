/**
 * Faits non traduits de l'exposition « 20 ans de la Nuit de l'Info ».
 * Vérifiés le 2 décembre 2026 sur les pages officielles
 * https://www.nuitdelinfo.com/archives/AAAA (ligne « Le thème : » et bloc « En bref »).
 */

/** Années archivées sur le site officiel. */
export const editionYears = [
  2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025,
] as const;
export type EditionYear = (typeof editionYears)[number];

/** Années dont la page officielle ne donne qu'un slogan : il est affiché tel quel, sans résumé. */
export type SloganYear = 2007 | 2008;
export type SummaryYear = Exclude<EditionYear, SloganYear>;

export type Edition = {
  participants: number;
  /** Titre officiel, copié mot pour mot (en français). `null` : pas de thème sur la page officielle. */
  officialTitle: string | null;
  /** « slogan » : la page officielle ne donne qu'un slogan, pas un sujet détaillé. */
  kind: "theme" | "slogan" | "missing";
};

export const editions: Record<EditionYear, Edition> = {
  2007: { participants: 202, kind: "slogan", officialTitle: "Le défi d’une nuit, un projet de folie, votre seul ennui : le lever du soleil" },
  2008: { participants: 231, kind: "slogan", officialTitle: "Nuit « sociable », communicante et innovante !" },
  2009: {
    participants: 584,
    kind: "theme",
    officialTitle:
      "Développement durable, recyclage, réseaux sociaux & GreenIT : réseau social de récupération et valorisation des déchets informatiques",
  },
  2010: {
    participants: 1012,
    kind: "theme",
    officialTitle: "Développement durable : l’organisation du co-voiturage au sein d’une communauté universitaire",
  },
  2011: { participants: 1361, kind: "theme", officialTitle: "Réseau social, quand tu t’offres à nous !" },
  2012: { participants: 2113, kind: "theme", officialTitle: "Promotion et valorisation du patrimoine culturel français" },
  2013: { participants: 2853, kind: "theme", officialTitle: "Y-Commerce, Le commerce pour vous et par vous (Your Commerce)" },
  2014: { participants: 2913, kind: "theme", officialTitle: "La Nuit au service de l’Humanité" },
  2015: { participants: 2847, kind: "theme", officialTitle: "Urgences et Réseaux Sociaux" },
  2016: { participants: 3064, kind: "theme", officialTitle: "Venir en aide aux réfugiés" },
  2017: { participants: 3325, kind: "theme", officialTitle: "En route pour la fête !" },
  2018: { participants: 4023, kind: "theme", officialTitle: "L’assistance numérique d’un explorateur en conditions extrêmes" },
  2019: { participants: 4185, kind: "theme", officialTitle: "Augmenter le pouvoir d’agir des étudiant·e·s en situation de précarité" },
  2020: { participants: 1308, kind: "theme", officialTitle: "Suivre l’activité des surfeurs et l’exposition à leur milieu" },
  2021: { participants: 3637, kind: "theme", officialTitle: "L’informatique à l’aide de l’histoire des sauvetages en mer" },
  2022: { participants: 4615, kind: "theme", officialTitle: "SexInfo, La prévention par le jeu" },
  2023: { participants: 5213, kind: "theme", officialTitle: "Faire face au changement climatique : le vrai du faux" },
  2024: { participants: 6027, kind: "theme", officialTitle: "Et si l’océan était un corps humain ?" },
  2025: { participants: 6177, kind: "missing", officialTitle: null },
};

/** Première édition : 2007. */
export const editionNumber = (year: number) => year - 2006;

/** Les deux époques de la frise (d'après le bulletin 1024 : « Depuis 2014, la Nuit se veut encore plus humaniste »). */
export const eras = {
  beginnings: editionYears.filter((y) => y < 2014),
  humanist: editionYears.filter((y) => y >= 2014),
} as const;

/** Chiffres clés (pages officielles 2007 et 2025). */
export const keyFigures = { firstParticipants: 202, latestParticipants: 6177, latestSchools: 175, editions: 20 } as const;

/** La nuit de l'exposition, heures du sujet officiel 2026 (heure de Paris). */
export const opening = { start: "2026-12-03T16:39:00+01:00", end: "2026-12-04T08:01:00+01:00" } as const;

export const archiveUrl = (year: number) => `https://www.nuitdelinfo.com/archives/${year}`;

export const sources = {
  bulletin: "https://1024.socinfo.fr/2020/04/1024_15_2020_107.pdf",
  index: "https://www.nuitdelinfo.com/nuitinfo/editions_precedentes",
  /** Bulletin 1024 n° 17 (avril 2021), article du bureau : l'édition 2020 s'est tenue à distance. */
  pandemic: "https://1024.socinfo.fr/2021/04/1024_17_2021_113.pdf",
} as const;
