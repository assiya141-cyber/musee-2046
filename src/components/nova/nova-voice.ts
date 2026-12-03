/**
 * NOVA's voice: the browser's own speech synthesis (Web Speech API), reading
 * what she shows in her panel. No microphone, no recognition, nothing recorded.
 * Independent of the ambient sound (Web Audio): neither one controls the other.
 */

export type VoiceOutcome = "spoken" | "blocked" | "unsupported";

/**
 * The utterance being spoken, kept alive on purpose: Chrome and Edge may
 * garbage-collect an unreferenced utterance and then drop its events.
 */
let current: SpeechSynthesisUtterance | null = null;

export function voiceSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

/** Voices load asynchronously in some browsers (Chrome, Edge): wait briefly for them. */
function loadVoices(): Promise<SpeechSynthesisVoice[]> {
  const synth = window.speechSynthesis;
  const now = synth.getVoices();
  if (now.length) return Promise.resolve(now);
  return new Promise((resolve) => {
    const done = () => {
      synth.removeEventListener("voiceschanged", done);
      window.clearTimeout(timer);
      resolve(synth.getVoices());
    };
    const timer = window.setTimeout(done, 1500);
    synth.addEventListener("voiceschanged", done);
  });
}

/** Voices for the language, the most natural first (neural/online, then exact region, then female). */
function rankVoices(voices: SpeechSynthesisVoice[], lang: string) {
  const base = lang.slice(0, 2).toLowerCase();
  const score = (v: SpeechSynthesisVoice) =>
    (/natural|neural|premium|enhanced/i.test(v.name) ? 8 : 0) +
    (/online|google/i.test(v.name) ? 4 : 0) +
    (v.lang.toLowerCase().replace("_", "-") === lang.toLowerCase() ? 2 : 0) +
    (/female|denise|vivienne|eloise|sonia|libby|hortense|julie|zira/i.test(v.name) ? 1 : 0);
  return voices
    .filter((v) => v.lang.toLowerCase().replace("_", "-").startsWith(base))
    .sort((a, b) => score(b) - score(a));
}

/** Set when an online voice failed in this visit: go straight to the device's voices then. */
const ONLINE_FAILED_KEY = "nova-online-voice-failed";

function onlineFailed() {
  try {
    return window.sessionStorage.getItem(ONLINE_FAILED_KEY) === "1";
  } catch {
    return false;
  }
}

function rememberOnlineFailed() {
  try {
    window.sessionStorage.setItem(ONLINE_FAILED_KEY, "1");
  } catch {
    // Storage blocked: the next greeting tries the online voice again.
  }
}

const sleep = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

/**
 * One attempt with one voice. "late" means nothing started in time (an
 * online voice can take a few seconds to start: it is fetched from the
 * network). Only a "not-allowed" error means the browser wants a click first.
 */
function attempt(
  text: string,
  voice: SpeechSynthesisVoice,
  waitMs: number,
  onEnd?: () => void,
): Promise<VoiceOutcome | "late" | "failed"> {
  const synth = window.speechSynthesis;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = voice;
  u.lang = voice.lang;
  // Warm and calm, a touch brighter than the voice's default.
  u.rate = 0.95;
  u.pitch = 1.08;
  u.volume = 1;
  current = u;

  return new Promise((resolve) => {
    let settled = false;
    const settle = (outcome: VoiceOutcome | "late" | "failed") => {
      if (settled) return;
      settled = true;
      window.clearTimeout(watchdog);
      resolve(outcome);
    };
    u.onstart = () => settle("spoken");
    u.onend = () => {
      if (current === u) current = null;
      settle("spoken");
      onEnd?.();
    };
    u.onerror = (e) => {
      if (current === u) current = null;
      if (e.error === "not-allowed") settle("blocked");
      else if (e.error === "interrupted" || e.error === "canceled") {
        settle("spoken");
        onEnd?.();
      } else settle("failed");
    };
    const watchdog = window.setTimeout(() => settle(synth.speaking ? "spoken" : "late"), waitMs);
    // A paused engine (Chrome after a hidden tab) would never start: resume it first.
    synth.resume();
    synth.speak(u);
  });
}

/**
 * Speaks `text` in `lang` with the most natural voice available. If that
 * voice (usually an online one) does not start or fails, falls back to a
 * voice installed on the device. Resolves "blocked" when the browser wants
 * a click first (autoplay rules), "unsupported" when no voice can speak.
 * `onEnd` is called once the reading is over (finished or stopped).
 */
export async function speak(text: string, lang: string, onEnd?: () => void): Promise<VoiceOutcome> {
  if (!voiceSupported()) return "unsupported";
  const synth = window.speechSynthesis;
  let ranked = rankVoices(await loadVoices(), lang);
  // An online voice already failed in this visit: skip online voices if the device has its own.
  if (onlineFailed() && ranked.some((v) => v.localService)) ranked = ranked.filter((v) => v.localService);
  if (!ranked.length) return "unsupported";

  // Chrome may swallow an utterance queued right after cancel(): leave it a moment.
  if (synth.speaking || synth.pending) {
    synth.cancel();
    await sleep(80);
  }

  const best = ranked[0];
  const first = await attempt(text, best, best.localService ? 2500 : 8000, onEnd);
  if (first === "spoken" || first === "blocked") return first;

  // The online voice was too slow or failed: try a voice installed on the device.
  if (!best.localService) rememberOnlineFailed();
  const local = ranked.find((v) => v.localService && v !== best);
  if (!local) return first === "late" ? "blocked" : "unsupported";
  synth.cancel();
  await sleep(80);
  const second = await attempt(text, local, 2500, onEnd);
  if (second === "spoken" || second === "blocked") return second;
  synth.cancel();
  return second === "late" ? "blocked" : "unsupported";
}

export function stopSpeaking() {
  if (!voiceSupported()) return;
  current = null;
  window.speechSynthesis.cancel();
}

/** True when the page has already had a click or key press (speech is then allowed). */
export function hadUserGesture() {
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  return ua ? ua.hasBeenActive : true;
}
