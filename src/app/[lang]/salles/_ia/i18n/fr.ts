import type { IaText } from "./types";

const fr = {
  intro: "Comment les machines apprennent à reconnaître, à traduire et à raisonner, et ce que cela change pour nous.",
  sceneLabel:
    "Un réseau de neurones lumineux en trois dimensions : des points dorés rangés en couches, reliés par des fils de lumière. Chaque couche transmet un signal à la suivante, comme dans une IA qui apprend.",
  guide: {
    intro: "Bonjour ! Je reviens tout juste de 2046 — pardon pour le décalage horaire de vingt ans. Posez-moi une question, tant que mes souvenirs tiennent encore.",
    questions: [
      {
        q: "C’est quoi, l’IA ?",
        a: "Pour moi, c’est un apprenti très doué : on lui montre des millions d’exemples, et il finit par reconnaître des images, traduire ou répondre. Là d’où je viens, on la range dans la boîte à outils, entre le marteau et le stylo… mais quel outil !",
      },
      {
        q: "Comment une IA apprend-elle ?",
        a: "À force d’erreurs, comme nous ! Chaque fois qu’elle se trompe, elle ajuste un peu ses réglages. AlexNet en avait déjà 60 millions en 2012. Combien en 2046 ? Je l’ai su… et je l’ai oublié en rentrant.",
      },
      {
        q: "L’IA va-t-elle prendre mon futur métier ?",
        a: "Je vais vous rassurer un peu : selon l’Organisation internationale du travail, un emploi sur quatre est exposé à l’IA générative, mais le plus probable est qu’il se transforme. Ceux que j’ai croisés en 2046 avaient surtout appris à travailler avec elle.",
      },
      {
        q: "Et 2046, c’était comment ?",
        a: "Pas parfait, je ne vais pas vous mentir : il y a eu des crises, et de sacrés débats sur l’IA. Mais j’ai vu des gens s’en servir pour soigner, apprendre, réparer… Le reste devient flou. Mes souvenirs s’effacent déjà.",
      },
      {
        q: "Par où commencer la visite ?",
        a: "Par AlphaGo, mon match préféré : il est déjà dans la vitrine. Ensuite, cliquez sur les années de la frise. Et gardez un peu d’énergie pour le jeu de la fin : même moi, je m’y suis trompé.",
      },
    ],
  },
  game: [
    {
      statement: "Une IA bat l’un des meilleurs joueurs de go du monde, quatre parties à une.",
      answer: "real",
      explain: "C’est AlphaGo contre Lee Sedol, à Séoul, en mars 2016.",
    },
    {
      statement: "Des IA mènent seules des projets de plusieurs semaines, sous le regard des humains.",
      answer: "future",
      explain: "C’est une prévision : les chercheurs de METR l’envisagent si la tendance mesurée en 2025 continue.",
    },
    {
      statement: "Une IA prédit la forme de plus de 200 millions de protéines.",
      answer: "real",
      explain: "C’est AlphaFold : ces structures sont en accès libre, et le travail a reçu le prix Nobel de chimie 2024.",
    },
    {
      statement: "Un assistant conversationnel atteint 100 millions d’utilisateurs en deux mois.",
      answer: "real",
      explain: "C’est ChatGPT, entre fin novembre 2022 et janvier 2023, selon Similarweb.",
    },
    {
      statement: "La plupart des métiers exposés à l’IA se sont transformés, sans disparaître.",
      answer: "future",
      explain: "Pas encore ! En 2025, l’OIT mesure qu’un emploi sur quatre est exposé ; la transformation, elle, est une prévision.",
    },
  ],
  chatgptBars: {
    title: "Mois pour atteindre 100 millions d’utilisateurs",
    chatgpt: "ChatGPT · 2 mois",
    tiktok: "TikTok · 9 mois",
    instagram: "Instagram · 30 mois",
  },
  works: {
    alexnet: {
      title: "AlexNet apprend à voir",
      line: "Trois chercheurs de Toronto entraînent un très grand réseau de neurones à reconnaître des images.",
      detail:
        "Leur réseau compte 60 millions de paramètres et 500 000 neurones, rangés en couches successives. Ce travail a relancé l’« apprentissage profond », la méthode derrière une grande partie de l’IA d’aujourd’hui.",
      photoAlt: "Geoffrey Hinton, l’un des trois auteurs d’AlexNet, lors de la semaine des prix Nobel à Stockholm en 2024.",
    },
    alphago: {
      title: "AlphaGo contre Lee Sedol",
      line: "Une IA bat l’un des meilleurs joueurs de go du monde, quatre parties à une.",
      detail:
        "Le match se joue à Séoul en mars 2016, suivi par plus de 200 millions de personnes. Le 37e coup d’AlphaGo, très inattendu, est resté célèbre, et Lee Sedol a gagné la quatrième partie.",
      photoAlt: "Lee Sedol, joueur de go sud-coréen, souriant, en 2016.",
    },
    alphafold: {
      title: "AlphaFold et les protéines",
      line: "Une IA prédit la forme des protéines, l’un des grands casse-têtes de la biologie.",
      detail:
        "En 2020, AlphaFold 2 remporte le concours international CASP14 avec une très large avance. Plus de 200 millions de structures sont en accès libre, et ce travail a reçu le prix Nobel de chimie 2024.",
      photoAlt: "Demis Hassabis et John Jumper à la conférence de presse des prix Nobel, à Stockholm, en décembre 2024.",
    },
    chatgpt: {
      title: "ChatGPT pour tout le monde",
      line: "Fin 2022, un assistant conversationnel connaît la croissance la plus rapide jamais vue sur le web.",
      detail:
        "Lancé fin novembre 2022, il compte 100 millions d’utilisateurs par mois dès janvier 2023, selon Similarweb. Il avait fallu neuf mois à TikTok et deux ans et demi à Instagram.",
      photoAlt: "Sam Altman (au centre) et Ilya Sutskever (à droite), d’OpenAI, sur scène à l’université de Tel-Aviv en juin 2023.",
    },
    agents: {
      title: "Des agents autonomes",
      line: "Vu de 2046 : des IA mènent seules des tâches de plusieurs jours, sous le regard des humains.",
      steps: [
        "2025 : des chercheurs mesurent que la durée des tâches réussies par les IA double environ tous les 7 mois depuis 2019.",
        "Si la tendance continue, ces tâches passent de quelques heures à des jours, puis à des semaines.",
      ],
      who: "Les chercheurs de METR, un organisme indépendant qui évalue les IA. Ils rappellent que ce « si » reste incertain.",
    },
    travail: {
      title: "Le travail transformé",
      line: "Vu de 2046 : l’IA a changé la plupart des métiers, sans faire disparaître le travail.",
      steps: [
        "2025 : un emploi sur quatre dans le monde est exposé à l’IA générative, et un sur trois dans les pays riches.",
        "Ensuite, la plupart de ces métiers se transforment plutôt qu’ils ne disparaissent ; les femmes sont plus exposées.",
      ],
      who: "L’Organisation internationale du travail (ONU), avec l’institut de recherche polonais NASK.",
    },
  },
} satisfies IaText;

export default fr;
