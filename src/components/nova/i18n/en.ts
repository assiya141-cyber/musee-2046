import type { NovaTexts } from "./types";

export const en = {
  label: "NOVA, your museum guide",
  role: "Museum 2046 guide",
  greet: "Say hello to NOVA and hear her message again",
  open: "Open NOVA, your guide",
  minimise: "Minimise NOVA",

  welcome: {
    title: "Hello, I’m NOVA",
    lines: ["I’ll take you through the discoveries and inventions from 2006 to 2046."],
    question: "Where would you like to start?",
  },
  again: {
    title: "Here I am again!",
    question: "Where shall we go now?",
  },

  actions: {
    explore: "Explore the museum",
    tour: "Guided tour",
    choose: "Choose a hall",
    back: "Back",
    enter: "Enter the hall",
    otherHall: "Another hall",
    discover: "What you’ll discover",
    readText: "Read the text version",
    previous: "Previous hall",
    next: "Next hall",
    finish: "End the tour",
    quitTour: "Leave the tour",
    toRotunda: "Back to the main hall",
  },

  explore: {
    title: "Explore the museum",
    lines: [
      "The museum’s six halls surround you: each lit display is the entrance to one of them.",
      "Drag to look around, or use the arrow keys.",
      "Touch a display to enter its hall. Every hall also has a text version, to read or to listen to.",
    ],
  },
  choose: {
    title: "Choose a hall",
    text: "Which hall would you like to discover?",
    listLabel: "The six halls",
    here: "You are here",
  },

  hallNumber: (n) => `Hall ${String(n).padStart(2, "0")}`,
  present: {
    lead: "Excellent choice!",
  },
  inside: {
    eyebrow: "You are here",
    lead: "Welcome! Here is what this hall tells you.",
  },
  discover: {
    title: "What you’ll discover",
    exhibits: (n) =>
      n === 1
        ? "This hall presents one exhibition. Choose it to read it:"
        : `This hall presents ${n} exhibitions. Choose the one you’d like to read:`,
    listLabel: "The exhibitions of this hall",
    translating:
      "The texts of this hall are still being translated. You can already read them in French in the text version.",
    preparing: "The detailed exhibitions of this hall are being prepared. Meanwhile, here are its main themes:",
  },

  tour: {
    eyebrow: "Guided tour",
    step: (i, n) => `Step ${i} of ${n}`,
    end: {
      title: "You have visited all six halls!",
      lines: ["Thank you for following me.", "Come back to any hall whenever you like: I’ll be there to guide you."],
    },
  },

  voice: {
    lang: "en-GB",
    listen: "Listen",
    stop: "Stop reading",
    unavailable: "NOVA’s voice is not available in this language on this device.",
  },
} satisfies NovaTexts;
