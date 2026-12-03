import type { ExhibitionUiTexts } from "./types";

export const fr = {
  hallLabel: (n) => `Salle ${n}`,
  lead: "Quatre expositions sur des avancées réelles, racontées avec les personnes qui les ont rendues possibles.",
  tocLabel: "Les expositions de la salle",
  backToMuseum: "Retour au musée",
  sections: {
    established: "Ce qui est établi",
    people: "Les personnes et les institutions",
    timeline: "Repères",
    date: "Date",
    event: "Événement",
    kinds: "Découverte, invention, innovation",
    meaning: "Ce que cela signifie",
    nuances: "Nuances",
    sources: (count) => `Sources (${count})`,
  },
  newTab: "(s’ouvre dans un nouvel onglet)",
  pending: {
    title: "Traduction en cours",
    text: "Les textes de cette salle sont pour l’instant disponibles en français uniquement.",
    readInFrench: "Lire la salle en français",
  },
  room: {
    sceneLabel: (hall) => `${hall}, vue en 3D. Le contenu complet se trouve dans la version texte accessible, plus bas sur cette page.`,
    backToHall: "Retour au hall",
    textVersion: "Version texte accessible",
    textLead: "Toutes les expositions de la salle, en texte, lisibles au clavier et avec un lecteur d’écran.",
    backToRoom: "Revenir à la salle en 3D",
    preparing: {
      title: "Salle en préparation",
      text: "Les expositions de cette salle sont en cours d’écriture et de vérification.",
    },
  },
  steles: {
    label: "Les quatre stèles de la salle",
    discover: "Découvrir",
    close: "Fermer",
    inFrench: "Texte en français",
  },
} satisfies ExhibitionUiTexts;
