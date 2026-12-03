import type { VisiteText } from "./types";

const en = {
  meta: {
    title: "Guided tour",
    description: "A guided tour of the museum: the rotunda, then the five halls, piece by piece, read aloud if you wish.",
  },
  title: "Guided tour",
  rotunda: {
    title: "Welcome to the rotunda",
    text: "You are back from 2046 and your memories are already fading. This tour takes you through the museum's five halls, piece by piece: on the left, real achievements from 2006 to 2026; on the right, memories of the future. Each memory you see again is restored.",
  },
  controls: {
    label: "Tour controls",
    play: "Play",
    pause: "Pause",
    previous: "Previous",
    next: "Next",
    sound: "Read aloud",
    step: "Step {n} of {total}",
    shortcut: "G key: play or pause",
  },
  live: "Step {n} of {total}: {title}",
  end: "End of the tour. You have seen everything again: now it is up to you to build 2046.",
} satisfies VisiteText;

export default en;
