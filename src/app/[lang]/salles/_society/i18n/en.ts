import type { SocietyText } from "./types";

const en = {
  intro: "Learning, helping each other, bearing witness, sharing: the ideas that changed the way we live together, and opened knowledge up to everyone.",
  sceneLabel:
    "Three rings of light in three dimensions, two golden and one icy blue, interlaced around a small golden sphere. They cross without ever coming apart, like different people brought together by a shared project.",
  guide: {
    intro: "Hello! I’ve just come back from 2046, and what struck me most there wasn’t the machines: it was the people. Ask me your questions before my memories fly away.",
    questions: [
      {
        q: "Why a room about society?",
        a: "Because the inventions that mattered most aren’t always objects. A map where anyone can bear witness, a phone that works as a bank, videos that work as a school: these are new ways of living together.",
      },
      {
        q: "Can a simple phone really change a life?",
        a: "In Kenya, yes! According to a study published in the journal Science in 2016, M-Pesa helped about 194,000 households escape extreme poverty, especially households headed by women. Not bad for a device we thought was made for text messages.",
      },
      {
        q: "In 2046, did everyone have the Internet?",
        a: "Almost, but it took time. In 2025, according to the ITU, 74% of humans were online, but only 23% in the poorest countries. As for the exact date the gap closed… my memories are getting blurry, sorry.",
      },
      {
        q: "And poverty, in 2046?",
        a: "I won’t lie to you: there were hard years. In 2026, the World Bank counts 811 million people in extreme poverty, and that rate hasn’t fallen since 2019. What helped, from what I saw: better-paid jobs, and school for everyone.",
      },
      {
        q: "Where should I start the visit?",
        a: "With Malala: her story is already in the showcase. Then click on the years of the timeline. And save the game for the end: you’ll see that reality is sometimes more surprising than the future.",
      },
    ],
  },
  game: [
    {
      statement: "A 17-year-old girl receives the Nobel Peace Prize for children’s right to education.",
      answer: "real",
      explain: "That’s Malala Yousafzai, in 2014; she shares the prize with Kailash Satyarthi of India.",
    },
    {
      statement: "In Kenya, paying by phone helps about 194,000 households escape extreme poverty.",
      answer: "real",
      explain: "That’s M-Pesa, launched in 2007; the effect was measured by Tavneet Suri and William Jack, in the journal Science, in 2016.",
    },
    {
      statement: "95% of humanity uses the Internet.",
      answer: "future",
      explain: "Not yet! In 2025, according to the ITU, 74% of humans are online; and the ITU does not expect the gap to close anytime soon.",
    },
    {
      statement: "Math videos made for some cousins become a free online school.",
      answer: "real",
      explain: "That’s Khan Academy: Salman Khan posted his first videos in 2006 and created the non-profit in 2008.",
    },
    {
      statement: "Extreme poverty is falling again around the world, thanks to better-paid jobs.",
      answer: "future",
      explain: "That’s a path suggested by the World Bank (2026), which warns that at the current pace there would be more very poor people in 2030.",
    },
  ],
  works: {
    khan: {
      title: "Khan Academy, the free online school",
      line: "Salman Khan posts math lessons on YouTube to help his cousins, and millions of students start watching them.",
      detail:
        "These home-made videos had a “very personal” feel, he says. In 2008, he created the non-profit Khan Academy, which offers free lessons to all: in 2016, more than 150 million people downloaded its videos.",
      photoAlt: "Salman Khan, founder of Khan Academy, on stage at the TED conference in March 2011.",
    },
    mpesa: {
      title: "M-Pesa, money by phone",
      line: "In Kenya, a simple mobile phone lets people store and send money.",
      detail:
        "More than 120,000 shopkeepers, the “agents”, handle deposits and withdrawals across the country. In 2016, economists Tavneet Suri and William Jack showed in the journal Science that the service helped about 2% of Kenyan households escape extreme poverty, especially households headed by women.",
      photoAlt: "A customer at the colourful shop of an M-Pesa agent in Nairobi, Kenya, in 2016: this is where people deposit and withdraw money.",
    },
    ushahidi: {
      title: "Ushahidi, the witnesses’ map",
      line: "In early 2008, in Kenya, an online map lets anyone report the violence that follows the election.",
      detail:
        "Lawyer and blogger Ory Okolloh puts out a call online; with Juliana Rotich, David Kobia and Erik Hersman, the site is ready within days. Ushahidi, “testimony” in Swahili, was later used all over the world, for example in Haiti after the 2010 earthquake, to find survivors.",
      photoAlt: "Ory Okolloh, co-founder of Ushahidi, smiling, next to a microphone, in September 2006.",
    },
    malala: {
      title: "Malala and the right to go to school",
      line: "At 17, Malala Yousafzai receives the Nobel Peace Prize for every child’s right to education.",
      detail:
        "In the Swat Valley, in Pakistan, where girls’ schools are being burned down, she describes life under the Taliban in a diary published in 2009 by BBC Urdu. In 2012, a Taliban gunman shoots her on a school bus; she survives, speaks at the UN on her 16th birthday, and becomes a symbol of girls’ right to go to school.",
      photoAlt: "Black-and-white portrait of Malala Yousafzai at the European Parliament in Strasbourg, in November 2013.",
    },
    internet: {
      title: "Almost everyone online",
      line: "Seen from 2046: almost all of humanity uses the Internet, even in the poorest countries.",
      steps: [
        "2025: 74% of humans, about 6 billion people, are online, but only 23% in low-income countries.",
        "If progress continues, access would become almost universal, first in rich countries, then elsewhere.",
      ],
      who: "The figures come from the International Telecommunication Union (ITU), the UN agency for digital technology. It warns that the gap will not close anytime soon in the least developed countries: the year 2038 remains a hypothesis.",
    },
    pauvrete: {
      title: "Extreme poverty falls again",
      line: "Seen from 2046: extreme poverty is falling again, thanks to better-paid jobs where the poorest people live.",
      steps: [
        "2026: 811 million people, about 1 in 10, live on less than 3 dollars a day; that rate hasn’t fallen since 2019.",
        "If poor workers’ earnings rose, extreme poverty could fall by nearly half.",
      ],
      who: "The World Bank, in its 2026 report. It also warns that at the current pace, there would be more extremely poor people in 2030 than today: this future is far from certain.",
    },
  },
} satisfies SocietyText;

export default en;
