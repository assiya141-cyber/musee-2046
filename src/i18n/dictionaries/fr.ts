import type { Dictionary } from "../types";

const fr = {
  meta: {
    title: "Musée 2046 · Un voyage à travers le temps",
    description:
      "Le Musée 2046 : six salles, de l’intelligence artificielle à l’humanité et la société, pour comprendre les sciences et les avancées humaines qui dessinent 2046.",
  },
  skipLink: "Aller au contenu",
  header: {
    homeLabel: "Musée 2046 – accueil",
    navLabel: "Navigation principale",
    nav: {
      collections: "Collections",
      about: "À propos",
      visit: "Visiter",
      learn: "Apprendre",
      escape: "Cyber Escape",
    },
    learnItems: {
      method: "Comment lire le musée",
      credits: "Crédits des images",
    },
    allHalls: "Toutes les salles",
    languageLabel: "Langue",
    cta: "Explorer",
    menuOpen: "Menu",
    menuClose: "Fermer",
    tools: {
      memories: "Souvenirs restaurés",
      memoriesValue: "{n} sur {total}",
      accessible: "Version accessible",
      textSize: "Taille du texte",
      textSizeValue: "{n} %",
      tour: "Visite guidée",
    },
  },
  hero: {
    eyebrow: ["Inventions", "Découvertes", "Innovations"],
    title: "Musée",
    tagline: ["Les inventions et découvertes qui ont changé nos vies depuis 2006,", "et celles que nous avons aperçues en 2046."],
    primaryCta: "Entrer dans le musée",
    tourCta: "Visite guidée",
    trailer: "Voir la bande-annonce",
    scroll: "Défiler pour explorer",
    sceneLabel:
      "Globe terrestre en 3D, en fil de fer, tournant lentement sur son axe au-dessus de la cour du musée : côtes dorées sur une fine grille de méridiens et de parallèles.",
  },
  halls: {
    heading: "Les six salles",
    intro: "Six salles, une par grand thème, de l’intelligence artificielle à l’humanité et la société. Chaque pièce raconte qui l’a inventée, comment, et pourquoi elle compte.",
    highlightsLabel: "Dans cette salle",
    items: {
      ai: {
        title: "Salle Intelligence artificielle",
        description: "Comment les machines apprennent à reconnaître, à traduire et à raisonner, et ce que cela change pour nous.",
        highlights: [
          "Des premiers neurones artificiels aux grands modèles de langage",
          "Voir une IA apprendre, exemple après exemple",
          "Les questions qu’elle pose : biais, travail, création",
        ],
      },
      space: {
        title: "Salle Espace et découvertes",
        description: "Des télescopes aux sondes lointaines : ce que l’exploration spatiale nous apprend sur l’Univers et sur la Terre.",
        highlights: [
          "Les sondes qui ont quitté le Système solaire",
          "Lire la lumière des premières galaxies",
          "Vivre et travailler en orbite",
        ],
      },
      medicine: {
        title: "Salle Médecine et technologie",
        description: "Imagerie, génétique, robots chirurgicaux : les outils qui permettent de soigner plus tôt et plus précisément.",
        highlights: [
          "Voir le corps de l’intérieur, de la radiographie à l’IRM",
          "Lire et corriger l’ADN",
          "Prothèses et organes conçus sur mesure",
        ],
      },
      environment: {
        title: "Salle Environnement et énergie",
        description: "Comprendre le climat qui change, et les énergies capables d’alimenter le monde sans l’épuiser.",
        highlights: [
          "Le climat de la Terre en données",
          "Soleil, vent, eau : produire une énergie propre",
          "Stocker l’énergie et mieux la partager",
        ],
      },
      "future-inventions": {
        title: "Salle Inventions du futur",
        description: "Les prototypes et les idées qui pourraient entrer dans notre quotidien d’ici 2046.",
        highlights: [
          "Matériaux intelligents et objets qui se réparent",
          "Nouvelles mobilités : voler, rouler, partager",
          "Ce que les laboratoires préparent aujourd’hui",
        ],
      },
      humanity: {
        title: "Salle Humanité et société",
        description: "De 2006 à 2046, les progrès humains et sociaux qui ont rendu l’avenir plus juste : un savoir ouvert à tous, un patrimoine protégé, des communautés qui agissent ensemble.",
        highlights: [
          "L’éducation et l’accès au savoir, partout",
          "Préserver la culture et le patrimoine pour les générations futures",
          "Innovation sociale, coopération et inclusion de tous",
        ],
      },
    },
  },
  collections: {
    meta: {
      title: "Explorer le musée",
      description: "Six salles, d’innombrables découvertes : intelligence artificielle, espace, médecine, environnement, inventions du futur, humanité et société, vus depuis 2046.",
    },
    nav: { home: "Accueil", collections: "Collections", about: "À propos", visit: "Visiter" },
    title: "Explorer le musée",
    subtitle: "Six salles. D’innombrables découvertes.",
    intro: ["Entrez dans un voyage à travers les grandes réalisations humaines,", "des innovations décisives aux futurs visionnaires."],
    cardsLabel: "Les six salles",
    teasers: {
      ai: "Explorez l’essor de l’intelligence artificielle.",
      space: "Voyagez au-delà de notre monde.",
      medicine: "Découvrez les innovations qui changent des vies.",
      environment: "Des innovations pour un avenir durable.",
      "future-inventions": "Imaginez ce qui nous attend.",
      humanity: "Les progrès humains qui construisent un avenir meilleur.",
    },
    explore: "Explorer",
    backHome: "Retour à l’accueil",
    credits: "Sources et crédits",
    footerWords: ["Découvrir", "Apprendre", "Imaginer"],
    sceneLabel:
      "La salle de 2046, de nuit, vue depuis son sol de marbre poli : un grand mur courbe en métal champagne où s’ouvrent six hautes vitrines lumineuses, une par salle, de l’intelligence artificielle à l’humanité et la société, autour d’un pilier central qui porte le nom du musée. Au-dessus, des balcons plantés, un dôme de verre sur nervures d’acier et, au travers, une ville nocturne de hautes tours éclairées, avec avions et voitures volantes. Quelques visiteurs se tiennent devant les vitrines.",
    placeholder: "Image provisoire",
    lookHint: "Faites glisser pour regarder autour de vous",
    recenter: "Revenir au centre",
    loading: {
      label: "Chargement du musée",
      lines: [
        "Vous revenez de 2046. Vos souvenirs s'effacent déjà…",
        "Une IA obscure, un prompt saisi au hasard, et vingt ans traversés.",
        "En 2046, l'Humanité a trouvé un moyen de vivre intelligemment.",
        "Le musée rassemble ce que vous avez vu, avant que tout s'efface.",
      ],
    },
    finale: {
      message: "Vous vous souvenez de tout. À vous de construire 2046.",
      close: "Fermer le message",
    },
  },
  intro: {
    label: "Introduction",
    text: "Vous revenez de 2046. Vos souvenirs s’effacent déjà…",
    skip: "Passer",
    travel: "Voyage retour : de 2046 à aujourd’hui, 2026",
  },
  timeline: {
    label: "Année",
    today: "Aujourd'hui",
    eras: { aube: "Aube", jour: "Jour", crepuscule: "Crépuscule", aurore: "Aurore" },
    valueText: "{year}, époque {era}",
  },
  journey: {
    travelling: "Voyage vers 2046",
    skip: "Passer",
  },
  notFound: {
    title: "Cette salle n’existe pas.",
    text: "L’adresse est peut-être mal saisie, ou la salle a changé de place.",
    back: "Revenir à l’accueil",
  },
} satisfies Dictionary;

export default fr;
