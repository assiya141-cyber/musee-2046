import type { FutureInventionsText } from "./types";

const fr = {
  intro: "Les prototypes et les idées qui préparent, dès aujourd’hui, notre quotidien de 2046.",
  sceneLabel:
    "Un cristal lumineux en trois dimensions : une pierre taillée à huit faces, dessinée par des fils dorés, avec en son cœur un second cristal plus petit, d’un bleu glacé. Il tourne lentement, comme une idée qu’on regarde sous tous ses angles.",
  guide: {
    intro: "Bonjour ! Je reviens de 2046, les poches pleines de prototypes… qui ont disparu à la douane du temps. Il me reste mes souvenirs : profitons-en avant qu’ils s’effacent.",
    questions: [
      {
        q: "C’est quoi, une invention qui prépare le futur ?",
        a: "Pour moi, c’est une invention qui donne aux autres le pouvoir d’inventer à leur tour. Une imprimante qui se copie, un ordinateur à 35 dollars, un téléphone plus juste : chacun a mis de nouveaux outils entre de nombreuses mains.",
      },
      {
        q: "Faut-il être un génie dans un grand laboratoire ?",
        a: "Pas du tout ! RepRap a commencé avec un enseignant de Bath et des bénévoles, pour environ 300 livres de matériel. Fairphone est né d’une campagne menée par des makers têtus. Les grands laboratoires comptent aussi, mais l’envie de bricoler suffit pour commencer.",
      },
      {
        q: "En 2046, on a enfin l’énergie de la fusion ?",
        a: "Je vais être honnête : moins vite qu’on l’espérait. ITER prévoit ses grandes expériences pour 2039, avec des années de retard, et ce n’est pas encore une centrale électrique. Mais l’étincelle de 2022 a prouvé que c’était possible.",
      },
      {
        q: "Et 2046, c’était comment ?",
        a: "Pas un paradis : il y a eu des pénuries, des étés brûlants, des crises de l’énergie. Mais j’ai vu des batteries partout pour garder l’électricité du soleil et du vent, et des gens qui bricolaient l’avenir au lieu de l’attendre. Le reste devient flou…",
      },
      {
        q: "Par où commencer la visite ?",
        a: "Par l’étincelle de la fusion : elle vous attend déjà dans la vitrine. Ensuite, suivez les années de la frise. Et finissez par le jeu : même moi, je confonds parfois mes souvenirs et mes rêves.",
      },
    ],
  },
  game: [
    {
      statement: "Une imprimante 3D fabrique elle-même une partie des pièces d’une autre imprimante 3D.",
      answer: "real",
      explain: "C’est RepRap, d’Adrian Bowyer, à l’université de Bath (Royaume-Uni), en 2008.",
    },
    {
      statement: "Un ordinateur grand comme une carte de crédit est vendu 35 dollars pour apprendre à programmer.",
      answer: "real",
      explain: "C’est le Raspberry Pi, d’Eben Upton et de ses collègues de Cambridge, lancé en 2012.",
    },
    {
      statement: "ITER fait brûler un plasma qui produit dix fois plus d’énergie qu’on ne lui en apporte.",
      answer: "future",
      explain: "C’est une prévision : l’organisation ITER prévoit ces expériences à partir de 2039.",
    },
    {
      statement: "Des lasers déclenchent une fusion qui libère plus d’énergie qu’ils n’en ont apporté.",
      answer: "real",
      explain: "C’est le National Ignition Facility, en Californie, le 5 décembre 2022.",
    },
    {
      statement: "Le monde a multiplié par six sa capacité à stocker l’énergie, surtout grâce aux batteries.",
      answer: "future",
      explain: "Pas encore ! Selon l’Agence internationale de l’énergie, il faudrait multiplier le stockage par six d’ici 2030 pour tenir les objectifs de la COP28.",
    },
  ],
  works: {
    reprap: {
      title: "RepRap, l’imprimante qui se copie",
      line: "Un enseignant de Bath imagine une imprimante 3D capable de fabriquer ses propres pièces.",
      detail:
        "En 2008, le prototype d’Adrian Bowyer, à l’université de Bath, imprime une série de ses propres pièces. Comme tous les plans sont libres, chacun peut construire la sienne pour environ 300 livres de matériel, et l’améliorer à son tour.",
      photoAlt: "Adrian Bowyer, créateur de RepRap, avec son badge RepRap, au salon BETT en janvier 2009.",
    },
    "raspberry-pi": {
      title: "Raspberry Pi, l’ordinateur à 35 dollars",
      line: "Un ordinateur grand comme une carte de crédit, assez bon marché pour être bricolé sans peur.",
      detail:
        "À Cambridge, Eben Upton et ses collègues voient de moins en moins de jeunes candidater en informatique ; ils inventent alors un ordinateur à 35 dollars, lancé en 2012. Dix ans plus tard, plus de 40 millions ont été vendus, pour apprendre à coder ou construire des robots.",
      photoAlt: "Eben Upton, cofondateur du Raspberry Pi, éclatant de rire dans le public lors des 30 ans de l’ordinateur BBC Micro, en mars 2012.",
    },
    fairphone: {
      title: "Fairphone, le téléphone plus juste",
      line: "Des makers transforment une campagne citoyenne en un vrai téléphone, plus juste.",
      detail:
        "Le laboratoire Waag devait mener une campagne contre les « minerais de conflit » ; le designer Bas van Abel propose plutôt de fabriquer un téléphone équitable, en pensant comme des makers et non comme des consommateurs. En 2013, plus de 7 000 personnes le commandent en ligne avant même sa fabrication.",
      photoAlt: "Bas van Abel, fondateur de Fairphone, sur scène à la conférence NEXT, en mai 2014.",
    },
    "fusion-nif": {
      title: "L’étincelle de la fusion",
      line: "Pour la première fois, une fusion d’atomes libère plus d’énergie que les lasers qui l’ont déclenchée.",
      detail:
        "Le 5 décembre 2022, au laboratoire Lawrence Livermore (États-Unis), 192 lasers frappent une minuscule cible : la réaction libère 3,15 mégajoules, contre 2,05 apportés. C’est le principe qui fait briller le Soleil : il faudra encore des années pour en faire une centrale, mais une étape qu’on croyait hors de portée est franchie.",
      photoAlt: "Une technicienne ou un technicien en combinaison blanche, à l’intérieur de la chambre de 10 mètres du National Ignition Facility, en 2008.",
    },
    batteries: {
      title: "Des batteries partout",
      line: "Vu de 2046 : l’électricité du soleil et du vent est gardée dans des batteries, pour la nuit et les jours sans vent.",
      steps: [
        "2024 : le prix des batteries a baissé de plus de 90 % en moins de 15 ans, et leur installation sur les réseaux a plus que doublé en 2023.",
        "Si les pays tiennent leurs promesses de la COP28, le stockage d’énergie serait multiplié par six d’ici 2030, surtout grâce aux batteries.",
      ],
      who: "L’Agence internationale de l’énergie (AIE). C’est un scénario : il ne se réalise que si les pays agissent vraiment.",
    },
    iter: {
      title: "ITER allume son soleil",
      line: "Vu de 2046 : le grand réacteur ITER a fait brûler un plasma dix fois plus puissant que l’énergie qu’on lui apporte.",
      steps: [
        "2024 : ITER annonce que ses expériences avec le vrai combustible de fusion commenceront en 2039, quatre ans plus tard que prévu.",
        "Si elles réussissent, ITER produirait 500 mégawatts de chaleur pour 50 apportés ; une centrale électrique de démonstration viendrait ensuite.",
      ],
      who: "L’organisation internationale ITER, en France. Ce calendrier a déjà été repoussé, et ITER lui-même ne produira pas d’électricité : la date d’une vraie centrale reste très incertaine.",
    },
  },
} satisfies FutureInventionsText;

export default fr;
