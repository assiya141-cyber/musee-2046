/**
 * What NOVA remembers during the visit (this tab only, sessionStorage):
 * nothing personal, nothing sent anywhere. When storage is blocked she
 * simply forgets between pages; nothing breaks.
 */

const KEYS = {
  /** She has introduced herself once in this visit. */
  welcomed: "nova-welcomed",
  /** The visitor minimised her: she stays small from page to page. */
  minimised: "nova-minimised",
  /** "off" once the visitor stopped her voice: she no longer reads aloud by herself. */
  voice: "nova-voice",
  /** The guided tour in progress: the index of its current step. */
  tour: "nova-tour",
  /** The visitor followed one of her links: she presents the next page aloud. */
  follow: "nova-follow",
} as const;

function read(key: string) {
  try {
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string | null) {
  try {
    if (value === null) window.sessionStorage.removeItem(key);
    else window.sessionStorage.setItem(key, value);
  } catch {
    // Storage blocked: the choice lasts until the page is left.
  }
}

export const novaStore = {
  welcomed: () => read(KEYS.welcomed) === "1",
  setWelcomed: () => write(KEYS.welcomed, "1"),

  minimised: () => read(KEYS.minimised) === "1",
  setMinimised: (on: boolean) => write(KEYS.minimised, on ? "1" : null),

  voiceOff: () => read(KEYS.voice) === "off",
  setVoiceOff: (off: boolean) => write(KEYS.voice, off ? "off" : null),

  /** The tour step in progress, or null when no tour is under way. */
  tour: () => {
    const value = Number.parseInt(read(KEYS.tour) ?? "", 10);
    return Number.isInteger(value) && value >= 0 ? value : null;
  },
  setTour: (step: number | null) => write(KEYS.tour, step === null ? null : String(step)),

  /** Read once: true when the visitor came here through one of NOVA's links. */
  takeFollow: () => {
    const on = read(KEYS.follow) === "1";
    write(KEYS.follow, null);
    return on;
  },
  setFollow: () => write(KEYS.follow, "1"),
};
