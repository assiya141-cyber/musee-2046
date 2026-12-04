/**
 * Shape every dictionary must satisfy. Each language file is checked
 * against it with `satisfies Dictionary`, so a missing or extra key is a
 * type error at build time, never a blank string on the page.
 */

/** The six thematic halls, in display order (also the order of the future guided tour). Also used as section ids (#hall-<id>). */
export const hallIds = ["ai", "space", "medicine", "environment", "future-inventions", "humanity"] as const;

export type HallId = (typeof hallIds)[number];

export type Hall = {
  title: string;
  /** One sentence: what the hall is about. */
  description: string;
  /** Three things a visitor will find there. */
  highlights: readonly [string, string, string];
};

export type Dictionary = {
  meta: {
    title: string;
    description: string;
  };
  skipLink: string;
  header: {
    /** Accessible name of the logo link. */
    homeLabel: string;
    navLabel: string;
    nav: {
      collections: string;
      about: string;
      visit: string;
      learn: string;
      /** Link to the Cyber Escape Challenge section (défi AMAN Technologies). */
      escape: string;
    };
    /** Items of the "Learn" dropdown (sections of the Learn part of the homepage). */
    learnItems: {
      method: string;
      credits: string;
    };
    /** First item of the "Collections" dropdown, above the five halls. */
    allHalls: string;
    languageLabel: string;
    cta: string;
    menuOpen: string;
    menuClose: string;
    /** The header's tools, on every page (reference/PROMPT-redesign.md, phases 5–6). */
    tools: {
      /** "Souvenirs restaurés": the memories of the future the visitor has restored. */
      memories: string;
      /** "{n} sur {total}". */
      memoriesValue: string;
      /** Link to /[lang]/simple. */
      accessible: string;
      /** The A+ button's name, and its value ("{n} %"). */
      textSize: string;
      textSizeValue: string;
      /** Link to /[lang]/visite (also the G key). */
      tour: string;
    };
  };
  hero: {
    eyebrow: readonly [string, string, string];
    /** First line of the H1; the second line is always "2046". */
    title: string;
    /** Two lines, broken as in the reference. */
    tagline: readonly [string, string];
    primaryCta: string;
    /** Second hero button (gold outline): /[lang]/visite. */
    tourCta: string;
    trailer: string;
    scroll: string;
    /** Text alternative for the 3D Earth. */
    sceneLabel: string;
  };
  halls: {
    heading: string;
    intro: string;
    /** Visible label above each hall's highlights. */
    highlightsLabel: string;
    items: Record<HallId, Hall>;
  };
  /** The "Explore the Museum" page (/[lang]/collections), reached through the 2026 → 2046 journey. */
  collections: {
    meta: {
      title: string;
      description: string;
    };
    /** Header navigation of this page (Collections is the current page). */
    nav: {
      home: string;
      collections: string;
      about: string;
      visit: string;
    };
    title: string;
    /** Gold line under the title. */
    subtitle: string;
    /** Two lines, broken as in the reference. */
    intro: readonly [string, string];
    /** Accessible name of the list of hall cards. */
    cardsLabel: string;
    /** One short line per hall card. */
    teasers: Record<HallId, string>;
    explore: string;
    backHome: string;
    credits: string;
    /** Words under the footer wordmark ("Discover • Learn • Imagine"). */
    footerWords: readonly [string, string, string];
    /** Text alternative for the globe under the dome. */
    sceneLabel: string;
    /** Tag on images that are still temporary stand-ins. */
    placeholder: string;
    /** Hint on arrival: the hall can be looked around by dragging (mouse or finger). */
    lookHint: string;
    /** Button that turns the view back to the middle display. */
    recenter: string;
    /** Loading screen shown until the 3D hall is complete (reference/DESIGN.md §9). */
    loading: {
      /** Accessible name of the progress bar. */
      label: string;
      /** Lines of the story shown one after another while the hall loads. */
      lines: readonly [string, string, string, string];
    };
    /** The finale, once every memory is restored (reference/DESIGN.md §6). */
    finale: {
      message: string;
      close: string;
    };
  };
  /** The 6-second intro of the homepage (reference/DESIGN.md §4.1). */
  intro: {
    /** Accessible name of the intro's region. */
    label: string;
    text: string;
    skip: string;
    /** Under the year: where the year counter is going (2046 → 2026). */
    travel: string;
  };
  /** The year slider 2006 → 2046 at the foot of the 3D halls (reference/DESIGN.md §5). */
  timeline: {
    /** Accessible name of the slider. */
    label: string;
    /** Above the dashed line at 2026. */
    today: string;
    eras: Record<"aube" | "jour" | "crepuscule" | "aurore", string>;
    /** What a screen reader says for the value: "{year}" and "{era}" are replaced. */
    valueText: string;
  };
  /** The time-travel sequence between the homepage (2026) and the 2046 hall. */
  journey: {
    /** Announced to screen readers when the journey starts. */
    travelling: string;
    skip: string;
  };
  notFound: {
    title: string;
    text: string;
    back: string;
  };
};
