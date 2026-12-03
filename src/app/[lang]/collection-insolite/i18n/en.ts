import type { InsoliteTexts } from "./types";

const en = {
  meta: {
    title: "Unusual collection",
    description:
      "A caterpillar that makes holes in plastic, gamers who beat researchers, a helicopter on Mars: seven surprising and very real achievements, from 2007 to 2021.",
  },
  navLabel: "Unusual collection",
  simpleLink: "See the whole unusual collection",
  eyebrow: "Unusual collection · 2006–2026",
  title: "The cabinet of curiosities",
  intro:
    "A schoolteacher, online gamers, a beekeeper, a son worried about his mother… Great achievements are not always born in great laboratories. Here are seven true stories, chosen because they surprised us.",
  memory:
    "Our memories of 2046 are starting to fade. These ones we keep: they really happened, and they show that anyone can change the course of things.",
  legend: {
    kindLabel: "Type",
    originLabel: "Origin",
    kinds: {
      invention: "Invention",
      discovery: "Discovery",
      innovation: "Innovation",
    },
    kindHints: {
      invention: "An object or tool that did not exist before.",
      discovery: "Something that already existed, but that nobody had yet seen or understood.",
      innovation: "A new way of doing things that improves what already existed.",
    },
    origins: {
      chance: { name: "Happy accident", hint: "Nobody was looking for it, and yet." },
      madScientist: { name: "Slightly mad scientist", hint: "An idea that seemed impossible, or too simple." },
      collective: { name: "Passionate community", hint: "Thousands of people moving forward together." },
      team: { name: "Committed team", hint: "Years of work for a bold bet." },
      lepine: { name: "Lépine competition", hint: "France’s famous inventors’ competition." },
    },
    archiveTag: "Archive",
  },
  gallery: {
    heading: "The display case",
    yearLabel: "Year",
    placeLabel: "Place",
    surpriseLabel: "Why it is surprising",
    noteLabel: "Worth noting:",
    sourceLink: "See the sources",
    essentialLabel: "In short",
    readMore: "Read the full story",
    readLess: "Hide the story",
    listen: "Listen",
    stop: "Stop",
  },
  items: {
    voorwerp: {
      title: "Hanny’s object",
      short: "Hanny’s object",
      essential: "In 2007, a schoolteacher found an unknown cloud of gas in space by looking at photos on the Internet.",
      place: "The Netherlands, from a computer",
      story: [
        "In 2007, Hanny van Arkel, a Dutch schoolteacher, signs up as a volunteer on Galaxy Zoo, a website where the public helps astronomers classify photos of galaxies. In one of them, she notices a strange green blob that nobody can explain.",
        "Astronomers later understand that it is a cloud of gas lit up by the former quasar of a nearby galaxy, IC 2497. The object now bears her first name: “Hanny’s Voorwerp”.",
      ],
      surprise: "A teacher, without a telescope, showed astronomers a new kind of object in the sky.",
      sources: ["Wikipedia, “Hanny’s Voorwerp”", "NASA, “Hubble Zooms in on a Space Oddity”"],
    },
    foldit: {
      title: "The Foldit players",
      short: "Foldit",
      essential: "In 2011, players of a video game found the shape of a protein that researchers had been trying to find for more than ten years.",
      place: "University of Washington, Seattle, and the whole world",
      story: [
        "Foldit is an online game created at the University of Washington: players fold proteins in 3D, like a puzzle. In 2011, researchers give them a riddle: the shape of an enzyme from a monkey virus related to the AIDS virus, which they had failed to solve for more than ten years.",
        "In about three weeks, the players come up with a model accurate enough to solve the structure. The scientific paper lists the teams of players among its authors.",
      ],
      surprise: "Gamers, most of them with no training in biology, solved a problem that had stumped the specialists.",
      sources: ["University of Washington, “Gamers succeed where scientists fail”"],
    },
    steak: {
      title: "The first lab-grown burger",
      short: "The lab-grown burger",
      essential: "In 2013, a researcher let people taste the first steak made in a laboratory, without killing any animal.",
      place: "Maastricht (the Netherlands) and London",
      story: [
        "On 5 August 2013, in London, researcher Mark Post, from Maastricht University, holds a public tasting of a very unusual burger. Its meat is made of about 20,000 thin strands of muscle grown in a laboratory from cow cells, without slaughtering any animal.",
        "It cost about 250,000 euros to make, paid for by Sergey Brin, one of the founders of Google. The tasters found it a little bland, but the idea launched a new field of research.",
      ],
      surprise: "It is probably the most expensive burger in history, and it opens a path to feeding ourselves differently.",
      sources: ["The Irish Times, “€250,000 hamburger passes the taste test”", "NPR, “Long-Awaited Lab-Grown Burger Is Unveiled In London”"],
    },
    lepine: {
      title: "An app for diabetes treatment plans",
      short: "The Lépine contest app",
      essential: "In 2016, a man won the Lépine competition with an app that helps people with diabetes, like his mother.",
      place: "Landes, awarded in Paris",
      story: [
        "Benoît Mirambeau’s mother has diabetes. He notices that treatment instructions are sometimes misunderstood, which can lead to taking too much or too little insulin.",
        "So he creates an app that helps patients follow their treatment more precisely. In 2016, out of 556 inventions entered, it wins the grand prize of the Lépine competition.",
      ],
      surprise: "An invention born within a family, for a loved one, won France’s most famous inventors’ competition.",
      note: "In 2016, the app was not yet approved as a medical device.",
      sources: ["France Bleu, “Un Landais remporte le concours Lépine avec son application pour les diabétiques”", "Futura, “Concours Lépine 2016 : l’e-santé récompensée”"],
    },
    chenille: {
      title: "The caterpillar that makes holes in plastic",
      short: "The plastic-eating caterpillar",
      essential: "In 2017, a researcher found by chance caterpillars that can make holes in plastic and transform it.",
      place: "Spain and the United Kingdom",
      story: [
        "Federica Bertocchini, a researcher and amateur beekeeper, removes wax worms, caterpillars that damage honeycombs, from her hives. She puts them in a plastic bag… and soon finds the bag full of holes.",
        "With Paolo Bombelli and Christopher Howe, from the University of Cambridge, she measures that 100 caterpillars make a bag lose 92 milligrams in 12 hours. Their analyses show that the plastic is truly transformed, not just chewed.",
      ],
      surprise: "A beekeeping chore opened a new path against plastic pollution.",
      note: "According to the researcher herself, there is still a long way to go before this becomes a real recycling solution.",
      sources: ["University of Cambridge, “Caterpillar found to eat shopping bags”"],
    },
    paperfuge: {
      title: "The paper centrifuge",
      short: "The Paperfuge",
      essential: "In 2017, researchers invented a paper machine that costs 20 cents and helps to test blood.",
      place: "Stanford University, California",
      story: [
        "A centrifuge spins blood very fast to separate its parts; it is essential for diagnosing diseases, but it needs electricity and an expensive machine. Manu Prakash and Saad Bhamla take inspiration from a very old toy: a button spinning on a string.",
        "Their “Paperfuge”, made of paper, string and plastic, costs about 20 cents and can reach 125,000 revolutions per minute. It separates plasma from blood in less than a minute and a half, and helps detect malaria in 15 minutes.",
      ],
      surprise: "A children’s toy replaces a laboratory machine, with no electricity.",
      sources: ["Stanford University, “Inspired by a whirligig toy, Stanford bioengineers develop a 20-cent, hand-powered blood centrifuge”"],
    },
    ingenuity: {
      title: "Ingenuity, the Mars helicopter",
      short: "Ingenuity",
      essential: "In 2021, the small helicopter Ingenuity became the first machine with an engine to fly on another planet: Mars.",
      place: "NASA’s JPL laboratory, then Mars",
      story: [
        "On 19 April 2021, the small helicopter Ingenuity rises three metres above the ground of Mars and stays there for 30 seconds: it is the first powered, controlled flight on another planet. It carries a tiny piece of fabric from the wing of Flyer 1, the Wright brothers’ first aeroplane.",
        "The team planned at most five test flights in 30 days. Ingenuity completed 72, until January 2024.",
      ],
      surprise: "A piece of the very first aeroplane in history flew on another planet, more than a century later.",
      sources: ["NASA, “Ingenuity Mars Helicopter”", "NASA JPL, “Swatch of Wright Brothers Flyer 1 Attached to Mars Helicopter”"],
    },
  },
  story: {
    heading: "Seven true stories",
    chaptersLabel: "The seven stories, one by one",
    progress: "Story {n} of 7: {title}, {year}.",
  },
  cabinet: {
    explore: "Explore the 7 stories",
    scroll: "Scroll to explore",
    heading: "Choose a curiosity",
    hint: "Choose an object, in the scene or with the buttons below: it steps into the light and its label appears.",
    sceneLabel:
      "A room in half-light. In the centre, on a golden pedestal, an object from the collection turns slowly in a beam of light, in front of a thin golden ribbon. Behind it, six smaller objects wait in an arc.",
    listLabel: "The seven objects of the cabinet",
    inLight: "In the light",
    readCartel: "Read the full label",
    announce: "In the light: {title}, {year}.",
    objects: {
      voorwerp: "A spiral cloud of blue-green dots, next to a small golden galaxy.",
      foldit: "A golden protein chain, folded on itself like a puzzle.",
      steak: "A glass laboratory dish holding a patty made of thin stacked strips.",
      lepine: "A phone whose screen shows a golden drop, with a medal placed in front of it.",
      chenille: "A small caterpillar resting on a plastic film full of holes.",
      paperfuge: "A paper disc spinning very fast between two strings held by two handles.",
      ingenuity: "A small helicopter with two stacked rotors, carrying a tiny piece of fabric.",
    },
  },
  sources: {
    heading:"Sources",
    intro: "Everything in this hall is real. You can check it here.",
    newTab: "(opens in a new tab)",
    languages: { fr: "in French", en: "in English" },
  },
  outro: {
    heading: "The visit continues",
    text: "These stories prove that a good idea can come from anyone. What if the next one came from you?",
    exposition: "Next: the temporary exhibition",
    collections: "Explore the halls",
    home: "Back to the homepage",
  },
} satisfies InsoliteTexts;

export default en;
