import type { VisiteText } from "./types";

const fr = {
  meta: {
    title: "Visite guidée",
    description: "Une visite commentée du musée : la rotonde, puis les cinq salles, pièce par pièce, lues à voix haute si vous le souhaitez.",
  },
  title: "Visite guidée",
  rotunda: {
    title: "Bienvenue dans la rotonde",
    text: "Vous revenez de 2046 et vos souvenirs s’effacent déjà. Cette visite vous emmène dans les cinq salles du musée, pièce par pièce : à gauche, les réussites réelles de 2006 à 2026 ; à droite, les souvenirs du futur. Chaque souvenir que vous revoyez est restauré.",
  },
  controls: {
    label: "Commandes de la visite",
    play: "Lecture",
    pause: "Pause",
    previous: "Précédent",
    next: "Suivant",
    sound: "Lire à voix haute",
    step: "Étape {n} sur {total}",
    shortcut: "Touche G : lecture ou pause",
  },
  live: "Étape {n} sur {total} : {title}",
  end: "Fin de la visite. Vous avez tout revu : à vous de construire 2046.",
} satisfies VisiteText;

export default fr;
