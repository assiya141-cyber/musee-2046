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
  threshold: {
    name: "NOVA",
    halls: {
      ai: "Here, machines learned to see and to understand. Your memories of 2046 are still here, half faded.",
      space: "Here, humanity looked further than ever. Follow the years up to the stars of 2046.",
      medicine: "Here, twenty years of discoveries saved lives. Some of your visions of 2046 are still hidden here.",
      environment: "Here, facing the climate crisis, women and men found solutions. See where they lead.",
      "future-inventions": "Here, passionate groups invented with almost nothing. See what their ideas became.",
      humanity: "Here, the finest achievements are human gestures. Save the last memories before they fade.",
    },
  },
  voice: {
    lang: "en-GB",
    enable: "Turn on NOVA’s voice",
    mute: "Mute NOVA’s voice",
    unmute: "Unmute NOVA’s voice",
    unavailable: "NOVA’s voice is not available in this language on this device.",
  },
} satisfies NovaTexts;
