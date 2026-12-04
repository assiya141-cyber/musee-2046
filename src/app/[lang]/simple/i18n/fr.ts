import type { SimpleText } from "./types";

const fr = {
  meta: {
    title: "Version accessible",
    description: "Tout le musée en texte simple : les six salles, les trente-six pièces, leurs années et leurs sources.",
  },
  title: "Le musée en version accessible",
  intro: [
    "En saisissant n’importe quoi dans le prompt d’une obscure IA, vous avez été projeté vingt ans dans le futur, en 2046. Vous y avez vu ce que l’Humanité a réussi, malgré des évènements parfois terribles. Puis vous êtes revenu en 2026, et vos souvenirs du futur commencent déjà à s’effacer.",
    "Ce musée rassemble trente-six réussites, en six salles. Dans chaque salle, trois pièces d’archive racontent des réussites réelles, de 2006 à 2026, avec leur source. Trois souvenirs du futur, de 2027 à 2046, sont imaginés : ils sont toujours marqués comme tels.",
    "Cette page présente tout le contenu du musée, sans 3D. Elle se lit au clavier et avec un lecteur d’écran.",
  ],
  contents: "Les six salles",
  enter3d: "Visiter la {hall} en 3D",
  archive: "Archives (2006–2026) : des réussites réelles",
  futur: "Souvenirs du futur (2027–2046) : des réussites imaginées",
  in2046: "Ce qu’elle devient en 2046 (imaginé) :",
  closing: {
    title: "À vous de construire 2046",
    text: "Ces réussites sont nées de chercheuses obstinées, d’étudiants, de collectifs et parfois du hasard. Le futur que vous avez aperçu n’existe pas encore : il commence avec ce que vous ferez cette nuit.",
    tour: "Commencer la visite guidée",
    home: "Retour à l’accueil",
  },
} satisfies SimpleText;

export default fr;
