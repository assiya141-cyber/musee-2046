import type { SpaceText } from "./types";

const en = {
  intro: "From telescopes to distant probes: what space exploration teaches us about the Universe and about the Earth.",
  sceneLabel:
    "A planet drawn in golden threads, circled by a thin golden ring. A small icy moon turns slowly around it, like a probe in orbit.",
  guide: {
    intro: "Good evening! I’ve just come back from 2046, and my head is still in the stars… literally. Ask me your questions before my memories drift away.",
    questions: [
      {
        q: "How do you photograph a black hole?",
        a: "You can’t see the black hole itself, only the light around it. In 2017, more than 200 researchers linked eight radio telescopes around the world, like a single telescope as big as the Earth. The image came out in 2019: in astronomy, patience pays off!",
      },
      {
        q: "Do you have to be an astronomer to discover something?",
        a: "Not at all! In 2007, Hanny van Arkel, a Dutch schoolteacher, spotted a giant cloud of gas while sorting galaxies online. Today, millions of volunteers already help researchers online. I was one of them, I think… but that memory is fading.",
      },
      {
        q: "Why space, when the Earth has so many problems?",
        a: "I asked myself that in 2046, when the climate was giving us a very hard time. But to watch over the planet and prevent disasters, we relied a lot on what circles above our heads. Looking at the sky also means seeing our own home better.",
      },
      {
        q: "In 2046, did people live on the Moon?",
        a: "A few astronauts, in small groups… well, I think so. What I’m sure of: in April 2026, the four Artemis II astronauts flew around the Moon, the first crewed flight to it in more than 50 years. After that, the dates slipped more than once: in space, it’s almost a tradition.",
      },
      {
        q: "Where should I start the visit?",
        a: "With the first image of a black hole: it’s already in the showcase, and it still amazes me. Then click on the years in the timeline. And finish with the game: even I mixed up the real and the future.",
      },
    ],
  },
  game: [
    {
      statement: "A schoolteacher discovers a giant cloud of gas while sorting photos of galaxies online.",
      answer: "real",
      explain: "It’s Hanny van Arkel, in the Netherlands, with the Galaxy Zoo project, in 2007.",
    },
    {
      statement: "A telescope with a 39-metre mirror makes its first scientific observations.",
      answer: "future",
      explain: "It’s a forecast: ESO, which is building the ELT in Chile, expects them in December 2030.",
    },
    {
      statement: "Detectors pick up a tiny vibration of space, coming from two black holes.",
      answer: "real",
      explain: "These are the LIGO detectors, in the United States, on 14 September 2015.",
    },
    {
      statement: "A small robot touches a comet three times, because its harpoons did not fire.",
      answer: "real",
      explain: "It’s Philae, from the European Space Agency’s Rosetta mission, on 12 November 2014.",
    },
    {
      statement: "Astronauts live in a base near the Moon’s south pole.",
      answer: "future",
      explain: "Not yet! NASA plans habitats from 2032, if its schedule holds.",
    },
  ],
  works: {
    "galaxy-zoo": {
      title: "Galaxy Zoo and “Hanny’s object”",
      line: "A Dutch schoolteacher spots a strange green blob while helping astronomers sort galaxies online.",
      detail:
        "Hanny van Arkel takes part in Galaxy Zoo, a project that asks the public to classify more than a million galaxies. Her blob is a huge cloud of gas near the galaxy IC 2497, named “Hanny’s Voorwerp” (“Hanny’s object”): proof that simple curiosity can move science forward.",
      photoAlt: "Hanny van Arkel, a Dutch schoolteacher, smiling, at a symposium in Amsterdam in October 2014.",
    },
    philae: {
      title: "Philae, landing on a comet",
      line: "For the first time in history, a small robot from Earth lands on a comet.",
      detail:
        "On 12 November 2014, Philae leaves the European Space Agency’s Rosetta probe, but its harpoons do not fire: it bounces and touches the comet three times before coming to rest. The team had to adapt live: a mission can succeed even when nothing goes as planned.",
      photoAlt:
        "Part of the Rosetta flight control team, in ESA’s control room in Darmstadt (Germany), in August 2014; the comet appears on a screen.",
    },
    "ondes-gravitationnelles": {
      title: "Hearing space vibrate",
      line: "For the first time, detectors pick up a gravitational wave, a vibration of space predicted by Einstein’s theory a century earlier.",
      detail:
        "On 14 September 2015, the two LIGO detectors, in the United States, receive the signal of two black holes that merged 1.3 billion years ago. They had to measure a change in length smaller than one ten-thousandth of the size of a proton; the discovery is announced on 11 February 2016.",
      photoAlt:
        "Rainer Weiss, one of the pioneers of LIGO, wearing round glasses, deep in conversation at a reception for the 2017 Nobel Prize laureates, in Sweden, in December 2017.",
    },
    "trou-noir": {
      title: "The first image of a black hole",
      line: "Eight radio telescopes linked across the world show the image of a black hole for the first time.",
      detail:
        "More than 200 researchers of the Event Horizon Telescope observe the heart of the galaxy M87, 55 million light-years away, in 2017; the image is unveiled on 10 April 2019. This black hole weighs 6.5 billion times the mass of the Sun, and no one had ever seen one before.",
      photoAlt:
        "Katie Bouman, an American computer scientist with the Event Horizon Telescope, answers questions from the public in May 2019, after the image was released.",
    },
    elt: {
      title: "The ELT, a 39-metre eye",
      line: "Seen from 2046: a giant telescope scans the sky from Chile, looking for planets like the Earth.",
      steps: [
        "2026: ESO is building the ELT in the Atacama Desert, in Chile; its main mirror will be 39 metres wide.",
        "If the schedule holds, its first scientific observations would take place in December 2030.",
      ],
      who: "The European Southern Observatory (ESO), which is building the telescope. These are its own schedule forecasts: they may still slip.",
    },
    "base-lunaire": {
      title: "A base at the Moon’s south pole",
      line: "Seen from 2046: astronauts live in small groups in a base near the Moon’s south pole.",
      steps: [
        "2026: NASA starts building a base near the Moon’s south pole, first with robots.",
        "If the schedule holds, power and communications would be set up between 2029 and 2032, then habitats would arrive from 2032.",
      ],
      who: "NASA, with companies and international partners. Space schedules often slip: these dates are uncertain.",
    },
  },
} satisfies SpaceText;

export default en;
