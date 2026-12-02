import type { ExpoTexts } from "./types";

const fr = {
  meta: {
    title: "Exposition éphémère : 20 ans de Nuit de l’Info",
    description:
      "Une exposition d’une seule nuit, du 3 au 4 décembre 2026 : vingt éditions de la Nuit de l’Info, de 202 participants en 2007 à des milliers aujourd’hui.",
  },
  navLabel: "Exposition éphémère",
  banner: {
    label: "Exposition éphémère",
    onlyOneNight: "Une nuit seulement",
    from: "Du",
    to: "au",
    permanentNote: "Les salles du musée sont permanentes. Cette exposition, elle, ferme au petit matin.",
  },
  eyebrow: "2007–2026 · 20e édition",
  title: "20 ans de Nuit de l’Info",
  intro:
    "Chaque année, début décembre, des étudiantes et des étudiants ont une nuit pour développer une application et relever des défis. Cette exposition retrace les vingt éditions de cette aventure, de la première à celle que vous vivez.",
  founders:
    "Tout commence en 2007, à l’initiative d’un groupe d’enseignants de Mulhouse et de Sophia Antipolis, autour de Pierre-Alain Muller, Sébastien Mosser et Mireille Blay-Fornarino. La première année, 202 étudiants participent. Aujourd’hui, ils sont des milliers.",
  figures: {
    heading: "En quelques chiffres",
    firstParticipants: "participants en 2007",
    latestParticipants: "participants en 2025",
    latestSchools: "écoles en 2025",
    editions: "éditions, avec celle de 2026",
  },
  timeline: {
    heading: "La frise des éditions",
    intro: "Pour chaque année : le sujet résumé simplement, puis son titre officiel, tel qu’il figure sur le site de la Nuit de l’Info.",
    eras: {
      beginnings: {
        title: "Les débuts (2007–2013)",
        text: "Réseaux sociaux, recyclage, covoiturage, patrimoine : la Nuit trouve sa formule.",
      },
      humanist: {
        title: "Une Nuit plus humaniste (2014–2025)",
        text: "« Depuis 2014, la Nuit se veut encore plus humaniste » : urgences, réfugiés, précarité étudiante, climat.",
      },
    },
    edition: (n) => (n === 1 ? "1re édition" : `${n}e édition`),
    participants: (n) => `${n} participants`,
    officialTitle: "Titre officiel",
    officialSlogan: "Slogan officiel",
    source: "Source",
    summaries: {
      2007: "La page officielle ne donne que le slogan de cette première édition.",
      2008: "La page officielle ne donne que le slogan de cette édition.",
      2009: "Recycler le matériel informatique grâce à un réseau social.",
      2010: "Organiser le covoiturage entre étudiants d’une même université.",
      2011: "Les réseaux sociaux.",
      2012: "Faire connaître le patrimoine culturel français.",
      2013: "Un commerce imaginé par et pour ses clients.",
      2014: "Mettre l’informatique au service de l’humanité.",
      2015: "Les réseaux sociaux face aux situations d’urgence.",
      2016: "Venir en aide aux personnes réfugiées.",
      2017: "En route pour la fête.",
      2018: "Assister un explorateur en conditions extrêmes.",
      2019: "Donner plus de moyens d’agir aux étudiants en situation de précarité.",
      2020: "Suivre l’activité des surfeurs et leur environnement.",
      2021: "L’informatique au service de l’histoire des sauvetages en mer.",
      2022: "Prévention santé par le jeu.",
      2023: "Changement climatique : démêler le vrai du faux.",
      2024: "Et si l’océan était un corps humain ?",
      2025: "Le sujet de cette édition n’est pas indiqué sur la page officielle.",
    },
  },
  tonight: {
    heading: "2026 · 20e édition",
    title: "Cette nuit, c’est vous",
    text: "Le sujet de la 20e édition : imaginer le musée des réussites de l’Humanité, entre 2006 et 2046. Le musée que vous visitez est né cette nuit-là.",
  },
  sources: {
    heading: "Sources",
    intro: "Chaque année de la frise renvoie vers sa page officielle. Les informations générales viennent de ces documents :",
    bulletin: "« La Nuit de l’info, le plus fun serious-game regroupant des milliers d’étudiants », bulletin 1024 de la Société informatique de France, n° 15, avril 2020",
    index: "Nuit de l’Info, « Éditions précédentes »",
    newTab: "(s’ouvre dans un nouvel onglet)",
    inFrench: "en français",
  },
  outro: {
    heading: "La visite continue",
    text: "Vingt ans de nuits blanches, de défis et d’entraide. Et la prochaine idée qui changera tout pourrait naître cette nuit.",
    insolite: "Voir la Collection insolite",
    collections: "Explorer les salles",
  },
} satisfies ExpoTexts;

export default fr;
