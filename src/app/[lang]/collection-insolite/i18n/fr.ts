import type { InsoliteTexts } from "./types";

const fr = {
  meta: {
    title: "Collection insolite",
    description:
      "Une chenille qui troue le plastique, des joueurs qui battent les chercheurs, un hélicoptère sur Mars : sept réussites étonnantes et bien réelles, de 2007 à 2021.",
  },
  navLabel: "Collection insolite",
  eyebrow: "Collection insolite · 2006–2026",
  title: "Le cabinet des curiosités",
  intro:
    "Une institutrice, des joueurs en ligne, une apicultrice, un fils inquiet pour sa mère… Les grandes réussites ne naissent pas toujours dans les grands laboratoires. Voici sept histoires vraies, choisies parce qu’elles nous ont surpris.",
  memory:
    "Nos souvenirs de 2046 commencent à s’effacer. Ceux-là, nous les gardons : ils se sont réellement passés, et ils montrent que tout le monde peut changer le cours des choses.",
  legend: {
    heading: "Comment lire un cartel",
    intro: "Chaque objet porte deux étiquettes : ce qu’il est, et comment il est né.",
    kindLabel: "Type",
    originLabel: "Origine",
    kinds: {
      invention: "Invention",
      discovery: "Découverte",
      innovation: "Innovation",
    },
    origins: {
      chance: { name: "Hasard heureux", hint: "Personne ne cherchait cela, et pourtant." },
      madScientist: { name: "Savant un peu fou", hint: "Une idée qui semblait impossible, ou trop simple." },
      collective: { name: "Collectif passionné", hint: "Des milliers de personnes qui avancent ensemble." },
      team: { name: "Équipe engagée", hint: "Des années de travail pour un pari audacieux." },
      lepine: { name: "Concours Lépine", hint: "Le célèbre concours français des inventeurs." },
    },
  },
  gallery: {
    heading: "La vitrine",
    yearLabel: "Année",
    placeLabel: "Lieu",
    surpriseLabel: "Pourquoi c’est surprenant",
    noteLabel: "À nuancer :",
    sourceLink: "Voir les sources",
  },
  items: {
    voorwerp: {
      title: "L’objet de Hanny",
      place: "Pays-Bas, depuis un ordinateur",
      story:
        "En 2007, Hanny van Arkel, institutrice néerlandaise, s’inscrit comme bénévole sur Galaxy Zoo, un site où le public aide les astronomes à classer des photos de galaxies. Sur l’une d’elles, elle remarque une étrange tache verte que personne ne sait expliquer. Les astronomes comprennent plus tard qu’il s’agit d’un nuage de gaz éclairé par l’ancien quasar d’une galaxie voisine, IC 2497. L’objet porte aujourd’hui son prénom : le « Voorwerp de Hanny ».",
      surprise: "Une enseignante, sans télescope, a fait découvrir aux astronomes un nouveau type d’objet céleste.",
      sources: ["Wikipédia, « Hanny’s Voorwerp »", "NASA, « Hubble Zooms in on a Space Oddity »"],
    },
    foldit: {
      title: "Les joueurs de Foldit",
      place: "Université de Washington, Seattle, et le monde entier",
      story:
        "Foldit est un jeu en ligne créé à l’université de Washington : les joueurs plient des protéines en 3D, comme un casse-tête. En 2011, les chercheurs leur confient une énigme : la forme d’une enzyme d’un virus de singe proche du virus du sida, sur laquelle ils échouaient depuis plus de dix ans. En trois semaines environ, les joueurs proposent un modèle assez juste pour résoudre la structure. L’article scientifique cite les équipes de joueurs parmi ses auteurs.",
      surprise: "Des joueurs, pour la plupart sans formation en biologie, ont résolu un problème qui bloquait les spécialistes.",
      sources: ["Université de Washington, « Gamers succeed where scientists fail »"],
    },
    steak: {
      title: "Le premier steak de laboratoire",
      place: "Maastricht (Pays-Bas) et Londres",
      story:
        "Le 5 août 2013, à Londres, le chercheur Mark Post, de l’université de Maastricht, fait goûter en public un steak haché pas comme les autres. Sa viande est faite d’environ 20 000 fines bandes de muscle cultivées en laboratoire à partir de cellules de vache, sans abattre d’animal. Sa fabrication a coûté environ 250 000 euros, payés par Sergey Brin, l’un des fondateurs de Google. Les goûteurs l’ont trouvé un peu fade, mais l’idée a lancé un nouveau domaine de recherche.",
      surprise: "C’est sans doute le steak le plus cher de l’histoire, et il ouvre une piste pour se nourrir autrement.",
      sources: ["The Irish Times, « €250,000 hamburger passes the taste test »", "NPR, « Long-Awaited Lab-Grown Burger Is Unveiled In London »"],
    },
    lepine: {
      title: "Une application pour les protocoles des diabétiques",
      place: "Landes, primée à Paris",
      story:
        "Benoît Mirambeau a une mère diabétique. Il constate que les consignes de traitement sont parfois mal comprises, ce qui peut conduire à prendre trop ou pas assez d’insuline. Il crée alors une application qui aide les malades à suivre leur traitement plus précisément. En 2016, parmi 556 inventions présentées, elle remporte le grand prix du concours Lépine.",
      surprise: "Une invention née dans une famille, pour une personne aimée, a gagné le plus célèbre concours d’inventeurs de France.",
      note: "En 2016, l’application n’était pas encore reconnue comme dispositif médical.",
      sources: ["France Bleu, « Un Landais remporte le concours Lépine avec son application pour les diabétiques »", "Futura, « Concours Lépine 2016 : l’e-santé récompensée »"],
    },
    chenille: {
      title: "La chenille qui troue le plastique",
      place: "Espagne et Royaume-Uni",
      story:
        "Federica Bertocchini, chercheuse et apicultrice amateur, retire de ses ruches des fausses teignes de la cire, des chenilles qui abîment les rayons. Elle les met dans un sac en plastique… et découvre peu après que le sac est plein de trous. Avec Paolo Bombelli et Christopher Howe, de l’université de Cambridge, elle mesure que 100 chenilles font perdre 92 milligrammes à un sac en 12 heures. Leurs analyses montrent que le plastique est vraiment transformé, et pas seulement mâché.",
      surprise: "Une corvée d’apicultrice a ouvert une piste contre la pollution plastique.",
      note: "Selon la chercheuse elle-même, il reste un long chemin avant d’en faire une vraie solution de recyclage.",
      sources: ["Université de Cambridge, « Caterpillar found to eat shopping bags »"],
    },
    paperfuge: {
      title: "La centrifugeuse en papier",
      place: "Université Stanford, Californie",
      story:
        "Une centrifugeuse fait tourner le sang très vite pour en séparer les éléments ; c’est indispensable pour dépister des maladies, mais il faut de l’électricité et un appareil coûteux. Manu Prakash et Saad Bhamla s’inspirent d’un très vieux jouet : un bouton qui tourne au bout d’une ficelle. Leur « Paperfuge », en papier, ficelle et plastique, coûte environ 20 centimes et peut atteindre 125 000 tours par minute. Elle sépare le plasma du sang en moins d’une minute et demie, et aide à repérer le paludisme en 15 minutes.",
      surprise: "Un jouet d’enfant remplace une machine de laboratoire, sans électricité.",
      sources: ["Université Stanford, « Inspired by a whirligig toy, Stanford bioengineers develop a 20-cent, hand-powered blood centrifuge »"],
    },
    ingenuity: {
      title: "Ingenuity, l’hélicoptère martien",
      place: "Laboratoire JPL de la NASA, puis Mars",
      story:
        "Le 19 avril 2021, le petit hélicoptère Ingenuity s’élève de trois mètres au-dessus du sol de Mars et y reste 30 secondes : c’est le premier vol motorisé et contrôlé sur une autre planète. Il emporte un minuscule morceau de tissu de l’aile du Flyer 1, le premier avion des frères Wright. L’équipe prévoyait au plus cinq vols d’essai en 30 jours. Ingenuity en a réussi 72, jusqu’à janvier 2024.",
      surprise: "Un morceau du tout premier avion de l’histoire a volé sur une autre planète, plus d’un siècle plus tard.",
      sources: ["NASA, « Ingenuity Mars Helicopter »", "NASA JPL, « Swatch of Wright Brothers Flyer 1 Attached to Mars Helicopter »"],
    },
  },
  cabinet: {
    heading: "Entrez dans le cabinet",
    intro:
      "Sept vitrines, sept objets façonnés comme des souvenirs : chacun évoque une histoire vraie. Approchez-vous de celui qui vous intrigue.",
    hint: "Faites glisser la souris ou le doigt pour tourner autour des vitrines. Choisissez un objet, dans la scène ou avec les boutons, pour vous en approcher.",
    sceneLabel:
      "Une pièce sombre où sept vitrines en verre sont posées en cercle sur des socles dorés, chacune éclairée par un projecteur. Chaque vitrine abrite un objet qui évoque un cartel de la collection.",
    listLabel: "Les sept vitrines",
    choose: "Choisissez une vitrine pour lire son cartel.",
    overview: "Vue d’ensemble",
    readCartel: "Lire le cartel complet",
    announce: "Vitrine ouverte : {title}, {year}.",
    overviewAnnounce: "Retour à la vue d’ensemble du cabinet.",
    objects: {
      voorwerp: "Un nuage de points vert-bleu en spirale, à côté d’une petite galaxie dorée.",
      foldit: "Une chaîne de protéine dorée, repliée sur elle-même comme un casse-tête.",
      steak: "Une boîte de laboratoire en verre qui contient une galette faite de fines bandes empilées.",
      lepine: "Un téléphone dont l’écran montre une goutte dorée, et une médaille posée devant.",
      chenille: "Une petite chenille posée sur un film de plastique percé de trous.",
      paperfuge: "Un disque de papier qui tourne très vite entre deux ficelles tenues par deux poignées.",
      ingenuity: "Un petit hélicoptère à deux hélices superposées, qui porte un minuscule morceau de tissu.",
    },
  },
  sources: {
    heading: "Sources",
    intro: "Toutes les informations de cette salle sont réelles. Vous pouvez les vérifier ici.",
    newTab: "(s’ouvre dans un nouvel onglet)",
    languages: { fr: "en français", en: "en anglais" },
  },
  outro: {
    heading: "La visite continue",
    text: "Ces histoires prouvent qu’une bonne idée peut venir de n’importe qui. Et si la prochaine venait de vous ?",
    exposition: "Continuer : l’exposition éphémère",
    collections: "Explorer les salles",
    home: "Retour à l’accueil",
  },
} satisfies InsoliteTexts;

export default fr;
