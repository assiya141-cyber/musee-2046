import type { SpaceText } from "./types";

const fr = {
  intro: "Des télescopes aux sondes lointaines : ce que l’exploration spatiale nous apprend sur l’Univers et sur la Terre.",
  sceneLabel:
    "Une planète dessinée en fils d’or, entourée d’un fin anneau doré. Une petite lune glacée tourne lentement autour d’elle, comme une sonde en orbite.",
  guide: {
    intro: "Bonsoir ! Je reviens de 2046, et j’ai encore la tête dans les étoiles… au sens propre. Posez-moi vos questions avant que mes souvenirs ne s’envolent.",
    questions: [
      {
        q: "Comment photographie-t-on un trou noir ?",
        a: "On ne voit pas le trou noir lui-même, seulement la lumière qui l’entoure. En 2017, plus de 200 chercheurs ont relié huit radiotélescopes à travers le monde, comme un seul télescope grand comme la Terre. L’image est sortie en 2019 : en astronomie, la patience paie !",
      },
      {
        q: "Faut-il être astronome pour découvrir quelque chose ?",
        a: "Pas du tout ! En 2007, Hanny van Arkel, une institutrice néerlandaise, a repéré un nuage de gaz géant en classant des galaxies sur internet. Aujourd’hui déjà, des millions de bénévoles aident les chercheurs en ligne. J’en faisais partie, je crois… mais ce souvenir-là s’efface.",
      },
      {
        q: "Pourquoi l’espace, alors que la Terre a tant de problèmes ?",
        a: "Je me suis posé la question en 2046, où le climat nous a donné du fil à retordre. Mais pour surveiller la planète et prévenir les catastrophes, on comptait beaucoup sur ce qui tourne au-dessus de nos têtes. Regarder le ciel, c’est aussi mieux voir notre propre maison.",
      },
      {
        q: "En 2046, on vivait sur la Lune ?",
        a: "Quelques astronautes, par petits groupes… enfin, je crois. Ce dont je suis sûr : en avril 2026, les quatre astronautes d’Artemis II ont fait le tour de la Lune, un premier vol habité vers elle depuis plus de 50 ans. Pour la suite, les dates ont glissé plus d’une fois : dans l’espace, c’est presque une tradition.",
      },
      {
        q: "Par où commencer la visite ?",
        a: "Par la première image d’un trou noir : elle est déjà dans la vitrine, et elle m’impressionne encore. Ensuite, cliquez sur les années de la frise. Et finissez par le jeu : même moi, j’ai confondu le réel et le futur.",
      },
    ],
  },
  game: [
    {
      statement: "Une institutrice découvre un nuage de gaz géant en classant des photos de galaxies sur internet.",
      answer: "real",
      explain: "C’est Hanny van Arkel, aux Pays-Bas, avec le projet Galaxy Zoo, en 2007.",
    },
    {
      statement: "Un télescope au miroir de 39 mètres fait ses premières observations scientifiques.",
      answer: "future",
      explain: "C’est une prévision : l’ESO, qui construit l’ELT au Chili, les annonce pour décembre 2030.",
    },
    {
      statement: "Des détecteurs captent une minuscule vibration de l’espace, venue de deux trous noirs.",
      answer: "real",
      explain: "Ce sont les détecteurs LIGO, aux États-Unis, le 14 septembre 2015.",
    },
    {
      statement: "Un petit robot touche une comète trois fois, parce que ses harpons ne se sont pas déclenchés.",
      answer: "real",
      explain: "C’est Philae, de la mission Rosetta de l’Agence spatiale européenne, le 12 novembre 2014.",
    },
    {
      statement: "Des astronautes habitent une base près du pôle Sud de la Lune.",
      answer: "future",
      explain: "Pas encore ! La NASA prévoit des habitats à partir de 2032, si son calendrier tient.",
    },
  ],
  works: {
    "galaxy-zoo": {
      title: "Galaxy Zoo et l’« objet de Hanny »",
      line: "Une institutrice néerlandaise repère une étrange tache verte en aidant des astronomes à classer des galaxies sur internet.",
      detail:
        "Hanny van Arkel participe à Galaxy Zoo, un projet qui confie au public le classement de plus d’un million de galaxies. Sa tache est un immense nuage de gaz près de la galaxie IC 2497, baptisé « Hanny’s Voorwerp » (« l’objet de Hanny ») : la preuve qu’une simple curiosité peut faire avancer la science.",
      photoAlt: "Hanny van Arkel, institutrice néerlandaise, souriante, lors d’un colloque à Amsterdam en octobre 2014.",
    },
    philae: {
      title: "Philae, se poser sur une comète",
      line: "Pour la première fois de l’histoire, un petit robot venu de la Terre se pose sur une comète.",
      detail:
        "Le 12 novembre 2014, Philae quitte la sonde Rosetta de l’Agence spatiale européenne, mais ses harpons ne se déclenchent pas : il rebondit et touche la comète trois fois avant de s’immobiliser. L’équipe a dû s’adapter en direct : une mission peut réussir même quand rien ne se passe comme prévu.",
      photoAlt:
        "Une partie de l’équipe de contrôle de Rosetta, dans la salle de contrôle de l’ESA à Darmstadt (Allemagne), en août 2014 ; la comète apparaît sur un écran.",
    },
    "ondes-gravitationnelles": {
      title: "Entendre l’espace vibrer",
      line: "Pour la première fois, des détecteurs captent une onde gravitationnelle, une vibration de l’espace prévue par la théorie d’Einstein un siècle plus tôt.",
      detail:
        "Le 14 septembre 2015, les deux détecteurs LIGO, aux États-Unis, reçoivent le signal de deux trous noirs qui ont fusionné il y a 1,3 milliard d’années. Il a fallu mesurer une variation de longueur plus petite qu’un dix-millième de la taille d’un proton ; la découverte est annoncée le 11 février 2016.",
      photoAlt:
        "Rainer Weiss, l’un des pionniers de LIGO, lunettes rondes, en pleine discussion lors d’une réception des lauréats du prix Nobel 2017, en Suède, en décembre 2017.",
    },
    "trou-noir": {
      title: "La première image d’un trou noir",
      line: "Huit radiotélescopes reliés à travers le monde montrent pour la première fois l’image d’un trou noir.",
      detail:
        "Plus de 200 chercheurs de l’Event Horizon Telescope observent en 2017 le cœur de la galaxie M87, à 55 millions d’années-lumière ; l’image est dévoilée le 10 avril 2019. Ce trou noir pèse 6,5 milliards de fois la masse du Soleil, et personne n’en avait encore jamais vu.",
      photoAlt:
        "Katie Bouman, informaticienne américaine de l’Event Horizon Telescope, répond aux questions du public en mai 2019, après la publication de l’image.",
    },
    elt: {
      title: "L’ELT, un œil de 39 mètres",
      line: "Vu de 2046 : un télescope géant scrute le ciel depuis le Chili, à la recherche de planètes semblables à la Terre.",
      steps: [
        "2026 : l’ESO construit l’ELT dans le désert d’Atacama, au Chili ; son miroir principal mesurera 39 mètres.",
        "Si le calendrier tient, ses premières observations scientifiques auraient lieu en décembre 2030.",
      ],
      who: "L’Observatoire européen austral (ESO), qui construit le télescope. Ce sont ses propres prévisions de calendrier : elles peuvent encore glisser.",
    },
    "base-lunaire": {
      title: "Une base au pôle Sud de la Lune",
      line: "Vu de 2046 : des astronautes vivent par petits groupes dans une base près du pôle Sud de la Lune.",
      steps: [
        "2026 : la NASA lance la construction d’une base près du pôle Sud de la Lune, d’abord avec des robots.",
        "Si le calendrier tient, énergie et communications seraient installées entre 2029 et 2032, puis des habitats arriveraient à partir de 2032.",
      ],
      who: "La NASA, avec des entreprises et des partenaires internationaux. Les calendriers spatiaux glissent souvent : ces dates sont incertaines.",
    },
  },
} satisfies SpaceText;

export default fr;
