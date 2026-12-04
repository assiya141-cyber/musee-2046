import type { SimpleText } from "./types";

const en = {
  meta: {
    title: "Accessible version",
    description: "The whole museum in plain text: the six halls, the thirty-six pieces, their years and their sources.",
  },
  title: "The museum, accessible version",
  intro: [
    "By typing anything at all into the prompt of an obscure AI, you were thrown twenty years into the future, to 2046. There you saw what humanity achieved, despite events that were sometimes terrible. Then you came back to 2026, and your memories of the future are already fading.",
    "This museum gathers thirty-six achievements, in six halls. In each hall, three archive pieces tell of real achievements, from 2006 to 2026, with their source. Three memories of the future, from 2027 to 2046, are imagined: they are always marked as such.",
    "This page presents all of the museum's content, without 3D. It works with the keyboard and with a screen reader.",
  ],
  contents: "The six halls",
  enter3d: "Visit the {hall} in 3D",
  archive: "Archives (2006–2026): real achievements",
  futur: "Memories of the future (2027–2046): imagined achievements",
  in2046: "What it becomes in 2046 (imagined):",
  closing: {
    title: "Now it is up to you to build 2046",
    text: "These achievements were born of stubborn researchers, students, collectives and sometimes chance. The future you glimpsed does not exist yet: it starts with what you do tonight.",
    tour: "Start the guided tour",
    home: "Back to the homepage",
  },
} satisfies SimpleText;

export default en;
