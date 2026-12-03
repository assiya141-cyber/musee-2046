/**
 * NOVA's own texts (kept apart from the shared dictionaries). Loaded in the
 * browser by NOVA herself (novaTexts[locale]), so they may hold functions.
 * What she says about each hall comes from the shared dictionary, never from here.
 */
export type NovaTexts = {
  /** Accessible name of her panel. */
  label: string;
  /** Under her name, in the panel: what she is. */
  role: string;
  /** Name of the button over NOVA herself: greeting her makes her wave and repeat what she said. */
  greet: string;
  /** The small button that brings her back once minimised. */
  open: string;
  minimise: string;

  /** First visit to the rotunda: who she is, and three ways to start. */
  welcome: { title: string; lines: string[]; question: string };
  /** Back in the rotunda later in the visit (no second introduction). */
  again: { title: string; question: string };

  /** The three ways to start, and the other choices she offers. */
  actions: {
    explore: string;
    tour: string;
    choose: string;
    back: string;
    enter: string;
    otherHall: string;
    discover: string;
    readText: string;
    previous: string;
    next: string;
    finish: string;
    quitTour: string;
    toRotunda: string;
  };

  /** "Explore the museum": how to move around the rotunda. */
  explore: { title: string; lines: string[] };
  /** "Choose a hall": the list of the six halls. */
  choose: { title: string; text: string; listLabel: string; here: string };

  /** "Hall 03": hall numbers stay in Western digits. */
  hallNumber: (n: number) => string;
  /** Presenting a hall from the rotunda. */
  present: { lead: string };
  /** In the hall's own room. */
  inside: { eyebrow: string; lead: string };
  /** "What you will discover here": the exhibitions of the hall. */
  discover: {
    title: string;
    exhibits: (n: number) => string;
    listLabel: string;
    translating: string;
    preparing: string;
  };

  /** NOVA's guided tour: the six halls, in order. */
  tour: {
    eyebrow: string;
    step: (i: number, n: number) => string;
    end: { title: string; lines: string[] };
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
