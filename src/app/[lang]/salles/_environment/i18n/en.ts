import type { EnvironmentText } from "./types";

const en = {
  intro: "Understanding our changing climate, and the ideas that can power the world without wearing it out.",
  sceneLabel:
    "A three-dimensional Earth made of golden threads, circled by six small golden and icy lights. They recall the satellites that watch over the climate and the ozone layer.",
  guide: {
    intro: "Hello! I’m back from 2046, with a little sunshine still in my pockets. Ask me your questions about the planet, while my memories last.",
    questions: [
      {
        q: "What was the climate like in 2046?",
        a: "I won’t lie to you: it was hotter, and I heard about terrible summers. But I saw cities and countries that had organised themselves to cope. Global warming hadn’t gone away: people had learned to slow it down and to live with it.",
      },
      {
        q: "Was the Paris Agreement enough?",
        a: "Not on its own: the UN itself admitted that countries’ first pledges were not enough to stay well below 2 °C. But it was the first time almost everyone signed the same roadmap. Without that starting point, my 2046 would have been much harsher.",
      },
      {
        q: "Where did your electricity come from?",
        a: "Mostly from the sun! In 2024, the International Energy Agency predicted that solar would become the world’s largest source of electricity around 2033. There were panels everywhere… or maybe I’m mixing them up with my sunglasses.",
      },
      {
        q: "Some good news, quickly?",
        a: "The ozone layer! Nearly 99% of the banned products that were damaging it have been phased out. According to UN experts, it returns to its 1980 state around 2040 almost everywhere: proof that when the world agrees, it works.",
      },
      {
        q: "Where should I start my visit?",
        a: "With the Paris Agreement: it’s already in the showcase. Then follow the timeline: a crystal, a bacterium, a solar plane… And save some energy, renewable if possible, for the game at the end: my memories are getting blurry, so yours may be more reliable.",
      },
    ],
  },
  game: [
    {
      statement: "A plane flies around the world using only the energy of the sun.",
      answer: "real",
      explain: "That’s Solar Impulse 2, flown in turns by Bertrand Piccard and André Borschberg, between March 2015 and July 2016.",
    },
    {
      statement: "Solar has become the world’s largest source of electricity.",
      answer: "future",
      explain: "Not yet! It’s a projection by the International Energy Agency, for around 2033.",
    },
    {
      statement: "A bacterium that feeds on plastic is discovered at a recycling site.",
      answer: "real",
      explain: "That’s Ideonella sakaiensis, found in Japan by a team of researchers and described in the journal Science in 2016.",
    },
    {
      statement: "The ozone layer has returned to its 1980 state almost everywhere on Earth.",
      answer: "future",
      explain: "It’s a projection: UN experts expect it around 2040, if current rules are respected.",
    },
    {
      statement: "Almost every country in the world commits to keeping warming well below 2 °C.",
      answer: "real",
      explain: "That’s the Paris Agreement, adopted on 12 December 2015 at COP21.",
    },
  ],
  works: {
    perovskite: {
      title: "The crystal that catches sunlight",
      line: "In Japan, chemist Tsutomu Miyasaka has the idea of capturing sunlight with a crystal called perovskite.",
      detail:
        "He is the first in the world to use it in a solar cell: a layer thinner than half a thousandth of a millimetre, easy to make and cheaper than silicon. These light, flexible cells could one day cover windows or everyday objects.",
      photoAlt: "Portrait of Tsutomu Miyasaka, published by the Japanese Ministry of Education and Science in 2026.",
    },
    "accord-paris": {
      title: "The Paris Agreement",
      line: "For the first time, almost every country in the world commits together to fight global warming.",
      detail:
        "Adopted on 12 December 2015 in Paris, the agreement aims to keep warming well below 2 °C, and if possible at 1.5 °C. The UN admits it: countries’ first pledges were not yet enough to get there.",
      photoAlt:
        "Christiana Figueres, Ban Ki-moon, Laurent Fabius and François Hollande applaud the adoption of the Paris Agreement at COP21, on 12 December 2015.",
    },
    "bacterie-plastique": {
      title: "The plastic-eating bacterium",
      line: "At a bottle recycling site in Japan, researchers discover a bacterium that feeds on plastic.",
      detail:
        "The team, including microbiologist Kohei Oda, searched 250 samples of debris: one of them contained a bacterium that digests PET plastic with two enzymes, even though this plastic has only existed for about 70 years. It is still too slow to clean up our waste, but it opens a path to recycling it better.",
      photoAlt: "Bales of crushed PET plastic bottles, sorted by colour and ready for recycling, in Olomouc (Czech Republic), in 2012.",
    },
    "solar-impulse": {
      title: "Solar Impulse’s round-the-world flight",
      line: "A plane flies around the Earth without fuel, using only the energy of the sun.",
      detail:
        "Pilots Bertrand Piccard and André Borschberg take turns at the controls, from March 2015 to July 2016, over more than 40,000 km. Between Japan and Hawaii, André Borschberg flies 8,924 km alone without stopping: spectacular proof of what clean energy can already do.",
      photoAlt: "The Solar Impulse 2 plane, piloted by Bertrand Piccard, taking off from Payerne air base, Switzerland, in November 2014.",
    },
    solaire: {
      title: "The sun, the world’s first power plant",
      line: "Seen from 2046: solar has become the planet’s largest source of electricity.",
      steps: [
        "2023: the world already has 1,610 gigawatts of solar panels installed.",
        "If current policies continue, solar would overtake coal around 2033 and become the largest source of electricity.",
      ],
      who: "The International Energy Agency (IEA), in its 2024 report, analysed by Carbon Brief. The IEA stresses that this is not a prediction, and that under these same policies warming would reach about 2.4 °C.",
    },
    ozone: {
      title: "The ozone layer repaired",
      line: "Seen from 2046: the ozone layer, which protects us from the sun’s rays, has almost finished healing.",
      steps: [
        "2023: UN experts confirm that nearly 99% of the banned products that destroyed ozone have been phased out.",
        "If these rules hold, ozone would return to its 1980 state around 2040 almost everywhere, around 2045 over the Arctic and around 2066 over the Antarctic.",
      ],
      who: "The scientific expert panel of the Montreal Protocol, backed by the UN (WMO and UNEP). A new assessment is due in 2026.",
    },
  },
} satisfies EnvironmentText;

export default en;
