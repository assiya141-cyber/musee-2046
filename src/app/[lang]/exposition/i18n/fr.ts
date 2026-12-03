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
  eyebrow: "2007–2026 · Vingtième édition",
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
    edition: { word: "édition", suffix: (n) => (n === 1 ? "re" : "e"), superscript: true, wordFirst: false },
    participants: (n) => `${n} participants`,
    officialTitle: "Titre officiel",
    officialSlogan: "Slogan officiel",
    source: "Source",
    pandemic: "Édition à distance, pendant la pandémie de Covid-19.",
    summaries: {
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
    heading: "Vingtième édition",
    title: "2026 : ce musée est né cette nuit",
    text: "Le sujet de la vingtième édition : imaginer le musée des réussites de l’Humanité, entre 2006 et 2046.",
  },
  sources: {
    heading: "Sources",
    intro: "Chaque année de la frise renvoie vers sa page officielle. Les informations générales viennent de ces documents :",
    bulletin: "« La Nuit de l’info, le plus fun serious-game regroupant des milliers d’étudiants », bulletin 1024 de la Société informatique de France, n° 15, avril 2020",
    index: "Nuit de l’Info, « Éditions précédentes »",
    pandemic:
      "« La Nuit de l’info pendant une pandémie… », le bureau de la Nuit de l’info, bulletin 1024 de la Société informatique de France, n° 17, avril 2021",
    newTab: "(s’ouvre dans un nouvel onglet)",
    inFrench: "en français",
  },
  tunnel: {
    scroll: "Défiler pour entrer dans le tunnel",
    skip: "Passer le tunnel et aller à la frise",
    sceneLabel:
      "Le tunnel du temps : un couloir sombre bordé de 19 colonnes de lumière, une par édition de 2007 à 2025. Leur hauteur montre le nombre de participants : de 202 en 2007 à 6 177 en 2025, avec un creux en 2020 (1 308). Au bout du couloir, un portail lumineux : 2026, la vingtième édition.",
    legend: "Hauteur des colonnes : nombre de participants",
    listLabel: "Les éditions, année par année",
    seeInTimeline: "Voir dans la frise",
    announce: "{year}, {edition} : {participants}.",
    portalEyebrow: "2026 · Vingtième édition",
  },
  outro: {
    heading: "La visite continue",
    text: "Vingt ans de nuits blanches, de défis et d’entraide. Et la prochaine idée qui changera tout pourrait naître cette nuit.",
    avenir: "Finir la visite : construire l’avenir",
    insolite: "Voir la Collection insolite",
    collections: "Explorer les salles",
  },
} satisfies ExpoTexts;

export default fr;
