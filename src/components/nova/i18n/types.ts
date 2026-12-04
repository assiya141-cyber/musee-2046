import type { HallId } from "@/i18n/types";

/**
 * NOVA's own texts (kept apart from the shared dictionaries). Loaded in the
 * browser by NOVA herself (novaTexts[locale]), so they may hold functions.
 * What she says about each hall and piece comes from the team's texts, never from here.
 */
export type NovaTexts = {
  /** Accessible name of her panel. */
  label: string;
  /** Under her name, in the panel: what she is. */
  role: string;
  /** Name of the button over NOVA herself while her panel is open: she waves and says it again. */
  greet: string;
  /** The button that opens her panel (NOVA herself, or her small round button). */
  open: string;
  close: string;

  /** First visit to the main hall: who she is, and three ways to start. */
  welcome: { title: string; lines: string[]; question: string };
  /** Back in the main hall later in the visit (no second introduction). */
  again: { title: string; question: string };

  /** The choices she offers. */
  actions: {
    explore: string;
    tour: string;
    choose: string;
    back: string;
    enter: string;
    otherHall: string;
    discover: string;
    readText: string;
    memories: string;
    previous: string;
    next: string;
  };

  /** "Explore the museum": how to move around the main hall. */
  explore: { title: string; lines: string[] };
  /** "Choose a hall": the list of the six halls. */
  choose: { title: string; text: string; listLabel: string; here: string };

  /** "Hall 03": hall numbers stay in Western digits. */
  hallNumber: (n: number) => string;
  /** Presenting a hall from the main hall. */
  present: { lead: string };
  /** In the hall itself. */
  inside: { eyebrow: string; lead: string };
  /** "What you will discover here": the exhibitions of a room, or the pieces of a gallery. */
  discover: {
    title: string;
    exhibits: (n: number) => string;
    listLabel: string;
    translating: string;
    preparing: string;
    /** In a gallery: its pieces, which she walks the visitor to. */
    pieces: (n: number) => string;
    piecesLabel: string;
  };

  /** The memories of the future (the team's counter, read only). */
  memories: {
    title: string;
    /** "3 memories restored out of 15". */
    count: (n: number, total: number) => string;
    /** "In this hall: 1 out of 3". */
    here: (n: number, total: number) => string;
    how: string;
    done: string;
  };

  /** Questions to her local AI (Ollama): offered only when it is running. */
  ask: {
    /** The button in her top line, and the scene's title. */
    open: string;
    title: string;
    intro: string;
    /** The field's visible label, its hint, and the send button. */
    label: string;
    placeholder: string;
    send: string;
    thinking: string;
    /** Shown under each answer: who wrote it, and from what. */
    note: string;
    /** When the question is not about the museum: a fixed sentence (the model's words are not shown). */
    unknown: string;
    error: string;
  };

  /** At a hall's door (hall-entry/entry-veil.tsx): her name as written, and her line for each hall. */
  threshold: {
    name: string;
    halls: Record<HallId, string>;
  };
  /** Her voice (the browser's speech synthesis). */
  voice: {
    /** BCP 47 language of the voice to look for. */
    lang: string;
    listen: string;
    stop: string;
    /** Shown when no voice on this device can speak the language. */
    unavailable: string;
  };
};
