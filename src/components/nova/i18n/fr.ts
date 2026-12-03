import type { NovaTexts } from "./types";

export const fr = {
  label: "NOVA, votre guide du musée",
  role: "Guide du Musée 2046",
  greet: "Saluer NOVA et réécouter son message",
  open: "Ouvrir NOVA, votre guide",
  minimise: "Réduire NOVA",

  welcome: {
    title: "Bonjour, je suis NOVA",
    lines: ["Je vous accompagne à travers les découvertes et les inventions de 2006 à 2046."],
    question: "Par où voulez-vous commencer ?",
  },
  again: {
    title: "Me revoici !",
    question: "Où allons-nous maintenant ?",
  },

  actions: {
    explore: "Explorer le musée",
    tour: "Visite guidée",
    choose: "Choisir une salle",
    back: "Retour",
    enter: "Entrer dans la salle",
    otherHall: "Une autre salle",
    discover: "Ce que vous allez découvrir",
    readText: "Lire la version texte",
    previous: "Salle précédente",
    next: "Salle suivante",
    finish: "Terminer la visite",
    quitTour: "Quitter la visite",
    toRotunda: "Retour au hall",
  },

  explore: {
    title: "Explorer le musée",
    lines: [
      "Les six salles du musée vous entourent : chaque vitrine lumineuse en est l’entrée.",
      "Faites glisser pour regarder autour de vous, ou utilisez les flèches du clavier.",
      "Touchez une vitrine pour entrer dans sa salle. Chaque salle a aussi une version texte, à lire ou à écouter.",
    ],
  },
  choose: {
    title: "Choisir une salle",
    text: "Quelle salle voulez-vous découvrir ?",
    listLabel: "Les six salles",
    here: "Vous êtes ici",
  },

  hallNumber: (n) => `Salle ${String(n).padStart(2, "0")}`,
  present: {
    lead: "Excellent choix !",
  },
  inside: {
    eyebrow: "Vous êtes ici",
    lead: "Bienvenue ! Voici ce que cette salle vous raconte.",
  },
  discover: {
    title: "Ce que vous allez découvrir",
    exhibits: (n) =>
      n === 1
        ? "Cette salle présente une exposition. Choisissez-la pour la lire :"
        : `Cette salle présente ${n} expositions. Choisissez celle que vous voulez lire :`,
    listLabel: "Les expositions de cette salle",
    translating:
      "Les textes de cette salle sont encore en cours de traduction. Vous pouvez déjà les lire en français dans la version texte.",
    preparing: "Les expositions détaillées de cette salle sont en préparation. En attendant, voici ses grands thèmes :",
  },

  tour: {
    eyebrow: "Visite guidée",
    step: (i, n) => `Étape ${i} sur ${n}`,
    end: {
      title: "Vous avez parcouru les six salles !",
      lines: [
        "Merci de m’avoir suivie.",
        "Revenez dans la salle de votre choix quand vous le souhaitez : je serai là pour vous guider.",
      ],
    },
  },

  voice: {
    lang: "fr-FR",
    listen: "Écouter",
    stop: "Arrêter la lecture",
    unavailable: "La voix de NOVA n’est pas disponible dans cette langue sur cet appareil.",
  },
} satisfies NovaTexts;
