import type { MedicineText } from "./types";

const fr = {
  intro: "Les outils et les découvertes qui permettent de soigner plus tôt, plus précisément, et plus de monde.",
  sceneLabel:
    "Une double hélice d’ADN lumineuse en trois dimensions : quatorze barreaux de lumière pâle, terminés par des perles dorées, montent en spirale. Elle tourne lentement sur elle-même, comme la molécule que la médecine apprend à lire et à réparer.",
  guide: {
    intro: "Bonjour ! Je reviens tout juste de 2046 — rassurez-vous, le voyage dans le temps n’est pas contagieux. Posez-moi vos questions, tant que mes souvenirs tiennent encore.",
    questions: [
      {
        q: "Comment se soignait-on en 2046 ?",
        a: "Pas de baguette magique, désolé ! Mais on soignait plus tôt et plus près de chez soi, avec des outils devenus simples et bon marché, un peu comme le microscope en papier. Le reste est flou… mes souvenirs s’effacent déjà.",
      },
      {
        q: "Comment un vaccin a-t-il pu être prêt en moins d’un an ?",
        a: "Parce que le plus dur avait été fait quinze ans plus tôt ! Katalin Karikó et Drew Weissman avaient publié leur découverte en 2005. En 2020, les deux premiers vaccins à ARN messager sont autorisés dès décembre, et plus de 13 milliards de doses de vaccins contre le Covid-19 ont été données dans le monde.",
      },
      {
        q: "Une grande découverte peut-elle arriver par hasard ?",
        a: "Tout le temps ! Emmanuelle Charpentier étudiait une bactérie dangereuse quand elle est tombée sur une molécule inconnue. En suivant cette piste avec Jennifer Doudna, elle a trouvé les « ciseaux » de l’ADN. Le jury du Nobel le dit lui-même : la découverte était inattendue.",
      },
      {
        q: "Les antibiotiques marchent-ils encore en 2046 ?",
        a: "Je ne vais pas vous mentir : les bactéries résistantes nous ont donné du fil à retordre. Depuis 1990, elles tuent directement plus d’un million de personnes chaque année. Mais selon une étude publiée dans The Lancet, mieux soigner les infections et donner accès aux antibiotiques partout pourrait sauver 92 millions de vies d’ici 2050.",
      },
      {
        q: "Par où commencer la visite ?",
        a: "Par les vaccins à ARN messager, déjà dans la vitrine : une histoire de patience que j’adore. Ensuite, cliquez sur les années de la frise. Et gardez des forces pour le jeu de la fin : la première fois, j’ai confondu un souvenir et une prévision.",
      },
    ],
  },
  game: [
    {
      statement: "Deux chercheuses apprennent à couper l’ADN exactement à l’endroit choisi.",
      answer: "real",
      explain: "C’est CRISPR-Cas9, mis au point en 2012 par Emmanuelle Charpentier et Jennifer Doudna.",
    },
    {
      statement: "Le paludisme a complètement disparu de la planète.",
      answer: "future",
      explain: "Pas encore ! En 2019, une commission de The Lancet l’a jugé possible vers 2050 ; les experts de l’OMS sont plus prudents.",
    },
    {
      statement: "Un microscope en papier plié coûte moins d’un dollar en pièces.",
      answer: "real",
      explain: "C’est le Foldscope, présenté en 2014 par Manu Prakash et son équipe, à l’université Stanford.",
    },
    {
      statement: "De meilleurs soins des infections évitent 92 millions de morts dues aux bactéries résistantes.",
      answer: "future",
      explain: "C’est un scénario de l’étude GRAM, publiée dans The Lancet en 2024, pour la période 2025–2050.",
    },
    {
      statement: "Plus de 900 000 enfants africains reçoivent un vaccin contre le paludisme lors d’un programme pilote.",
      answer: "real",
      explain: "C’est le vaccin RTS,S, au Ghana, au Kenya et au Malawi, avant la recommandation de l’OMS en 2021.",
    },
  ],
  works: {
    crispr: {
      title: "CRISPR-Cas9, les ciseaux de l’ADN",
      line: "Deux chercheuses transforment le système de défense d’une bactérie en outil pour réécrire l’ADN.",
      detail:
        "En étudiant une bactérie dangereuse, la Française Emmanuelle Charpentier découvre par surprise une molécule inconnue ; en 2012, avec l’Américaine Jennifer Doudna, elle montre qu’on peut couper l’ADN à l’endroit choisi. Récompensée par le prix Nobel de chimie 2020, cette découverte ouvre la voie à de nouveaux traitements des maladies héréditaires et des cancers.",
      photoAlt: "Portraits d’Emmanuelle Charpentier (à gauche) et de Jennifer Doudna (à droite), réunis en 2020, l’année de leur prix Nobel.",
    },
    foldscope: {
      title: "Le Foldscope, un microscope en papier",
      line: "Un microscope qui se plie comme un origami, et dont les pièces coûtent moins d’un dollar.",
      detail:
        "À l’université Stanford, Manu Prakash et son équipe le conçoivent avec une feuille de papier et une minuscule lentille : il grossit jusqu’à plus de 2 000 fois. Leur rêve, publié en 2014 : « un microscope pour chaque enfant », pour explorer la nature ou repérer des parasites partout dans le monde.",
      photoAlt: "Trois enfants d’un village de Purulia, en Inde, assises contre un mur ocre ; celle du milieu regarde à travers un Foldscope bleu. Novembre 2022.",
    },
    "arn-messager": {
      title: "Les vaccins à ARN messager",
      line: "Une idée longtemps boudée permet de créer, en un temps record, des vaccins contre le Covid-19.",
      detail:
        "La biochimiste hongroise Katalin Karikó peine des années à convaincre les financeurs ; avec l’immunologiste Drew Weissman, elle découvre en 2005 comment rendre l’ARN messager bien toléré par le corps. En décembre 2020, deux vaccins issus de ces travaux sont autorisés, et tous deux reçoivent le prix Nobel de médecine 2023.",
      photoAlt: "Katalin Karikó (au centre, écharpe rouge) et Drew Weissman (à gauche, de profil), à une réception pour les lauréats du prix Nobel à l’ambassade des États-Unis à Stockholm, en décembre 2023.",
    },
    "vaccin-paludisme": {
      title: "Un vaccin contre le paludisme",
      line: "Après 30 ans de recherche, l’OMS recommande le premier vaccin contre le paludisme pour les enfants.",
      detail:
        "Mis au point par le laboratoire GSK avec l’ONG PATH, le vaccin RTS,S a d’abord été donné à plus de 900 000 enfants au Ghana, au Kenya et au Malawi, grâce aux ministères de la santé de ces pays. C’est un grand espoir pour l’Afrique, où plus de 260 000 enfants de moins de cinq ans meurent du paludisme chaque année.",
      photoAlt: "Une affiche verte en anglais, « Amenez votre enfant au vaccin contre le paludisme », pendant le programme pilote du vaccin RTS,S, en 2019 ; des personnes attendent à droite.",
    },
    antibiotiques: {
      title: "Les bactéries résistantes tenues en respect",
      line: "Vu de 2046 : les bactéries résistantes sont toujours là, mais de meilleurs soins pour tous ont sauvé des millions de vies.",
      steps: [
        "2024 : une grande étude compte plus d’un million de morts par an, depuis 1990, à cause de bactéries résistantes aux antibiotiques.",
        "Si l’on soigne mieux les infections graves et si chacun a accès aux antibiotiques, 92 millions de morts pourraient être évitées entre 2025 et 2050.",
      ],
      who: "Le projet de recherche GRAM, dirigé par l’institut IHME (université de Washington), dans The Lancet. Sans ces efforts, il prévoit au contraire près de 2 millions de morts par an en 2050.",
    },
    "fin-paludisme": {
      title: "La fin du paludisme",
      line: "Vu de 2046 : le paludisme ne survit plus que dans quelques régions, et sa disparition totale est en vue.",
      steps: [
        "2019 : 41 experts réunis par The Lancet jugent l’éradication possible, avec 2 milliards de dollars de plus chaque année.",
        "Si l’argent suit et si l’on vient à bout des parasites et des moustiques devenus résistants, le paludisme pourrait disparaître vers 2050.",
      ],
      who: "La Commission de The Lancet sur l’éradication du paludisme, avec l’université de Californie à San Francisco. Prévision discutée : la même année, les experts de l’OMS jugeaient l’éradication très improbable avec les outils actuels.",
    },
  },
} satisfies MedicineText;

export default fr;
