/** Texts of the guided tour (/[lang]/visite). Checked with `satisfies`. */
export type VisiteText = {
  meta: { title: string; description: string };
  title: string;
  /** The first stop: the rotunda. */
  rotunda: { title: string; text: string };
  controls: {
    label: string;
    play: string;
    pause: string;
    previous: string;
    next: string;
    /** The "read aloud" switch. */
    sound: string;
    /** "{n}", "{total}". */
    step: string;
    /** How to use the G key. */
    shortcut: string;
  };
  /** Announced at each stop: "{n}", "{total}", "{title}". */
  live: string;
  end: string;
};
