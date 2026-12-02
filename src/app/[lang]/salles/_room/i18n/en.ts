import type { CommonText } from "./types";

const en = {
  languageLabel: "Page language",
  badges: { real: "True story", future: "Memory from the future" },
  scene: {
    heading: "The hall’s object in 3D",
    hint: "Turn it with your mouse, your finger or the buttons.",
    rotateLeft: "Turn left",
    rotateRight: "Turn right",
  },
  exhibition: {
    heading: "From 2006 to 2046",
    intro: "Pick a year: the showcase tells its story. Memories from the future turn over.",
    timelineLabel: "Timeline of the exhibits, from 2006 to 2046",
    today: "Today · 2026",
    showcase: "Showcase",
    source: "Source:",
    photo: "Photo:",
    flip: "Turn the memory over",
    flipBack: "Go back",
    steps: "How we got there",
    who: "Who forecasts it",
    certainty: "Certainty:",
    levels: { probable: "probable", possible: "possible", speculative: "speculative" },
  },
  guide: { heading: "Lumen, a traveller back from 2046" },
  game: {
    heading: "Real or future?",
    intro: "Five cards. For each one, guess: has it already happened, or is it a memory from the future?",
    card: "Card",
    of: "of",
    real: "Real",
    future: "Future",
    right: "Well spotted!",
    wrong: "Missed!",
    next: "Next card",
    finish: "See my score",
    score: "Your score:",
    verdicts: [
      "The future played tricks on you: take another tour of the hall!",
      "Very good: you can already read the future… almost.",
      "Perfect! Lumen wonders whether you, too, are back from 2046.",
    ],
    replay: "Play again",
  },
  sources: {
    heading: "Sources",
    intro: "All these pages were consulted on 2 December 2026. The hall’s texts summarise them in our own words.",
    works: "Exhibits",
    photos: "Photos (Wikimedia Commons, resized)",
    illustrations: "3D objects and illustrations of the memories from the future: original works by Museum 2046.",
  },
} satisfies CommonText;

export default en;
