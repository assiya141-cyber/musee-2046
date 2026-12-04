import type { SallesText } from "./types";

const fr = {
  cardsLabel: "Les six salles du musée",
  hallLabel: "Salle",
  navLabel: "Parcourir les salles",
  previous: "Salle précédente",
  next: "Salle suivante",
  backHome: "Retour à l’accueil",

  salles: {
    ai: {
      title: "Salle Intelligence artificielle",
      intro: "Comment les machines apprennent à reconnaître, à traduire et à raisonner, et ce que cela change pour nous.",
    },
    space: {
      title: "Salle Espace et découvertes",
      intro: "Des télescopes aux sondes lointaines : ce que l’exploration spatiale nous apprend sur l’Univers et sur la Terre.",
    },
    medicine: {
      title: "Salle Médecine et technologie",
      intro: "Les outils et les découvertes qui permettent de soigner plus tôt, plus précisément, et plus de monde.",
    },
    environment: {
      title: "Salle Environnement et énergie",
      intro: "Comprendre le climat qui change, et les idées capables d’alimenter le monde sans l’épuiser.",
    },
    "future-inventions": {
      title: "Salle Inventions du futur",
      intro: "Les prototypes et les idées qui préparent, dès aujourd’hui, notre quotidien de 2046.",
    },
    society: {
      title: "Salle Humanité et société",
      intro: "Apprendre, s’entraider, témoigner, partager : les idées qui ont changé notre façon de vivre ensemble.",
    },
  },
} satisfies SallesText;

export default fr;
