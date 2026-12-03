/**
 * The museum's ambience, made on the fly with the Web Audio API: no audio
 * file, no network, no melody, no rhythm. Four quiet layers, all very slow:
 * - a deep, breathing drone (detuned sines through a soft low-pass);
 * - "air": filtered noise whose colour drifts, like a vast ventilated hall;
 * - a faint high shimmer that wanders in space (cosmic glints);
 * - now and then, a long soft swell of noise (a distant whoosh).
 * Everything goes through a generated reverb (a large stone room).
 * While NOVA speaks (speechSynthesis), the ambience ducks under her voice.
 */

type Ctx = AudioContext;

/** Loudest the ambience ever gets (volume 1): kept far below a voice. */
const MAX_GAIN = 0.16;
const FADE_S = 2.5;

function noiseBuffer(ctx: Ctx, seconds: number) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    // Pink-ish noise (Paul Kellet's economy filter): softer than white noise.
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < length; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      data[i] = (b0 + b1 + b2 + w * 0.1848) * 0.11;
    }
  }
  return buffer;
}

/** A large room: decaying stereo noise used as an impulse response. */
function roomImpulse(ctx: Ctx, seconds = 4.5) {
  const length = Math.floor(ctx.sampleRate * seconds);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3.2);
  }
  return buffer;
}

/** A slow sine LFO added to an AudioParam. */
function lfo(ctx: Ctx, param: AudioParam, rate: number, depth: number, sources: AudioScheduledSourceNode[]) {
  const osc = ctx.createOscillator();
  osc.frequency.value = rate;
  const amount = ctx.createGain();
  amount.gain.value = depth;
  osc.connect(amount).connect(param);
  osc.start();
  sources.push(osc);
}

export class AmbientEngine {
  private ctx: Ctx;
  private master: GainNode;
  private duck: GainNode;
  private sources: AudioScheduledSourceNode[] = [];
  private timers: number[] = [];
  private volume = 0.5;
  private playing = false;
  private swells = false;
  private calm: boolean;
  private noise: AudioBuffer;
  private bus: GainNode;

  /** `calm`: reduced motion is on, so the ambience stays still (no wandering, no swells). */
  constructor(calm: boolean) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.calm = calm;
    const ctx = this.ctx;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.duck = ctx.createGain();
    this.master.connect(this.duck).connect(ctx.destination);

    // Dry + reverb.
    this.bus = ctx.createGain();
    const reverb = ctx.createConvolver();
    reverb.buffer = roomImpulse(ctx);
    const wet = ctx.createGain();
    wet.gain.value = 0.55;
    const dry = ctx.createGain();
    dry.gain.value = 0.6;
    this.bus.connect(dry).connect(this.master);
    this.bus.connect(reverb).connect(wet).connect(this.master);

    this.noise = noiseBuffer(ctx, 6);
    this.buildDrone();
    this.buildAir();
    this.buildShimmer();
    this.watchVoice();
  }

  static supported() {
    return typeof window !== "undefined" && ("AudioContext" in window || "webkitAudioContext" in window);
  }

  private buildDrone() {
    const ctx = this.ctx;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;
    filter.Q.value = 0.4;
    const gain = ctx.createGain();
    gain.gain.value = 0.5;
    filter.connect(gain).connect(this.bus);
    lfo(ctx, filter.frequency, 0.021, 120, this.sources);
    lfo(ctx, gain.gain, 0.013, 0.15, this.sources);
    // A static open fifth, slightly detuned: a hum, not a tune.
    for (const [f, type, level] of [
      [55, "sine", 0.5],
      [55.35, "sine", 0.4],
      [82.4, "sine", 0.22],
      [110.2, "triangle", 0.1],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = level;
      osc.connect(g).connect(filter);
      osc.start();
      this.sources.push(osc);
    }
  }

  private buildAir() {
    const ctx = this.ctx;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = "bandpass";
    band.frequency.value = 900;
    band.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0.32;
    src.connect(band).connect(gain).connect(this.bus);
    if (!this.calm) lfo(ctx, band.frequency, 0.017, 450, this.sources);
    lfo(ctx, gain.gain, 0.031, 0.1, this.sources);
    src.start();
    this.sources.push(src);
  }

  private buildShimmer() {
    const ctx = this.ctx;
    const high = ctx.createBiquadFilter();
    high.type = "highpass";
    high.frequency.value = 1200;
    high.connect(this.bus);
    for (const [f, rate, pan] of [
      [1863, 0.043, 0.07],
      [2793, 0.029, 0.05],
      [3729, 0.057, 0.09],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = 0.006;
      lfo(ctx, g.gain, rate, 0.006, this.sources);
      const panner = ctx.createStereoPanner();
      if (!this.calm) lfo(ctx, panner.pan, pan, 0.8, this.sources);
      osc.connect(g).connect(panner).connect(high);
      osc.start();
      this.sources.push(osc);
    }
  }

  /** A long, soft swell of filtered noise, every 15 to 35 seconds. */
  private scheduleSwell() {
    if (this.calm) return;
    const id = window.setTimeout(() => {
      if (this.playing) this.swell();
      this.scheduleSwell();
    }, 15000 + Math.random() * 20000);
    this.timers.push(id);
  }

  private swell() {
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const dur = 7 + Math.random() * 4;
    const src = ctx.createBufferSource();
    src.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.value = 2.5;
    filter.frequency.setValueAtTime(300 + Math.random() * 200, t);
    filter.frequency.exponentialRampToValueAtTime(1600 + Math.random() * 1200, t + dur * 0.55);
    filter.frequency.exponentialRampToValueAtTime(500, t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.22, t + dur * 0.5);
    g.gain.linearRampToValueAtTime(0, t + dur);
    const panner = ctx.createStereoPanner();
    const side = Math.random() < 0.5 ? -1 : 1;
    panner.pan.setValueAtTime(side * 0.7, t);
    panner.pan.linearRampToValueAtTime(-side * 0.7, t + dur);
    src.connect(filter).connect(g).connect(panner).connect(this.bus);
    src.start(t, Math.random() * 3);
    src.stop(t + dur + 0.1);
  }

  /** Ducks the ambience while the browser is speaking (NOVA's voice). */
  private watchVoice() {
    if (!("speechSynthesis" in window)) return;
    let ducked = false;
    const id = window.setInterval(() => {
      const speaking = window.speechSynthesis.speaking;
      if (speaking === ducked) return;
      ducked = speaking;
      const t = this.ctx.currentTime;
      this.duck.gain.cancelScheduledValues(t);
      this.duck.gain.setTargetAtTime(speaking ? 0.3 : 1, t, speaking ? 0.15 : 0.8);
    }, 250);
    this.timers.push(id);
  }

  private target() {
    return MAX_GAIN * this.volume * this.volume;
  }

  async start() {
    await this.ctx.resume();
    this.playing = true;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(this.target(), t + FADE_S);
    if (!this.swells) {
      this.swells = true;
      this.scheduleSwell();
    }
  }

  stop() {
    this.playing = false;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setValueAtTime(this.master.gain.value, t);
    this.master.gain.linearRampToValueAtTime(0, t + 1.2);
    // Suspend once silent, so nothing runs in the background.
    const id = window.setTimeout(() => {
      if (!this.playing) void this.ctx.suspend();
    }, 1400);
    this.timers.push(id);
  }

  setVolume(v: number) {
    this.volume = Math.min(1, Math.max(0, v));
    if (!this.playing) return;
    const t = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(t);
    this.master.gain.setTargetAtTime(this.target(), t, 0.15);
  }

  /** Page hidden: pause the whole graph; visible again: resume if it was on. */
  pause() {
    void this.ctx.suspend();
  }

  resume() {
    if (this.playing) void this.ctx.resume();
  }

  dispose() {
    this.playing = false;
    for (const id of this.timers) {
      window.clearTimeout(id);
      window.clearInterval(id);
    }
    this.timers = [];
    for (const s of this.sources) {
      try {
        s.stop();
      } catch {
        // Already stopped.
      }
    }
    this.sources = [];
    void this.ctx.close();
  }
}
