import type { NovaTexts } from "./types";

export const en = {
  greet: "Say hello to NOVA, your museum guide",
  welcome: {
    title: "Welcome to Museum 2046!",
    lines: [
      "I am NOVA, your guide.",
      "I will accompany you on a journey through the great discoveries and innovations from 2006 to 2046.",
    ],
    question: "Get ready to explore the future!",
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
