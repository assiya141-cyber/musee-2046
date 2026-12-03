/** Texts of the accessible version (/[lang]/simple). Checked with `satisfies`. */
export type SimpleText = {
  meta: { title: string; description: string };
  title: string;
  /** The story of the museum, in plain words. */
  intro: readonly [string, string, string];
  contents: string;
  /** "{hall}": the hall's name. */
  enter3d: string;
  archive: string;
  futur: string;
  in2046: string;
  closing: { title: string; text: string; tour: string; home: string };
};
