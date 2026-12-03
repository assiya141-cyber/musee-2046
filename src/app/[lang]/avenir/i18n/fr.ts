import type { AvenirTexts } from "./types";

const fr = {
  meta: {
    title: "Construire l’avenir",
    description:
      "La fin de la visite du musée : sept façons concrètes de commencer dès aujourd’hui, et une lettre à écrire à 2046.",
  },
  navLabel: "Construire l’avenir",
  eyebrow: "Fin de la visite",
  title: "Construire l’avenir",
  story: [
    "Nous sommes revenus de 2046 avec des images plein la tête. Déjà, elles pâlissent : les noms se brouillent, les dates glissent. Mais une chose reste nette.",
    "L’avenir que nous avons aperçu n’est pas tombé du ciel. Il a traversé des crises, parfois terribles. Et à chaque fois, des gens ordinaires (une institutrice, des joueurs, une apicultrice, un fils inquiet pour sa mère) ont trouvé, une idée après l’autre, comment faire mieux.",
    "Ce futur n’est pas écrit. Il commence ici, avec vous.",
  ],
  future: {
    label: "Souvenir de 2046 · imaginé",
    text: "Nous avons vu des étés trop chauds, des villes inondées, des années difficiles. Nous avons aussi vu des rues plantées d’arbres, des objets qu’on répare au lieu de les jeter, des savoirs partagés librement, et des machines pensées pour que personne ne reste de côté. Rien de cela n’était magique : tout avait commencé par de petites actions, en 2026.",
  },
  actions: {
    heading: "Sept façons de commencer dès aujourd’hui",
    intro: "Toutes sont gratuites et ouvertes à toutes et tous. Choisissez-en une, et commencez ce soir.",
    groups: {
      learn: "Apprendre",
      participate: "Participer",
      create: "Créer",
      local: "Agir près de chez soi",
    },
    items: {
      ai: {
        title: "Comprendre l’intelligence artificielle",
        text: "Un cours en ligne gratuit de l’université d’Helsinki, pour comprendre ce qu’est une IA, sans savoir programmer. On avance à son rythme.",
        link: "Elements of AI",
        language: "en français et dans d’autres langues ; pas de version arabe trouvée",
        museum: "la Salle de l’IA",
      },
      accessibility: {
        title: "Rendre le web accessible à toutes et tous",
        text: "Les bases pour créer des sites utilisables par les personnes handicapées, expliquées par le W3C, l’organisme qui écrit les règles du web.",
        link: "W3C : principes fondamentaux de l’accessibilité",
        language: "en français",
      },
      edraak: {
        title: "Apprendre en arabe",
        text: "Une plateforme de cours en ligne gratuits, en arabe, créée à l’initiative de la Fondation Reine Rania. Des cours de tous niveaux, ouverts à tous les arabophones.",
        link: "Edraak (إدراك)",
        language: "en arabe",
      },
      galaxy: {
        title: "Aider des astronomes",
        text: "Comme Hanny van Arkel en 2007, classez de vraies photos de galaxies pour aider la recherche. Aucune expérience n’est nécessaire.",
        link: "Galaxy Zoo",
        language: "en anglais",
        museum: "le cartel de Hanny van Arkel",
      },
      nuit: {
        title: "Relever le défi d’une nuit",
        text: "Une nuit, une équipe, une application à créer pour répondre à un vrai sujet de société. La prochaine édition vous attend.",
        link: "La Nuit de l’Info",
        language: "en français",
        museum: "l’Exposition éphémère",
      },
      osm: {
        title: "Cartographier son quartier",
        text: "Ajoutez sur une carte libre et collaborative ce qui manque près de chez vous : rampes d’accès, fontaines, pistes cyclables.",
        link: "OpenStreetMap : guide du débutant",
        language: "en français",
      },
      repair: {
        title: "Réparer, c’est aussi inventer l’avenir",
        text: "Dans un Repair Café, des bénévoles vous aident à réparer vos objets cassés. La carte officielle vous montre le plus proche.",
        link: "Trouver un Repair Café",
        language: "en anglais",
        museum: "le cartel de la chenille et du plastique",
      },
    },
    inMuseum: "Dans le musée :",
    newTab: "(s’ouvre dans un nouvel onglet)",
  },
  letter: {
    heading: "Ma lettre à 2046",
    intro: "Écrivez une idée pour l’avenir. Gardez-la, imprimez-la, relisez-la dans vingt ans.",
    promptsLabel: "Pour vous aider",
    prompts: [
      "Qu’aimeriez-vous voir en 2046 ?",
      "Quel petit pas pouvez-vous faire cette année ?",
      "Avec qui ?",
    ],
    ideaLabel: "Mon idée pour 2046",
    ideaHint: "Obligatoire. Vous pouvez écrire dans la langue de votre choix.",
    counter: "{count} / {max} caractères",
    signatureLabel: "Signature (facultatif)",
    signatureHint: "Un prénom ou un pseudo.",
    download: "Télécharger ma lettre",
    print: "Imprimer ma lettre",
    privacy: "Rien n’est envoyé ni enregistré : votre lettre reste sur votre appareil. Si vous quittez la page, elle disparaît.",
    emptyError: "Écrivez d’abord votre idée pour 2046.",
    downloaded: "Votre lettre a été téléchargée.",
    fileName: "lettre-a-2046.txt",
    letterTitle: "Ma lettre à 2046",
    writtenOn: "Écrite le",
  },
  outro: {
    heading: "Merci de votre visite",
    text: "Nos souvenirs de 2046 vont s’effacer. Ce que vous ferez demain, lui, restera.",
    restart: "Recommencer la visite",
    collections: "Explorer les salles",
    insolite: "Collection insolite",
    exposition: "Exposition éphémère",
  },
} satisfies AvenirTexts;

export default fr;
