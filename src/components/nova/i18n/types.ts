/** NOVA's own texts (kept apart from the shared dictionaries). */
export type NovaTexts = {
  /** Name of the button over NOVA: greeting her makes her wave back. */
  greet: string;
  /** Her fixed welcome, shown once per visit in a speech bubble and spoken aloud. */
  welcome: {
    title: string;
    /** Lines of the middle paragraph. */
    lines: string[];
    question: string;
    /** Name of the bubble for assistive tech. */
    label: string;
    close: string;
  };
  /** Her voice (the browser's speech synthesis). */
  voice: {
    /** BCP 47 language of the voice to look for. */
    lang: string;
    enable: string;
    mute: string;
    unmute: string;
    /** Shown when no voice on this device can speak the language. */
    unavailable: string;
  };
};
