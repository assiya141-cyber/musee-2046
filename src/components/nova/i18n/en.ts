import type { NovaTexts } from "./types";

export const en = {
  greet: "Say hello to NOVA, your museum guide",
  welcome: {
    title: "Welcome to Museum 2046!",
    lines: [
      "I am NOVA, your guide.",
      "Behind each display is a hall: on the left, the real achievements of 2006 to 2026; on the right, the memories you brought back from 2046.",
    ],
    question: "Choose a hall, and save your memories before they fade!",
    label: "NOVA’s welcome message",
    close: "Close NOVA’s message",
  },
  voice: {
    lang: "en-GB",
    enable: "Turn on NOVA’s voice",
    mute: "Mute NOVA’s voice",
    unmute: "Unmute NOVA’s voice",
    unavailable: "NOVA’s voice is not available in this language on this device.",
  },
} satisfies NovaTexts;
