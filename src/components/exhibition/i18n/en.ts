import type { ExhibitionUiTexts } from "./types";

export const en = {
  hallLabel: (n) => `Hall ${n}`,
  lead: "Four exhibitions about real advances, told with the people who made them possible.",
  tocLabel: "Exhibitions in this hall",
  backToMuseum: "Back to the museum",
  sections: {
    established: "What is established",
    people: "People and institutions",
    timeline: "Key dates",
    date: "Date",
    event: "Event",
    kinds: "Discovery, invention, innovation",
    meaning: "What it means",
    nuances: "Nuances",
    sources: (count) => `Sources (${count})`,
  },
  newTab: "(opens in a new tab)",
  pending: {
    title: "Translation in progress",
    text: "The texts of this hall are currently available in French only.",
    readInFrench: "Read this hall in French",
  },
  room: {
    sceneLabel: (hall) => `${hall}, in 3D. The full content is in the accessible text version, further down this page.`,
    backToHall: "Back to the main hall",
    textVersion: "Accessible text version",
    textLead: "Every exhibition of this hall as text, readable with a keyboard and a screen reader.",
    backToRoom: "Back to the 3D hall",
    preparing: {
      title: "Hall in preparation",
      text: "The exhibitions of this hall are being written and checked.",
    },
  },
  steles: {
    label: "The hall’s four steles",
    discover: "Discover",
    close: "Close",
    inFrench: "Translation in progress: text in French",
  },
} satisfies ExhibitionUiTexts;
