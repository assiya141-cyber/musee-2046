import type { IaText } from "./types";

const en = {
  intro: "How machines learn to recognise, translate and reason, and what it changes for us.",
  sceneLabel:
    "A glowing three-dimensional neural network: golden points arranged in layers, linked by threads of light. Each layer passes a signal to the next, as in an AI that is learning.",
  guide: {
    intro: "Hello! I’ve just come back from 2046 — sorry about the twenty-year jet lag. Ask me a question while my memories still hold.",
    questions: [
      {
        q: "So what is AI?",
        a: "To me, it’s a very gifted apprentice: you show it millions of examples, and it ends up recognising images, translating or answering. Where I come from, it sits in the toolbox, between the hammer and the pen… but what a tool!",
      },
      {
        q: "How does an AI learn?",
        a: "By making mistakes, just like us! Each time it gets something wrong, it adjusts its settings a little. AlexNet already had 60 million of them in 2012. How many in 2046? I knew… and forgot on the way back.",
      },
      {
        q: "Will AI take my future job?",
        a: "Let me reassure you a little: according to the International Labour Organization, one job in four is exposed to generative AI, but the most likely outcome is that it changes. The people I met in 2046 had mostly learned to work with it.",
      },
      {
        q: "So what was 2046 like?",
        a: "Not perfect, I won’t lie: there were crises, and some fierce debates about AI. But I saw people using it to heal, learn, repair… The rest is getting blurry. My memories are already fading.",
      },
      {
        q: "Where should I start?",
        a: "With AlphaGo, my favourite match: it’s already in the showcase. Then click the years on the timeline. And save some energy for the game at the end — even I got it wrong.",
      },
    ],
  },
  game: [
    {
      statement: "An AI beats one of the world’s best Go players, four games to one.",
      answer: "real",
      explain: "That’s AlphaGo versus Lee Sedol, in Seoul, in March 2016.",
    },
    {
      statement: "AIs run projects lasting several weeks on their own, with humans watching over them.",
      answer: "future",
      explain: "It’s a forecast: METR researchers consider it if the trend measured in 2025 continues.",
    },
    {
      statement: "An AI predicts the shape of over 200 million proteins.",
      answer: "real",
      explain: "That’s AlphaFold: the structures are freely available, and the work received the 2024 Nobel Prize in Chemistry.",
    },
    {
      statement: "A chat assistant reaches 100 million users in two months.",
      answer: "real",
      explain: "That’s ChatGPT, between late November 2022 and January 2023, according to Similarweb.",
    },
    {
      statement: "Most jobs exposed to AI have changed, without disappearing.",
      answer: "future",
      explain: "Not yet! In 2025, the ILO found that one job in four is exposed; the transformation itself is a forecast.",
    },
  ],
  chatgptBars: {
    title: "Months to reach 100 million users",
    chatgpt: "ChatGPT · 2 months",
    tiktok: "TikTok · 9 months",
    instagram: "Instagram · 30 months",
  },
  works: {
    alexnet: {
      title: "AlexNet learns to see",
      line: "Three Toronto researchers train a very large neural network to recognise images.",
      detail:
        "Their network has 60 million parameters and 500,000 neurons, arranged in successive layers. This work revived “deep learning”, the method behind much of today’s AI.",
      photoAlt: "Geoffrey Hinton, one of AlexNet’s three authors, during Nobel Prize week in Stockholm in 2024.",
    },
    alphago: {
      title: "AlphaGo versus Lee Sedol",
      line: "An AI beats one of the world’s best Go players, four games to one.",
      detail:
        "The match was played in Seoul in March 2016 and followed by over 200 million people. AlphaGo’s highly unexpected 37th move became famous, and Lee Sedol won the fourth game.",
      photoAlt: "Lee Sedol, South Korean Go player, smiling, in 2016.",
    },
    alphafold: {
      title: "AlphaFold and proteins",
      line: "An AI predicts the shape of proteins, one of biology’s great puzzles.",
      detail:
        "In 2020, AlphaFold 2 won the international CASP14 competition by a very wide margin. Over 200 million structures are freely available, and the work received the 2024 Nobel Prize in Chemistry.",
      photoAlt: "Demis Hassabis and John Jumper at the Nobel Prize press conference in Stockholm, December 2024.",
    },
    chatgpt: {
      title: "ChatGPT for everyone",
      line: "In late 2022, a chat assistant grows faster than anything seen before on the web.",
      detail:
        "Launched in late November 2022, it had 100 million monthly users by January 2023, according to Similarweb. TikTok had taken nine months, and Instagram two and a half years.",
      photoAlt: "Sam Altman (centre) and Ilya Sutskever (right), of OpenAI, on stage at Tel Aviv University in June 2023.",
    },
    agents: {
      title: "Autonomous agents",
      line: "Seen from 2046: AIs carry out tasks lasting several days on their own, with humans watching over them.",
      steps: [
        "2025: researchers measure that the length of tasks AIs complete has doubled roughly every 7 months since 2019.",
        "If the trend continues, those tasks grow from a few hours to days, then to weeks.",
      ],
      who: "Researchers at METR, an independent organisation that evaluates AI. They stress that this “if” remains uncertain.",
    },
    travail: {
      title: "Work transformed",
      line: "Seen from 2046: AI has changed most jobs, without making work disappear.",
      steps: [
        "2025: one job in four worldwide is exposed to generative AI, and one in three in high-income countries.",
        "Then most of those jobs are transformed rather than replaced; women are more exposed.",
      ],
      who: "The International Labour Organization (UN), with the Polish research institute NASK.",
    },
  },
} satisfies IaText;

export default en;
