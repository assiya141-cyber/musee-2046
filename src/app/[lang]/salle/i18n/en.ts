import type { SalleText } from "./types";

const en = {
  meta: {
    title: "{hall}",
    description: "A 3D corridor: on the left, real achievements from 2006 to 2026; on the right, memories of the future, up to 2046.",
  },
  fields: {
    ai: "Artificial intelligence",
    space: "Space",
    medicine: "Medicine",
    environment: "Environment",
    future: "Inventions",
    humanity: "Humanity and society",
  },
  tags: { archive: "Archive", futur: "Memory of the future" },
  sceneLabel:
    "The hall's corridor in 3D. On the left wall, three archive pieces, from 2006 to 2026; on the right wall, three memories of the future, from 2027 to 2046. A centrepiece turns under a glass dome.",
  intro: "Scroll to move through time: the past on the left, the future on the right.",
  piecesLabel: "The six pieces of the hall",
  pieceAction: "{year}, {title}, {tag}. Open the card",
  live: "{hall}, {year}",
  back: "Back to the rotunda",
  otherHalls: "The other halls",
  entrance: {
    rank: "Hall {n} of {total}",
    story: {
      ai: "A huge bank of images, neural networks that learn to see, an AI that predicts the shape of proteins: in fifteen years, machines learned to learn. In 2046 you saw what came next; only fragments of it remain.",
      space: "A robot landing on a comet, the ripples of space-time finally heard, the first picture of a black hole: humanity looked further than ever. In 2046 you saw the rest of the journey; only fragments of it remain.",
      medicine: "Cells made young again, scissors to repair DNA, vaccines designed in a few months: twenty years of discoveries that save lives. In 2046 you saw what came next; only fragments of it remain.",
      environment: "A new material to catch sunlight, an agreement signed by almost every country, a bacterium that eats plastic: in the face of the climate crisis, solutions. In 2046 you saw where they lead; only fragments of it remain.",
      future: "A night of challenges between students, a computer for a few dozen euros, hands 3D-printed by volunteers: inventions born of passionate groups. In 2046 you saw what they became; only fragments of it remain.",
      humanity: "Lessons filmed for a cousin, manuscripts saved from war by boat, strangers lending their eyes: achievements that are first of all human gestures. In 2046 you saw what they became; only fragments of it remain.",
    },
    memories: "Memories of the future saved here: {n} of {total}",
    start: "Enter the hall",
    howLabel: "How to visit",
    how: [
      "Scroll: you move from 2006 to 2046.",
      "On the left, real archive pieces; on the right, memories of the future to save.",
      "Drag the Time Lens over an archive piece to see it in 2046.",
    ],
    howNoLens: "Open an archive piece and choose “See in 2046”.",
    keyboard: "With a keyboard: Tab goes from piece to piece, Enter opens its card.",
    simple: "Accessible version",
    texts: "Read the hall's exhibitions as text",
  },
  exit: {
    eyebrow: "End of the hall",
    title: "Here you are in 2046.",
    left: "Memories still faded in this hall: {n} of {total}. Walk back down the corridor and open them.",
    done: "Every memory in this hall is saved. It will not fade again.",
    next: "Next hall: {hall}",
    future: "Build the future",
  },
  card: {
    why: "Why it matters",
    listen: "Listen",
    stop: "Stop reading",
    see2046: "See in 2046",
    seeToday: "Back to today",
    close: "Close the card",
    source: "Source:",
    future: "Seen in 2046",
    restored: "Memory restored: {title}. {n} of {total}.",
    image: "Illustration: {title}, {year}",
    aiImage: "AI-generated illustration",
  },
  lens: {
    label: "Time Lens",
    hint: "Drag the lens over an archive piece to see what it becomes in 2046. With the keyboard: the arrow keys move it.",
    seen: "In the lens, {title} in 2046: {text}",
  },
} satisfies SalleText;

export default en;
