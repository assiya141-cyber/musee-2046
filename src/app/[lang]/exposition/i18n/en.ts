import type { ExpoTexts } from "./types";

const en = {
  meta: {
    title: "Temporary exhibition: 20 years of the Nuit de l’Info",
    description:
      "An exhibition that lasts a single night, from 3 to 4 December 2026: twenty editions of the Nuit de l’Info, from 202 participants in 2007 to thousands today.",
  },
  navLabel: "Temporary exhibition",
  banner: {
    label: "Temporary exhibition",
    onlyOneNight: "One night only",
    from: "From",
    to: "to",
    permanentNote: "The museum’s halls are permanent. This exhibition closes in the early morning.",
  },
  eyebrow: "2007–2026 · Twentieth edition",
  title: "20 years of the Nuit de l’Info",
  intro:
    "Every year, in early December, students have one night to build an application and take on challenges. This exhibition traces the twenty editions of this adventure, from the first to the one you are living now.",
  founders:
    "It all began in 2007, on the initiative of a group of teachers from Mulhouse and Sophia Antipolis, around Pierre-Alain Muller, Sébastien Mosser and Mireille Blay-Fornarino. In the first year, 202 students took part. Today, there are thousands.",
  figures: {
    heading: "In figures",
    firstParticipants: "participants in 2007",
    latestParticipants: "participants in 2025",
    latestSchools: "schools in 2025",
    editions: "editions, including 2026",
  },
  timeline: {
    heading: "Timeline of the editions",
    intro: "For each year: the subject in plain words, then its official title (in French), as it appears on the Nuit de l’Info website.",
    eras: {
      beginnings: {
        title: "The early years (2007–2013)",
        text: "Social networks, recycling, car-sharing, heritage: the Nuit finds its formula.",
      },
      humanist: {
        title: "A more humanist Nuit (2014–2025)",
        text: "“Since 2014, the Nuit has aimed to be even more humanist”: emergencies, refugees, student poverty, climate.",
      },
    },
    edition: {
      word: "edition",
      suffix: (n) => {
        if (n % 100 >= 11 && n % 100 <= 13) return "th";
        return ({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ?? "th";
      },
      superscript: false,
      wordFirst: false,
    },
    participants: (n) => `${n} participants`,
    officialTitle: "Official title",
    officialSlogan: "Official slogan",
    source: "Source",
    pandemic: "Held remotely, during the Covid-19 pandemic.",
    summaries: {
      2009: "Recycling computer equipment through a social network.",
      2010: "Organising car-sharing among students of the same university.",
      2011: "Social networks.",
      2012: "Promoting French cultural heritage.",
      2013: "A shop designed by and for its customers.",
      2014: "Putting computing at the service of humanity.",
      2015: "Social networks in emergency situations.",
      2016: "Helping refugees.",
      2017: "On the way to the party.",
      2018: "Assisting an explorer in extreme conditions.",
      2019: "Giving students facing poverty more power to act.",
      2020: "Tracking surfers’ activity and their environment.",
      2021: "Computing to help tell the history of sea rescues.",
      2022: "Health prevention through play.",
      2023: "Climate change: sorting fact from fiction.",
      2024: "What if the ocean were a human body?",
      2025: "The subject of this edition is not given on the official page.",
    },
  },
  tonight: {
    heading: "Twentieth edition",
    title: "2026: this museum was born tonight",
    text: "The subject of the twentieth edition: imagine the museum of humanity’s achievements, between 2006 and 2046.",
  },
  sources: {
    heading: "Sources",
    intro: "Each year in the timeline links to its official page. The general information comes from these documents:",
    bulletin: "“La Nuit de l’info, le plus fun serious-game regroupant des milliers d’étudiants”, 1024, bulletin of the Société informatique de France, no. 15, April 2020",
    index: "Nuit de l’Info, “Éditions précédentes” (past editions)",
    pandemic:
      "“La Nuit de l’info pendant une pandémie…” (the Nuit de l’Info during a pandemic), the Nuit de l’Info committee, 1024, bulletin of the Société informatique de France, no. 17, April 2021",
    newTab: "(opens in a new tab)",
    inFrench: "in French",
  },
  tunnel: {
    scroll: "Scroll to enter the tunnel",
    skip: "Skip the tunnel and go to the timeline",
    sceneLabel:
      "The tunnel of time: a dark corridor lined with 19 columns of light, one for each edition from 2007 to 2025. Their height shows the number of participants: from 202 in 2007 to 6,177 in 2025, with a dip in 2020 (1,308). At the end of the corridor, a glowing portal: 2026, the twentieth edition.",
    legend: "Column height: number of participants",
    listLabel: "The editions, year by year",
    seeInTimeline: "See in the timeline",
    announce: "{year}, {edition}: {participants}.",
    portalEyebrow: "2026 · Twentieth edition",
  },
  outro: {
    heading: "The visit continues",
    text: "Twenty years of sleepless nights, challenges and mutual help. And the next idea that changes everything could be born tonight.",
    avenir: "End the visit: build the future",
    insolite: "See the Unusual collection",
    collections: "Explore the halls",
  },
} satisfies ExpoTexts;

export default en;
