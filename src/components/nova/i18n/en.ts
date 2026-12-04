import type { NovaTexts } from "./types";

export const en = {
  label: "NOVA, your museum guide",
  role: "Museum 2046 guide",
  greet: "Say hello to NOVA and hear her message again",
  open: "Open NOVA, your guide",
  close: "Close NOVA’s panel",

  welcome: {
    title: "Hello, I’m NOVA",
    lines: [
      "Behind each display is a hall: on the left, the real achievements of 2006 to 2026; on the right, the memories you brought back from 2046.",
    ],
    question: "Choose a hall, and save your memories before they fade!",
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
    memories: "My memories",
    previous: "Previous hall",
    next: "Next hall",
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
    pieces: (n) => `This hall shows ${n} pieces, from the oldest to the most recent. Choose one: I’ll take you to it.`,
    piecesLabel: "The pieces of this hall",
  },

  memories: {
    title: "Your memories of the future",
    count: (n, total) => (n === 1 ? `1 memory restored out of ${total}.` : `${n} memories restored out of ${total}.`),
    here: (n, total) => `In this hall: ${n} out of ${total}.`,
    how: "Open a piece marked “Memory of the future” to restore it.",
    done: "You have restored every memory of the future. Thank you!",
  },


  voice: {
    lang: "en-GB",
    listen: "Listen",
    stop: "Stop reading",
    unavailable: "NOVA’s voice is not available in this language on this device.",
  },
} satisfies NovaTexts;
