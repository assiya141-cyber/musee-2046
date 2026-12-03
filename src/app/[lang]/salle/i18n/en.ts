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
  },
  lens: {
    label: "Time Lens",
    hint: "Drag the lens over an archive piece to see what it becomes in 2046. With the keyboard: the arrow keys move it.",
    seen: "In the lens, {title} in 2046: {text}",
  },
} satisfies SalleText;

export default en;
