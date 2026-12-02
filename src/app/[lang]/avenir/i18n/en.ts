import type { AvenirTexts } from "./types";

const en = {
  meta: {
    title: "Building the future",
    description: "The end of the museum visit: seven concrete ways to start today, and a letter to write to 2046.",
  },
  navLabel: "Building the future",
  eyebrow: "End of the visit",
  title: "Building the future",
  story: [
    "We came back from 2046 with our heads full of images. Already, they are fading: names blur, dates slip away. But one thing remains clear.",
    "The future we glimpsed did not fall from the sky. It went through crises, some of them terrible. And each time, ordinary people (a schoolteacher, gamers, a beekeeper, a son worried about his mother) found, one idea after another, how to do better.",
    "This future is not written yet. It begins here, with you.",
  ],
  future: {
    label: "Memory of 2046 · imagined",
    text: "We saw summers that were too hot, flooded cities, difficult years. We also saw streets planted with trees, objects that people repair instead of throwing away, knowledge shared freely, and machines designed so that nobody is left behind. None of it was magic: it had all begun with small actions, in 2026.",
  },
  actions: {
    heading: "Seven ways to start today",
    intro: "All of them are free and open to everyone. Pick one, and start tonight.",
    groups: {
      learn: "Learn",
      participate: "Take part",
      create: "Create",
      local: "Act close to home",
    },
    items: {
      ai: {
        title: "Understand artificial intelligence",
        text: "A free online course from the University of Helsinki, to understand what AI is, with no programming needed. You go at your own pace.",
        link: "Elements of AI",
        language: "in English, French and other languages; no Arabic version found",
        museum: "the AI hall",
      },
      accessibility: {
        title: "Make the web accessible to everyone",
        text: "The basics of building websites that people with disabilities can use, explained by the W3C, the organisation that writes the rules of the web.",
        link: "W3C: accessibility fundamentals",
        language: "in French",
      },
      edraak: {
        title: "Learn in Arabic",
        text: "A platform of free online courses in Arabic, created on the initiative of the Queen Rania Foundation. Courses at every level, open to all Arabic speakers.",
        link: "Edraak (إدراك)",
        language: "in Arabic",
      },
      galaxy: {
        title: "Help astronomers",
        text: "Like Hanny van Arkel in 2007, classify real photos of galaxies to help research. No experience is needed.",
        link: "Galaxy Zoo",
        language: "in English",
        museum: "Hanny van Arkel’s label",
      },
      nuit: {
        title: "Take on the one-night challenge",
        text: "One night, one team, one application to build in response to a real social issue. The next edition is waiting for you.",
        link: "The Nuit de l’Info",
        language: "in French",
        museum: "the Temporary exhibition",
      },
      osm: {
        title: "Map your neighbourhood",
        text: "Add what is missing near you to a free, collaborative map: access ramps, drinking fountains, cycle lanes.",
        link: "OpenStreetMap: beginners’ guide",
        language: "in French",
      },
      repair: {
        title: "Repairing is also inventing the future",
        text: "In a Repair Café, volunteers help you fix your broken things. The official map shows you the nearest one.",
        link: "Find a Repair Café",
        language: "in English",
        museum: "the label of the caterpillar and the plastic",
      },
    },
    inMuseum: "In the museum:",
    newTab: "(opens in a new tab)",
  },
  letter: {
    heading: "My letter to 2046",
    intro: "Write down an idea for the future. Keep it, print it, read it again in twenty years.",
    promptsLabel: "To help you",
    prompts: ["What would you like to see in 2046?", "What small step can you take this year?", "With whom?"],
    ideaLabel: "My idea for 2046",
    ideaHint: "Required. You can write in the language of your choice.",
    counter: "{count} / {max} characters",
    signatureLabel: "Signature (optional)",
    signatureHint: "A first name or a nickname.",
    download: "Download my letter",
    print: "Print my letter",
    privacy: "Nothing is sent or saved: your letter stays on your device. If you leave the page, it disappears.",
    emptyError: "First, write your idea for 2046.",
    downloaded: "Your letter has been downloaded.",
    fileName: "letter-to-2046.txt",
    letterTitle: "My letter to 2046",
    writtenOn: "Written on",
  },
  outro: {
    heading: "Thank you for your visit",
    text: "Our memories of 2046 will fade. What you do tomorrow will remain.",
    restart: "Start the visit again",
    collections: "Explore the halls",
    insolite: "Unusual collection",
    exposition: "Temporary exhibition",
  },
} satisfies AvenirTexts;

export default en;
