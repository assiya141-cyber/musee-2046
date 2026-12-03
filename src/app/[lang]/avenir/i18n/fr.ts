import type { AvenirText } from "./types";

const fr = {
  meta: {
    title: "Le futur commence maintenant",
    description:
      "La sortie du Musée 2046 : votez pour le monde que vous voulez, découvrez qui construit l’avenir, choisissez une mission, écrivez une lettre pour 2046 et allumez votre étoile.",
  },
  languageLabel: "Langue de la page",

  hero: {
    eyebrow: "Sortie du musée",
    title: "Le futur commence maintenant",
    sentence: "Retour en 2026. Ce que vous avez vu en 2046 n’est pas encore écrit : il dépend de ce que nous ferons dès aujourd’hui.",
    timelineLabel: "Frise du temps : retour de 2046 à 2026",
    timelineText: "La frise revient de 2046 à 2026. Vous êtes en 2026.",
    now: "Vous êtes ici",
    scroll: "Descendre",
  },

  vote: {
    heading: "Quel monde voulons-nous en 2046 ?",
    intro: "Un souvenir du futur par salle. Votez pour celui que vous voulez le plus voir arriver.",
    futureBadge: "Souvenir du futur",
    according: "selon",
    sdgLabel: "ODD",
    choose: "Je vote pour ce futur",
    chosen: "Mon vote",
    resultHeading: "Votre monde de 2046",
    result: "Vous avez choisi « {title} ». Ce futur répond à l’objectif n° {sdg} de l’ONU : « {name} ».",
    privacy: "Votre vote reste sur cet appareil. Il n’est envoyé nulle part.",
    sdgNote:
      "En 2015, les 193 États membres de l’ONU ont adopté 17 Objectifs de développement durable (ODD) à atteindre d’ici 2030. Chaque souvenir est relié à l’un d’eux.",
    sdgNames: {
      1: "Pas de pauvreté",
      3: "Bonne santé et bien-être",
      7: "Énergie propre et d’un coût abordable",
      8: "Travail décent et croissance économique",
      9: "Industrie, innovation et infrastructure",
      13: "Mesures relatives à la lutte contre les changements climatiques",
    },
    items: {
      ai: { title: "Le travail transformé", text: "L’IA a changé la plupart des métiers, sans faire disparaître le travail." },
      space: { title: "Une base au pôle Sud de la Lune", text: "Des astronautes vivent par petits groupes près du pôle Sud de la Lune." },
      medicine: { title: "La fin du paludisme", text: "Le paludisme ne survit plus que dans quelques régions." },
      environment: { title: "La couche d’ozone réparée", text: "La couche d’ozone, qui nous protège du soleil, a presque fini de guérir." },
      "future-inventions": { title: "ITER allume son soleil", text: "Le réacteur ITER a fait brûler un plasma dix fois plus puissant que l’énergie qu’on lui apporte." },
      society: { title: "L’extrême pauvreté recule à nouveau", text: "Des emplois mieux payés là où vivent les plus pauvres font reculer la misère." },
    },
  },

  builders: {
    heading: "Qui construit l’avenir ?",
    intro: "Le sujet de la Nuit de l’Info cite cinq sortes d’inventeurs. Voici une histoire vraie pour chacune.",
    realBadge: "Histoire réelle",
    source: "Source",
    items: {
      scientists: {
        label: "Des savants un peu fous",
        title: "Du graphène avec du ruban adhésif",
        text: "À Manchester, Andre Geim et Konstantin Novoselov ont arraché, avec un simple ruban adhésif, une couche de carbone épaisse d’un seul atome. Prix Nobel de physique 2010.",
      },
      lepine: {
        label: "Des inventeurs du concours Lépine",
        title: "Dreeft, des roues qui freinent",
        text: "En 2023, Colin Gallois et Lancelot Durand reçoivent le prix du Président de la République pour Dreeft, des roues qui permettent de freiner un fauteuil roulant en rétropédalant.",
      },
      collectives: {
        label: "Des collectifs passionnés",
        title: "Des joueurs aident la recherche sur le sida",
        text: "En 2011, des joueurs du jeu en ligne Foldit trouvent en trois semaines la forme d’une enzyme d’un virus proche du sida, une énigme qui résistait aux scientifiques depuis plus de dix ans.",
      },
      teams: {
        label: "Des équipes engagées",
        title: "La première image d’un trou noir",
        text: "En 2019, plus de 200 chercheurs de plusieurs continents, reliant huit radiotélescopes en un seul « télescope » grand comme la Terre, montrent pour la première fois un trou noir.",
      },
      chance: {
        label: "Des hasards heureux",
        title: "Une enzyme mangeuse de plastique",
        text: "En 2018, en étudiant une enzyme qui digère le plastique, des chercheurs de Portsmouth et du NREL la rendent, sans le vouloir, encore plus efficace.",
      },
    },
  },

  missions: {
    heading: "Choisissez votre mission",
    intro: "Des actions gratuites, possibles dès ce soir. Retournez une carte pour voir les étapes.",
    flip: "Voir les 3 étapes",
    back: "Retourner la carte",
    stepsLabel: "Les étapes",
    choose: "Je choisis cette mission",
    chosen: "Ma mission",
    linkLabel: "Commencer :",
    items: {
      code: {
        title: "Apprendre à coder",
        teaser: "Créer ses premiers jeux en assemblant des blocs.",
        steps: ["Ouvrez Scratch, gratuit et créé au MIT.", "Suivez un tutoriel de 10 minutes.", "Partagez votre premier projet."],
        link: "Scratch",
      },
      wikipedia: {
        title: "Contribuer à Wikipédia",
        teaser: "Rendre le savoir libre un peu plus juste.",
        steps: ["Lisez la page d’aide aux débutants.", "Corrigez une faute dans un article que vous connaissez.", "Ajoutez une source fiable à une phrase qui n’en a pas."],
        link: "Wikipédia : premiers pas",
      },
      opensource: {
        title: "Contribuer au logiciel libre",
        teaser: "Faire sa première contribution à un projet ouvert.",
        steps: ["Ouvrez le guide « First Contributions ».", "Suivez-le pas à pas, dans votre langue si elle existe.", "Proposez votre première modification."],
        link: "First Contributions (GitHub)",
        language: "guide traduit dans de nombreuses langues",
      },
      digital: {
        title: "Réduire son empreinte numérique",
        teaser: "C’est la fabrication des appareils qui pollue le plus.",
        steps: ["Gardez votre téléphone et votre ordinateur plus longtemps.", "Faites réparer avant de racheter.", "Préférez le reconditionné."],
        link: "Guide de l’ADEME",
        language: "en français",
      },
      greenwall: {
        title: "Soutenir la Grande Muraille Verte",
        teaser: "Un projet africain pour faire reverdir le Sahel.",
        steps: ["Découvrez le projet lancé en 2007 par l’Union africaine.", "Parlez-en autour de vous.", "Soutenez une association qui plante près de chez vous ou au Sahel."],
        link: "La Grande Muraille Verte (CNULCD)",
        language: "en anglais",
      },
    },
  },

  capsule: {
    heading: "Une lettre pour 2046",
    intro: "Avant de partir, laissez un mot au futur : un rêve, une promesse, un vœu.",
    fieldLabel: "Votre lettre",
    placeholder: "Écrivez ici… quelqu’un le lira peut-être dans vingt ans.",
    counter: "{n} / {max} caractères",
    privacy: "Votre lettre reste sur cet appareil. Elle n’est jamais envoyée. N’y mettez ni nom, ni adresse.",
    seal: "Sceller ma lettre",
    sealing: "Scellement…",
    sealedTitle: "Votre lettre est scellée. Elle attendra son heure.",
    sealedOn: "Scellée le {date}",
    openIn: "À ouvrir en 2046",
    download: "Télécharger en image",
    erase: "Effacer la lettre",
    reread: "Relire ma lettre",
    hide: "Cacher ma lettre",
    empty: "Écrivez d’abord quelques mots.",
    imageTitle: "Une lettre pour 2046",
    imageFooter: "Musée 2046 — à ouvrir en 2046",
  },

  star: {
    eyebrow: "Fin de la visite",
    heading: "Allumez votre étoile",
    intro: "Un dernier geste avant de sortir : une étoile pour ce que vous allez bâtir.",
    skyLabel: "Ciel de nuit",
    button: "Allumer mon étoile",
    starAlone: "Votre étoile",
    starMission: "Votre étoile : {mission}",
    final: "Les souvenirs s’effacent. L’avenir, lui, commence ici.",
    home: "Retour au musée",
  },

  credits: {
    summary: "Sources et remerciements",
    teamHeading: "L’équipe",
    team: "Team VOID — Nuit de l’Info 2026",
    members: "[NOMS À COMPLÉTER]",
    sourcesHeading: "Sources",
    checked: "Sources consultées le {date}.",
    sourcesGroups: {
      sdg: "Objectifs de développement durable",
      memories: "Souvenirs du futur (prévisions)",
      builders: "Histoires réelles",
      missions: "Missions",
    },
  },
} satisfies AvenirText;

export default fr;
