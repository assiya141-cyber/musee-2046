import type { FutureInventionsText } from "./types";

const en = {
  intro: "The prototypes and ideas that, starting today, are shaping our everyday life in 2046.",
  sceneLabel:
    "A glowing three-dimensional crystal: an eight-sided cut stone drawn in golden threads, with a second, smaller ice-blue crystal at its heart. It turns slowly, like an idea being looked at from every angle.",
  guide: {
    intro: "Hello! I’m back from 2046 with my pockets full of prototypes… which vanished at the customs desk of time. I still have my memories: let’s make the most of them before they fade.",
    questions: [
      {
        q: "What is an invention that prepares the future?",
        a: "To me, it’s an invention that gives other people the power to invent in turn. A printer that copies itself, a 35-dollar computer, a fairer phone: each one put new tools into many hands.",
      },
      {
        q: "Do you have to be a genius in a big lab?",
        a: "Not at all! RepRap started with a lecturer in Bath and volunteers, with about 300 pounds of materials. Fairphone grew out of a campaign run by stubborn makers. Big labs matter too, but the urge to tinker is enough to get started.",
      },
      {
        q: "In 2046, do we finally have fusion energy?",
        a: "I’ll be honest: more slowly than we hoped. ITER plans its big experiments for 2039, years behind schedule, and it is not yet a power station. But the spark of 2022 proved it was possible.",
      },
      {
        q: "And what was 2046 like?",
        a: "Not paradise: there were shortages, scorching summers, energy crises. But I saw batteries everywhere storing electricity from the sun and wind, and people tinkering with the future instead of waiting for it. The rest is getting blurry…",
      },
      {
        q: "Where should I start my visit?",
        a: "With the spark of fusion: it’s already waiting for you in the showcase. Then follow the years on the timeline. And finish with the game: even I sometimes mix up my memories and my dreams.",
      },
    ],
  },
  game: [
    {
      statement: "A 3D printer makes some of the parts of another 3D printer by itself.",
      answer: "real",
      explain: "That’s RepRap, by Adrian Bowyer, at the University of Bath (United Kingdom), in 2008.",
    },
    {
      statement: "A computer the size of a credit card is sold for 35 dollars to help people learn to program.",
      answer: "real",
      explain: "That’s the Raspberry Pi, by Eben Upton and his Cambridge colleagues, launched in 2012.",
    },
    {
      statement: "ITER burns a plasma that produces ten times more energy than is put into it.",
      answer: "future",
      explain: "It’s a forecast: the ITER organization plans these experiments from 2039 onwards.",
    },
    {
      statement: "Lasers trigger a fusion reaction that releases more energy than they delivered.",
      answer: "real",
      explain: "That’s the National Ignition Facility, in California, on 5 December 2022.",
    },
    {
      statement: "The world has multiplied its energy storage capacity by six, mostly thanks to batteries.",
      answer: "future",
      explain: "Not yet! According to the International Energy Agency, storage would need to grow sixfold by 2030 to meet the COP28 goals.",
    },
  ],
  works: {
    reprap: {
      title: "RepRap, the printer that copies itself",
      line: "A lecturer in Bath dreams up a 3D printer that can make its own parts.",
      detail:
        "In 2008, Adrian Bowyer’s prototype, at the University of Bath, prints a set of its own parts. Because all the plans are free, anyone can build one for about 300 pounds of materials, and improve it in turn.",
      photoAlt: "Adrian Bowyer, creator of RepRap, wearing his RepRap badge at the BETT show in January 2009.",
    },
    "raspberry-pi": {
      title: "Raspberry Pi, the 35-dollar computer",
      line: "A computer the size of a credit card, cheap enough to tinker with fearlessly.",
      detail:
        "In Cambridge, Eben Upton and his colleagues see fewer and fewer young people applying to study computer science, so they invent a 35-dollar computer, launched in 2012. Ten years later, more than 40 million have been sold, for learning to code or building robots.",
      photoAlt: "Eben Upton, co-founder of the Raspberry Pi, bursting out laughing in the audience at the BBC Micro’s 30th anniversary, in March 2012.",
    },
    fairphone: {
      title: "Fairphone, the fairer phone",
      line: "Makers turn a citizens’ campaign into a real, fairer phone.",
      detail:
        "The Waag lab was asked to run a campaign against “conflict minerals”; designer Bas van Abel suggested building a fair phone instead, thinking like makers rather than consumers. In 2013, more than 7,000 people ordered it online before it was even made.",
      photoAlt: "Bas van Abel, founder of Fairphone, on stage at the NEXT conference in May 2014.",
    },
    "fusion-nif": {
      title: "The spark of fusion",
      line: "For the first time, fusing atoms releases more energy than the lasers that triggered it.",
      detail:
        "On 5 December 2022, at Lawrence Livermore Laboratory (United States), 192 lasers strike a tiny target: the reaction releases 3.15 megajoules, against 2.05 delivered. It is the process that makes the Sun shine: it will take years more to turn it into a power station, but a step many thought out of reach has been taken.",
      photoAlt: "A technician in a white suit inside the 10-metre target chamber of the National Ignition Facility, in 2008.",
    },
    batteries: {
      title: "Batteries everywhere",
      line: "Seen from 2046: electricity from the sun and wind is kept in batteries, for the night and for windless days.",
      steps: [
        "2024: battery prices have fallen by more than 90% in under 15 years, and their installation on power grids more than doubled in 2023.",
        "If countries keep their COP28 promises, energy storage would grow sixfold by 2030, mostly thanks to batteries.",
      ],
      who: "The International Energy Agency (IEA). It is a scenario: it only comes true if countries really act.",
    },
    iter: {
      title: "ITER lights its sun",
      line: "Seen from 2046: the giant ITER reactor has burned a plasma ten times more powerful than the energy put into it.",
      steps: [
        "2024: ITER announces that its experiments with real fusion fuel will start in 2039, four years later than planned.",
        "If they succeed, ITER would produce 500 megawatts of heat for 50 put in; a demonstration power station would come next.",
      ],
      who: "The international ITER organization, in France. This schedule has already slipped, and ITER itself will not produce electricity: the date of a real power station remains very uncertain.",
    },
  },
} satisfies FutureInventionsText;

export default en;
