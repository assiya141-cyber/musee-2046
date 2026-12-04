/**
 * What NOVA remembers during the visit (this tab only, sessionStorage):
 * nothing personal, nothing sent anywhere. The memories of the future are
 * the team's (memory-store.ts): she only reads them. When storage is blocked she
 * simply forgets between pages; nothing breaks.
 */

const KEYS = {
  /** She has introduced herself once in this visit. */
  welcomed: "nova-welcomed",
  /** The visitor closed her panel: it no longer opens by itself, from page to page. */
  minimised: "nova-minimised",
  /** "off" once the visitor stopped her voice: she no longer reads aloud by herself. */
  voice: "nova-voice",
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

  /** Read once: true when the visitor came here through one of NOVA's links. */
  takeFollow: () => {
    const on = read(KEYS.follow) === "1";
    write(KEYS.follow, null);
    return on;
  },
  setFollow: () => write(KEYS.follow, "1"),
};
