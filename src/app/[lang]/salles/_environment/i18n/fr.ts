import type { EnvironmentText } from "./types";

const fr = {
  intro: "Comprendre le climat qui change, et les idées capables d’alimenter le monde sans l’épuiser.",
  sceneLabel:
    "Une Terre en fils dorés, en trois dimensions, autour de laquelle tournent six petites lumières dorées et glacées. Elles rappellent les satellites qui veillent sur le climat et sur la couche d’ozone.",
  guide: {
    intro: "Bonjour ! Je reviens de 2046, avec encore un peu de soleil dans les poches. Posez-moi vos questions sur la planète, tant que mes souvenirs tiennent.",
    questions: [
      {
        q: "Le climat, en 2046, c’était comment ?",
        a: "Je ne vais pas vous mentir : il faisait plus chaud, et j’ai entendu parler d’étés terribles. Mais j’ai vu des villes et des pays qui s’étaient organisés pour y faire face. Le réchauffement n’avait pas disparu : on avait appris à le freiner et à vivre avec.",
      },
      {
        q: "L’Accord de Paris, ça a suffi ?",
        a: "Pas tout seul : l’ONU reconnaissait elle-même que les premières promesses des pays ne suffisaient pas pour rester bien en dessous de 2 °C. Mais c’était la première fois que presque tout le monde signait la même feuille de route. Sans ce point de départ, mon 2046 aurait été bien plus rude.",
      },
      {
        q: "D’où venait votre électricité ?",
        a: "Du soleil, surtout ! En 2024, l’Agence internationale de l’énergie prévoyait que le solaire deviendrait la première source d’électricité du monde vers 2033. Il y avait des panneaux partout… ou alors je confonds avec mes lunettes de soleil.",
      },
      {
        q: "Une bonne nouvelle, vite ?",
        a: "La couche d’ozone ! Près de 99 % des produits interdits qui l’abîmaient ont été abandonnés. Selon les experts de l’ONU, elle retrouve son état de 1980 vers 2040 presque partout : la preuve que, quand le monde se met d’accord, ça marche.",
      },
      {
        q: "Par où commencer la visite ?",
        a: "Par l’Accord de Paris : il est déjà dans la vitrine. Ensuite, suivez la frise : un cristal, une bactérie, un avion solaire… Et gardez un peu d’énergie, renouvelable de préférence, pour le jeu de la fin : mes souvenirs se brouillent, les vôtres seront peut-être plus fiables.",
      },
    ],
  },
  game: [
    {
      statement: "Un avion fait le tour du monde grâce à la seule énergie du soleil.",
      answer: "real",
      explain: "C’est Solar Impulse 2, piloté à tour de rôle par Bertrand Piccard et André Borschberg, entre mars 2015 et juillet 2016.",
    },
    {
      statement: "Le solaire est devenu la première source d’électricité du monde.",
      answer: "future",
      explain: "Pas encore ! C’est une prévision de l’Agence internationale de l’énergie, pour 2033 environ.",
    },
    {
      statement: "Une bactérie qui se nourrit de plastique est découverte dans un site de recyclage.",
      answer: "real",
      explain: "C’est Ideonella sakaiensis, trouvée au Japon par une équipe de chercheurs et décrite dans la revue Science en 2016.",
    },
    {
      statement: "La couche d’ozone a retrouvé, presque partout sur Terre, son état de 1980.",
      answer: "future",
      explain: "C’est une prévision : les experts de l’ONU l’attendent vers 2040, si les règles actuelles sont respectées.",
    },
    {
      statement: "Presque tous les pays du monde s’engagent à garder le réchauffement bien en dessous de 2 °C.",
      answer: "real",
      explain: "C’est l’Accord de Paris, adopté le 12 décembre 2015 à la COP21.",
    },
  ],
  works: {
    perovskite: {
      title: "Le cristal qui capte le soleil",
      line: "Au Japon, le chimiste Tsutomu Miyasaka a l’idée de capter la lumière du soleil avec un cristal appelé pérovskite.",
      detail:
        "Il est le premier au monde à s’en servir dans une cellule solaire : une couche plus fine qu’un demi-millième de millimètre, facile à fabriquer et moins chère que le silicium. Ces cellules légères et souples pourraient un jour recouvrir des fenêtres ou des objets du quotidien.",
      photoAlt: "Portrait de Tsutomu Miyasaka, publié par le ministère japonais de l’Éducation et des Sciences en 2026.",
    },
    "accord-paris": {
      title: "L’Accord de Paris",
      line: "Pour la première fois, presque tous les pays du monde s’engagent ensemble contre le réchauffement climatique.",
      detail:
        "Adopté le 12 décembre 2015 à Paris, l’accord vise à garder le réchauffement bien en dessous de 2 °C, et si possible à 1,5 °C. L’ONU le reconnaît : les premières promesses des pays ne suffisaient pas encore pour y arriver.",
      photoAlt:
        "Christiana Figueres, Ban Ki-moon, Laurent Fabius et François Hollande applaudissent l’adoption de l’Accord de Paris, à la COP21, le 12 décembre 2015.",
    },
    "bacterie-plastique": {
      title: "La bactérie mangeuse de plastique",
      line: "Dans un site de recyclage de bouteilles au Japon, des chercheurs découvrent une bactérie qui se nourrit de plastique.",
      detail:
        "L’équipe, dont le microbiologiste Kohei Oda, a fouillé 250 échantillons de débris : dans l’un d’eux vivait une bactérie qui digère le plastique PET grâce à deux enzymes, alors que ce plastique n’existe que depuis environ 70 ans. Elle est encore trop lente pour nettoyer nos déchets, mais elle ouvre une piste pour mieux les recycler.",
      photoAlt: "Balles de bouteilles en plastique PET écrasées et triées par couleur, prêtes à être recyclées, à Olomouc (Tchéquie), en 2012.",
    },
    "solar-impulse": {
      title: "Le tour du monde de Solar Impulse",
      line: "Un avion fait le tour de la Terre sans carburant, avec la seule énergie du soleil.",
      detail:
        "Les pilotes Bertrand Piccard et André Borschberg se relaient aux commandes, de mars 2015 à juillet 2016, sur plus de 40 000 km. Entre le Japon et Hawaï, André Borschberg vole seul 8 924 km d’une traite : une preuve spectaculaire de ce que l’énergie propre peut déjà faire.",
      photoAlt: "L’avion Solar Impulse 2, piloté par Bertrand Piccard, au décollage de la base aérienne de Payerne, en Suisse, en novembre 2014.",
    },
    solaire: {
      title: "Le soleil, première centrale du monde",
      line: "Vu de 2046 : le solaire est devenu la première source d’électricité de la planète.",
      steps: [
        "2023 : le monde compte déjà 1 610 gigawatts de panneaux solaires installés.",
        "Si les politiques actuelles se poursuivent, le solaire dépasserait le charbon vers 2033 et deviendrait la première source d’électricité.",
      ],
      who: "L’Agence internationale de l’énergie (AIE), dans son rapport de 2024, analysé par Carbon Brief. L’AIE précise que ce n’est pas une prédiction, et qu’avec ces mêmes politiques le réchauffement atteindrait environ 2,4 °C.",
    },
    ozone: {
      title: "La couche d’ozone réparée",
      line: "Vu de 2046 : la couche d’ozone, qui nous protège des rayons du soleil, a presque fini de guérir.",
      steps: [
        "2023 : les experts de l’ONU confirment que près de 99 % des produits interdits qui détruisaient l’ozone ont été abandonnés.",
        "Si ces règles tiennent, l’ozone retrouverait son état de 1980 vers 2040 presque partout, vers 2045 au-dessus de l’Arctique et vers 2066 au-dessus de l’Antarctique.",
      ],
      who: "Le groupe d’experts scientifiques du Protocole de Montréal, soutenu par l’ONU (OMM et PNUE). Une nouvelle évaluation est prévue en 2026.",
    },
  },
} satisfies EnvironmentText;

export default fr;
