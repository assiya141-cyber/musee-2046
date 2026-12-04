import type { SallesText } from "./types";

const en = {
  cardsLabel: "The six halls of the museum",
  hallLabel: "Hall",
  navLabel: "Browse the halls",
  previous: "Previous hall",
  next: "Next hall",
  backHome: "Back to home",

  salles: {
    ai: {
      title: "Artificial Intelligence Hall",
      intro: "How machines learn to recognise, translate and reason, and what it changes for us.",
    },
    space: {
      title: "Space & Discoveries Hall",
      intro: "From telescopes to distant probes: what space exploration teaches us about the Universe and about the Earth.",
    },
    medicine: {
      title: "Medicine & Technology Hall",
      intro: "The tools and discoveries that let us treat illness earlier, more precisely, and for more people.",
    },
    environment: {
      title: "Environment & Energy Hall",
      intro: "Understanding a changing climate, and the ideas that can power the world without exhausting it.",
    },
    "future-inventions": {
      title: "Future Inventions Hall",
      intro: "The prototypes and ideas that are already shaping our everyday life in 2046.",
    },
    society: {
      title: "Humanity & Society Hall",
      intro: "Learning, helping each other, bearing witness, sharing: the ideas that changed how we live together.",
    },
  },
} satisfies SallesText;

export default en;
