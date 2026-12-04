import type { LockId } from "../locks";

/** One lock of the mission. */
export type LockTexts = {
  /** Field of security, e.g. "Sécurité web" (shown as a small mono label). */
  category: string;
  title: string;
  /** Alt text of the lock's picture (public/images/cyber-escape/lock-<id>.webp). */
  art: string;
  brief: readonly string[];
  goal: string;
  hints: readonly [string, string, string];
  /** "How to defend against it": shown once the lock is open. */
  debrief: readonly [string, string, string];
  answerLabel: string;
  answerPlaceholder: string;
};

/**
 * Texts of the Cyber Escape Challenge page (checked with `satisfies` in fr/ar/en).
 * They all go to the client game, so NO answer or solution belongs here: those
 * stay in `_server/secrets.ts`. "{n}"-style markers are replaced in the game.
 */
export type EscapeTexts = {
  meta: { title: string; description: string };
  /** Current page in the museum's header. */
  navLabel: string;
  /** The signature in the corner of every picture: who made it, and how. */
  imageCredit: string;
  hero: {
    eyebrow: string;
    titleStart: string;
    titleAccent: string;
    titleEnd: string;
    lead: string;
    quote: string;
    start: string;
    resume: string;
    howTo: string;
  };
  theme: { toLight: string; toDark: string };
  howTo: { title: string; steps: readonly string[] };
  status: {
    label: string;
    /** "Verrou {n}" */
    lock: string;
    locked: string;
    open: string;
    time: string;
    hints: string;
    /** Under the status list: the rings of the 3D door, and the list itself, open a lock. */
    pick: string;
  };
  mission: {
    eyebrow: string;
    title: string;
    intro: string;
    tabsLabel: string;
    goal: string;
    tool: string;
    next: string;
  };
  form: {
    submit: string;
    checking: string;
    correct: string;
    wrong: string;
    /** "{s}" = seconds to wait. */
    slowDown: string;
    invalid: string;
    empty: string;
    solved: string;
    /** The server could not be reached. */
    network: string;
  };
  hints: {
    title: string;
    /** "{n}" = hint number. */
    show: string;
    /** "{n}" = hints used. */
    used: string;
    reveal: string;
    solution: string;
    loading: string;
    /** Link next to the last hint of lock 2 (the museum hall that holds the answer). */
    hallLink: string;
  };
  debriefTitle: string;
  locks: Record<LockId, LockTexts>;
  tools: {
    browser: {
      label: string;
      address: string;
      go: string;
      back: string;
      home: string;
      response: string;
      links: string;
      loading: string;
      error: string;
      note: string;
    };
    base64: {
      label: string;
      intercepted: string;
      input: string;
      decode: string;
      output: string;
      invalid: string;
      send: string;
      useIntercepted: string;
    };
    caesar: {
      label: string;
      input: string;
      /** "{n}" = current shift. */
      shift: string;
      left: string;
      right: string;
      output: string;
      empty: string;
      /** Under the 3D dial: it can be turned by hand. */
      drag: string;
    };
    logs: {
      label: string;
      filter: string;
      placeholder: string;
      all: string;
      /** "{shown}" and "{total}". */
      count: string;
      clear: string;
      /** "{ip}" */
      byIp: string;
      columns: { time: string; ip: string; request: string; status: string; size: string; agent: string };
      /** The 3D server room above the table. */
      city: {
        title: string;
        hint: string;
        ok: string;
        refused: string;
        erased: string;
        /** "{ip}", "{n}", "{refused}", "{erased}" */
        tower: string;
      };
    };
  };
  vault: {
    eyebrow: string;
    /** Alt text of the open vault's picture. */
    art: string;
    title: string;
    locked: string;
    ready: string;
    open: string;
    opening: string;
    failed: string;
    openedTitle: string;
    flag: string;
    memories: string;
    memoriesLink: string;
    time: string;
    hints: string;
    replay: string;
    sceneLabel: string;
  };
  /** Thanks to AMAN Technologies, naming only what they present publicly. */
  aman: { eyebrow: string; title: string; body: string; link: string };
  footer: { fiction: string; credit: string };
};
