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
    humanity: "Humanité et société",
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
  entrance: {
    rank: "Salle {n} sur {total}",
    story: {
      ai: "Une immense base d’images, des réseaux de neurones qui apprennent à voir, une IA qui prédit la forme des protéines : en quinze ans, les machines ont appris à apprendre. En 2046, vous avez vu la suite ; il ne vous en reste que des fragments.",
      space: "Un robot posé sur une comète, les ondes de l’espace-temps enfin entendues, la première image d’un trou noir : l’humanité a regardé plus loin que jamais. En 2046, vous avez vu la suite du voyage ; il ne vous en reste que des fragments.",
      medicine: "Des cellules qui redeviennent jeunes, des ciseaux pour réparer l’ADN, des vaccins conçus en quelques mois : vingt ans de découvertes qui sauvent des vies. En 2046, vous avez vu la suite ; il ne vous en reste que des fragments.",
      environment: "Une nouvelle matière pour capter le soleil, un accord signé par presque tous les pays, une bactérie qui mange le plastique : face à la crise du climat, des solutions. En 2046, vous avez vu où elles mènent ; il ne vous en reste que des fragments.",
      future: "Une nuit de défis entre étudiants, un ordinateur à quelques dizaines d’euros, des mains imprimées en 3D par des bénévoles : des inventions nées de collectifs passionnés. En 2046, vous avez vu ce qu’elles sont devenues ; il ne vous en reste que des fragments.",
      humanity: "Des leçons filmées pour une cousine, des manuscrits sauvés de la guerre en pirogue, des inconnus qui prêtent leurs yeux : des réussites qui sont d’abord des gestes humains. En 2046, vous avez vu ce qu’ils sont devenus ; il ne vous en reste que des fragments.",
    },
    memories: "Souvenirs du futur sauvés ici : {n} sur {total}",
    start: "Entrer dans la salle",
    howLabel: "Comment visiter",
    how: [
      "Faites défiler : vous avancez de 2006 à 2046.",
      "À gauche, les archives réelles ; à droite, les souvenirs du futur à sauver.",
      "Glissez la lentille du temps sur une archive pour la voir en 2046.",
    ],
    howNoLens: "Ouvrez une archive et choisissez « Voir en 2046 ».",
    keyboard: "Au clavier : Tab va d’une pièce à l’autre, Entrée ouvre sa fiche.",
    simple: "Version accessible",
    texts: "Lire les expositions de la salle, en texte",
  },
  exit: {
    eyebrow: "Fin de la salle",
    title: "Vous voici en 2046.",
    left: "Souvenirs encore effacés dans cette salle : {n} sur {total}. Remontez le couloir et ouvrez-les.",
    done: "Tous les souvenirs de cette salle sont sauvés. Ils ne s’effaceront plus.",
    next: "Salle suivante : {hall}",
    future: "Construire l’avenir",
  },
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
    aiImage: "Illustration générée par IA",
  },
  lens: {
    label: "Lentille du temps",
    hint: "Glissez la lentille sur une pièce d’archive pour voir ce qu’elle devient en 2046. Au clavier : les flèches la déplacent.",
    seen: "Dans la lentille, {title} en 2046 : {text}",
  },
} satisfies SalleText;

export default fr;
