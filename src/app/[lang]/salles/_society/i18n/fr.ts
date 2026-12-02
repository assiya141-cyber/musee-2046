import type { SocietyText } from "./types";

const fr = {
  intro: "Apprendre, s’entraider, témoigner, partager : les idées qui ont changé notre façon de vivre ensemble, et ouvert le savoir à toutes et tous.",
  sceneLabel:
    "Trois anneaux de lumière en trois dimensions, deux dorés et un bleu glacé, entrelacés autour d’une petite sphère dorée. Ils se croisent sans jamais se séparer, comme des personnes différentes réunies par un même projet.",
  guide: {
    intro: "Bonjour ! Je reviens tout juste de 2046, et ce qui m’a le plus marqué là-bas, ce ne sont pas les machines : ce sont les gens. Posez-moi vos questions avant que mes souvenirs ne s’envolent.",
    questions: [
      {
        q: "Pourquoi une salle sur la société ?",
        a: "Parce que les inventions qui ont le plus compté ne sont pas toujours des objets. Une carte où chacun peut témoigner, un téléphone qui sert de banque, des vidéos qui servent d’école : ce sont des façons nouvelles de vivre ensemble.",
      },
      {
        q: "Un simple téléphone peut-il changer une vie ?",
        a: "Au Kenya, oui ! Selon une étude publiée dans la revue Science en 2016, M-Pesa a aidé environ 194 000 foyers à sortir de l’extrême pauvreté, surtout des foyers dirigés par des femmes. Pas mal pour un appareil qu’on croyait fait pour les SMS.",
      },
      {
        q: "En 2046, tout le monde avait Internet ?",
        a: "Presque, mais il a fallu du temps. En 2025, selon l’UIT, 74 % des humains étaient en ligne, mais seulement 23 % dans les pays les plus pauvres. Pour la date exacte où l’écart s’est refermé… mes souvenirs deviennent flous, pardon.",
      },
      {
        q: "Et la pauvreté, en 2046 ?",
        a: "Je ne vais pas vous mentir : il y a eu des années dures. En 2026, la Banque mondiale compte 811 millions de personnes dans l’extrême pauvreté, et ce taux ne baisse plus depuis 2019. Ce qui a aidé, d’après ce que j’ai vu : des emplois mieux payés, et l’école pour toutes et tous.",
      },
      {
        q: "Par où commencer la visite ?",
        a: "Par Malala : son histoire est déjà dans la vitrine. Ensuite, cliquez sur les années de la frise. Et gardez le jeu pour la fin : vous verrez que le réel est parfois plus étonnant que le futur.",
      },
    ],
  },
  game: [
    {
      statement: "Une jeune fille de 17 ans reçoit le prix Nobel de la paix pour le droit des enfants à l’éducation.",
      answer: "real",
      explain: "C’est Malala Yousafzai, en 2014 ; elle partage le prix avec l’Indien Kailash Satyarthi.",
    },
    {
      statement: "Au Kenya, payer par téléphone aide environ 194 000 foyers à sortir de l’extrême pauvreté.",
      answer: "real",
      explain: "C’est M-Pesa, lancé en 2007 ; l’effet a été mesuré par Tavneet Suri et William Jack, dans la revue Science, en 2016.",
    },
    {
      statement: "95 % de l’humanité utilise Internet.",
      answer: "future",
      explain: "Pas encore ! En 2025, selon l’UIT, 74 % des humains sont en ligne ; et l’UIT ne voit pas l’écart se refermer de sitôt.",
    },
    {
      statement: "Des vidéos de maths faites pour des cousins deviennent une école gratuite en ligne.",
      answer: "real",
      explain: "C’est Khan Academy : Salman Khan publie ses premières vidéos en 2006 et crée l’association en 2008.",
    },
    {
      statement: "L’extrême pauvreté recule de nouveau dans le monde, grâce à des emplois mieux payés.",
      answer: "future",
      explain: "C’est une piste de la Banque mondiale (2026), qui prévient qu’au rythme actuel il y aurait plus de personnes très pauvres en 2030.",
    },
  ],
  works: {
    khan: {
      title: "Khan Academy, l’école gratuite en ligne",
      line: "Salman Khan publie sur YouTube des leçons de maths pour aider ses cousins, et des millions d’élèves se mettent à les regarder.",
      detail:
        "Ces vidéos faites à la maison avaient un ton « très personnel », raconte-t-il. En 2008, il crée l’association Khan Academy, qui offre des cours gratuits à tous : en 2016, plus de 150 millions de personnes ont téléchargé ses vidéos.",
      photoAlt: "Salman Khan, fondateur de Khan Academy, sur scène à la conférence TED, en mars 2011.",
    },
    mpesa: {
      title: "M-Pesa, l’argent par téléphone",
      line: "Au Kenya, un simple téléphone portable permet de garder et d’envoyer de l’argent.",
      detail:
        "Plus de 120 000 commerçants, les « agents », font les dépôts et les retraits dans tout le pays. En 2016, les économistes Tavneet Suri et William Jack montrent dans la revue Science que le service a aidé environ 2 % des foyers kenyans à sortir de l’extrême pauvreté, surtout des foyers dirigés par des femmes.",
      photoAlt: "Une cliente devant la boutique colorée d’un agent M-Pesa à Nairobi, au Kenya, en 2016 : ici, on dépose et on retire de l’argent.",
    },
    ushahidi: {
      title: "Ushahidi, la carte des témoins",
      line: "Début 2008, au Kenya, une carte en ligne permet à chacun de signaler les violences qui suivent l’élection.",
      detail:
        "L’avocate et blogueuse Ory Okolloh lance un appel en ligne ; avec Juliana Rotich, David Kobia et Erik Hersman, le site est prêt en quelques jours. Ushahidi, « témoignage » en swahili, a ensuite servi dans le monde entier, par exemple en Haïti après le séisme de 2010, pour retrouver des survivants.",
      photoAlt: "Ory Okolloh, cofondatrice d’Ushahidi, souriante, près d’un micro, en septembre 2006.",
    },
    malala: {
      title: "Malala et le droit d’aller à l’école",
      line: "À 17 ans, Malala Yousafzai reçoit le prix Nobel de la paix pour le droit de tous les enfants à l’éducation.",
      detail:
        "Dans la vallée de Swat, au Pakistan, où des écoles de filles sont incendiées, elle raconte la vie sous les talibans dans un journal publié en 2009 par la BBC en ourdou. En 2012, un taliban lui tire dessus dans un bus scolaire ; elle survit, parle à l’ONU le jour de ses 16 ans, et devient un symbole du droit des filles à aller à l’école.",
      photoAlt: "Portrait en noir et blanc de Malala Yousafzai, au Parlement européen, à Strasbourg, en novembre 2013.",
    },
    internet: {
      title: "Presque tout le monde en ligne",
      line: "Vu de 2046 : presque toute l’humanité utilise Internet, même dans les pays les plus pauvres.",
      steps: [
        "2025 : 74 % des humains, environ 6 milliards de personnes, sont en ligne, mais seulement 23 % dans les pays à faible revenu.",
        "Si la progression continue, l’accès deviendrait presque universel, d’abord dans les pays riches, puis ailleurs.",
      ],
      who: "Les chiffres viennent de l’Union internationale des télécommunications (UIT), l’agence de l’ONU pour le numérique. Elle prévient que l’écart ne se refermera pas de sitôt dans les pays les moins avancés : la date de 2038 reste une hypothèse.",
    },
    pauvrete: {
      title: "L’extrême pauvreté recule à nouveau",
      line: "Vu de 2046 : l’extrême pauvreté recule de nouveau, grâce à des emplois mieux payés là où vivent les plus pauvres.",
      steps: [
        "2026 : 811 millions de personnes, environ 1 sur 10, vivent avec moins de 3 dollars par jour ; ce taux ne baisse plus depuis 2019.",
        "Si les revenus des travailleurs pauvres augmentaient, l’extrême pauvreté pourrait baisser de près de moitié.",
      ],
      who: "La Banque mondiale, dans son rapport de 2026. Elle prévient aussi qu’au rythme actuel, il y aurait plus de personnes extrêmement pauvres en 2030 qu’aujourd’hui : ce futur est loin d’être acquis.",
    },
  },
} satisfies SocietyText;

export default fr;
