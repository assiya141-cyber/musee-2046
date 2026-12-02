import type { MedicineText } from "./types";

const en = {
  intro: "The tools and discoveries that help us treat people earlier, more precisely, and in greater numbers.",
  sceneLabel:
    "A glowing three-dimensional DNA double helix: fourteen rungs of pale light, tipped with golden beads, rise in a spiral. It turns slowly on itself, like the molecule that medicine is learning to read and repair.",
  guide: {
    intro: "Hello! I’ve just come back from 2046 — don’t worry, time travel isn’t contagious. Ask me your questions while my memories still hold.",
    questions: [
      {
        q: "How did people get treated in 2046?",
        a: "No magic wand, sorry! But people were treated earlier and closer to home, with tools that had become simple and cheap, a bit like the paper microscope. The rest is blurry… my memories are already fading.",
      },
      {
        q: "How could a vaccine be ready in less than a year?",
        a: "Because the hardest part had been done fifteen years earlier! Katalin Karikó and Drew Weissman had published their discovery in 2005. In 2020, the first two mRNA vaccines were approved in December, and more than 13 billion doses of COVID-19 vaccines have been given worldwide.",
      },
      {
        q: "Can a great discovery happen by chance?",
        a: "All the time! Emmanuelle Charpentier was studying a dangerous bacterium when she came across an unknown molecule. Following that lead with Jennifer Doudna, she found the “scissors” for DNA. The Nobel committee says so itself: the discovery was unexpected.",
      },
      {
        q: "Do antibiotics still work in 2046?",
        a: "I won’t lie to you: resistant bacteria gave us a hard time. Since 1990, they have directly killed more than one million people every year. But according to a study published in The Lancet, treating infections better and giving everyone access to antibiotics could save 92 million lives by 2050.",
      },
      {
        q: "Where should I start my visit?",
        a: "With the mRNA vaccines, already in the showcase: a story of patience that I love. Then click on the years along the timeline. And save some energy for the game at the end: the first time, I mixed up a memory and a forecast.",
      },
    ],
  },
  game: [
    {
      statement: "Two researchers learn to cut DNA exactly where they choose.",
      answer: "real",
      explain: "That’s CRISPR-Cas9, developed in 2012 by Emmanuelle Charpentier and Jennifer Doudna.",
    },
    {
      statement: "Malaria has completely disappeared from the planet.",
      answer: "future",
      explain: "Not yet! In 2019, a commission of The Lancet judged it possible by around 2050; WHO experts are more cautious.",
    },
    {
      statement: "A microscope made of folded paper costs less than one dollar in parts.",
      answer: "real",
      explain: "That’s the Foldscope, presented in 2014 by Manu Prakash and his team at Stanford University.",
    },
    {
      statement: "Better care for infections prevents 92 million deaths caused by resistant bacteria.",
      answer: "future",
      explain: "That’s a scenario from the GRAM study, published in The Lancet in 2024, for the period 2025–2050.",
    },
    {
      statement: "More than 900,000 African children receive a malaria vaccine during a pilot programme.",
      answer: "real",
      explain: "That’s the RTS,S vaccine, in Ghana, Kenya and Malawi, before the WHO recommendation in 2021.",
    },
  ],
  works: {
    crispr: {
      title: "CRISPR-Cas9, the DNA scissors",
      line: "Two researchers turn a bacterium’s defence system into a tool for rewriting DNA.",
      detail:
        "While studying a dangerous bacterium, the French scientist Emmanuelle Charpentier unexpectedly discovers an unknown molecule; in 2012, with the American Jennifer Doudna, she shows that DNA can be cut at a chosen spot. Awarded the 2020 Nobel Prize in Chemistry, this discovery opens the way to new treatments for inherited diseases and cancers.",
      photoAlt: "Portraits of Emmanuelle Charpentier (left) and Jennifer Doudna (right), put together in 2020, the year of their Nobel Prize.",
    },
    foldscope: {
      title: "The Foldscope, a paper microscope",
      line: "A microscope that folds like origami, with parts costing less than one dollar.",
      detail:
        "At Stanford University, Manu Prakash and his team design it from a sheet of paper and a tiny lens: it magnifies more than 2,000 times. Their dream, published in 2014: “a microscope for every child”, to explore nature or spot parasites anywhere in the world.",
      photoAlt: "Three children from a village in Purulia, India, sitting against an ochre wall; the one in the middle looks through a blue Foldscope. November 2022.",
    },
    "arn-messager": {
      title: "mRNA vaccines",
      line: "An idea long ignored makes it possible to create COVID-19 vaccines in record time.",
      detail:
        "The Hungarian biochemist Katalin Karikó struggles for years to convince funders; with the immunologist Drew Weissman, she discovers in 2005 how to make messenger RNA well tolerated by the body. In December 2020, two vaccines based on this work are approved, and both researchers receive the 2023 Nobel Prize in Medicine.",
      photoAlt: "Katalin Karikó (centre, red scarf) and Drew Weissman (left, in profile) at a reception for Nobel laureates at the United States embassy in Stockholm, in December 2023.",
    },
    "vaccin-paludisme": {
      title: "A vaccine against malaria",
      line: "After 30 years of research, WHO recommends the first malaria vaccine for children.",
      detail:
        "Developed by the company GSK with the NGO PATH, the RTS,S vaccine was first given to more than 900,000 children in Ghana, Kenya and Malawi, thanks to those countries’ health ministries. It is a great hope for Africa, where more than 260,000 children under five die of malaria every year.",
      photoAlt: "A green poster in English, “Bring your child for malaria vaccination”, during the RTS,S vaccine pilot programme, in 2019; people are waiting on the right.",
    },
    antibiotiques: {
      title: "Resistant bacteria held in check",
      line: "Seen from 2046: resistant bacteria are still here, but better care for everyone has saved millions of lives.",
      steps: [
        "2024: a major study counts more than one million deaths a year, since 1990, caused by bacteria resistant to antibiotics.",
        "If severe infections are treated better and everyone has access to antibiotics, 92 million deaths could be avoided between 2025 and 2050.",
      ],
      who: "The GRAM research project, led by the IHME institute (University of Washington), in The Lancet. Without these efforts, it instead forecasts nearly 2 million deaths a year in 2050.",
    },
    "fin-paludisme": {
      title: "The end of malaria",
      line: "Seen from 2046: malaria survives only in a few regions, and its complete disappearance is in sight.",
      steps: [
        "2019: 41 experts brought together by The Lancet judge eradication possible, with 2 billion dollars more each year.",
        "If the money follows and resistant parasites and mosquitoes are overcome, malaria could disappear by around 2050.",
      ],
      who: "The Lancet Commission on Malaria Eradication, with the University of California, San Francisco. A disputed forecast: the same year, WHO experts judged eradication very unlikely with current tools.",
    },
  },
} satisfies MedicineText;

export default en;
