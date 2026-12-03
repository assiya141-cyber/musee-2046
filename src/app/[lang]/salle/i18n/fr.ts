import type { SalleText } from "./types";

const fr = {
  meta: {
    title: "{hall}",
    description: "Un couloir en 3D : à gauche, les réussites réelles de 2006 à 2026 ; à droite, les souvenirs du futur, jusqu’en 2046.",
  },
  fields: {
    ai: "Intelligence artificielle",
    space: "Espace",
    medicine: "Médecine",
    environment: "Environnement",
    future: "Inventions",
  },
  tags: { archive: "Archive", futur: "Souvenir du futur" },
  sceneLabel:
    "Le couloir de la salle en 3D. Sur le mur de gauche, trois pièces d’archive, de 2006 à 2026 ; sur le mur de droite, trois souvenirs du futur, de 2027 à 2046. Une pièce maîtresse tourne sous une cloche de verre.",
  intro: "Faites défiler pour avancer dans le temps : le passé à gauche, l’avenir à droite.",
  piecesLabel: "Les six pièces de la salle",
  pieceAction: "{year}, {title}, {tag}. Ouvrir la fiche",
  live: "{hall}, {year}",
  back: "Retour à la rotonde",
  otherHalls: "Les autres salles",
  card: {
    why: "Pourquoi c’est important",
    listen: "Écouter",
    stop: "Arrêter la lecture",
    see2046: "Voir en 2046",
    seeToday: "Revenir à aujourd’hui",
    close: "Fermer la fiche",
    source: "Source :",
    future: "Vu en 2046",
    restored: "Souvenir restauré : {title}. {n} sur {total}.",
    image: "Illustration : {title}, {year}",
  },
  lens: {
    label: "Lentille du temps",
    hint: "Glissez la lentille sur une pièce d’archive pour voir ce qu’elle devient en 2046. Au clavier : les flèches la déplacent.",
    seen: "Dans la lentille, {title} en 2046 : {text}",
  },
} satisfies SalleText;

export default fr;
