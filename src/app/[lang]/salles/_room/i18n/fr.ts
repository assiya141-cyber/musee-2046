import type { CommonText } from "./types";

const fr = {
  languageLabel: "Langue de la page",
  badges: { real: "Histoire réelle", future: "Souvenir du futur" },
  scene: {
    heading: "Objet de la salle en 3D",
    hint: "Faites-le tourner avec la souris, le doigt ou les boutons.",
    rotateLeft: "Tourner vers la gauche",
    rotateRight: "Tourner vers la droite",
  },
  exhibition: {
    heading: "De 2006 à 2046",
    intro: "Choisissez une année : la vitrine raconte son histoire. Les souvenirs du futur se retournent.",
    timelineLabel: "Frise des œuvres, de 2006 à 2046",
    today: "Aujourd’hui · 2026",
    showcase: "Vitrine",
    source: "Source :",
    photo: "Photo :",
    flip: "Retourner le souvenir",
    flipBack: "Revenir",
    steps: "Comment on y est arrivé",
    who: "Qui le prévoit",
    certainty: "Certitude :",
    levels: { probable: "probable", possible: "possible", speculative: "spéculatif" },
  },
  guide: { heading: "Lumen, voyageur revenu de 2046" },
  game: {
    heading: "Réel ou futur ?",
    intro: "Cinq cartes. Pour chacune, devinez : est-ce déjà arrivé, ou est-ce un souvenir du futur ?",
    card: "Carte",
    of: "sur",
    real: "Réel",
    future: "Futur",
    right: "Bien vu !",
    wrong: "Raté !",
    next: "Carte suivante",
    finish: "Voir mon score",
    score: "Votre score :",
    verdicts: [
      "Le futur vous a joué des tours : refaites un tour de la salle !",
      "Très bien : vous savez déjà lire l’avenir… ou presque.",
      "Parfait ! Lumen se demande si vous ne revenez pas, vous aussi, de 2046.",
    ],
    replay: "Rejouer",
  },
  sources: {
    heading: "Sources",
    intro: "Toutes ces pages ont été consultées le 2 décembre 2026. Les textes de la salle les résument avec nos propres mots.",
    works: "Œuvres",
    photos: "Photos (Wikimedia Commons, redimensionnées)",
    illustrations: "Objets 3D et illustrations des souvenirs du futur : créations originales du Musée 2046.",
  },
} satisfies CommonText;

export default fr;
