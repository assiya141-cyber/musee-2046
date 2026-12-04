"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, type RefObject } from "react";
import * as THREE from "three";

import type { PieceHall } from "@/content/pieces";

import { light } from "../museum/scene/common";
import { CORRIDOR, viewAt, type Station } from "./corridor-layout";
import type { Bridge, Level } from "./corridor-scene";
import { prefersReducedMotion } from "./ease";

/**
 * The hall's living floor (DESIGN1 §1, §2): a lit slab floating above a
 * black void, like a projected museum floor that answers the visitor.
 *
 * - Each hall draws its own world on it (the motif): a neural network for
 *   AI, star charts and orbits for Space, a DNA helix among cells for
 *   Medicine, contour lines and cyclones for the Environment, a blueprint
 *   of circuits for the inventions of the future.
 * - Time lives on it: before today (2026) the lines are calm porcelain
 *   (archive); past today's line they turn Signal Orange (the future).
 *   The year where the visitor stands is written at their feet.
 * - It answers: rings spread from the visitor, light follows the pointer,
 *   a click or a tap sends a wave; each piece has its halo, and a memory
 *   of the future flickers until it is restored, then glows.
 *
 * Decorative only (the canvas is aria-hidden): the year and the pieces are
 * in the page's timeline and buttons. Reduced motion: a still floor, no
 * waves. Quality 0: the motif's moving layers are left out.
 */

/** Height of the slab's top: it floats above the void (y = 0). */
export const SLAB_Y = 0.22;
const THICK = 0.09;
const GAP = 0.45;
const HALF_W = CORRIDOR.HALF - GAP;
const Z_NEAR = CORRIDOR.START_Z - GAP;
const Z_FAR = CORRIDOR.END_Z + GAP;
const MAX_RIPPLES = 4;

const HALL_INDEX: Record<PieceHall, number> = { ai: 0, space: 1, medicine: 2, environment: 3, future: 4, humanity: 5 };

/* ── The slab's top: every line is drawn here, in world metres ──────────── */

const floorShader = {
  vertexShader: /* glsl */ `
    varying vec2 vP;
    void main() {
      vec4 w = modelMatrix * vec4(position, 1.0);
      vP = w.xz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }
  `,
  fragmentShader: /* glsl */ `
    precision highp float;
    uniform float uTime;
    uniform float uMotion;
    uniform float uDetail;
    uniform int uHall;
    uniform float uCamZ;
    uniform float uMove;
    uniform float uToday;
    uniform vec2 uHalf;
    uniform vec3 uPointer;
    uniform vec4 uRipples[${MAX_RIPPLES}];
    uniform vec4 uSt[6];
    uniform vec4 uStState[6];
    varying vec2 vP;

    const vec3 PORCELAIN = vec3(0.961, 0.961, 0.969);
    const vec3 STEEL = vec3(0.525, 0.525, 0.545);
    const vec3 ORANGE = vec3(1.0, 0.475, 0.106);
    const vec3 BRONZE = vec3(0.788, 0.604, 0.357);
    const float PI = 3.14159265;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    vec2 hash2(vec2 p) {
      return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
    }
    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 17.0; a *= 0.5; }
      return v;
    }

    // A line of half-width w (metres) at distance d: never thinner than a
    // pixel, and dimmer instead (so far lines do not shimmer).
    float stroke(float d, float w) {
      float aa = fwidth(d) * 0.75 + 1e-4;
      float ww = max(w, aa);
      return (1.0 - smoothstep(ww - aa, ww + aa, d)) * (w / ww);
    }
    float seg(vec2 p, vec2 a, vec2 b, out float t) {
      vec2 pa = p - a;
      vec2 ba = b - a;
      t = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
      return length(pa - ba * t);
    }

    /* AI: a neural network; signals run along its synapses. */
    float neural(vec2 p) {
      float c = 1.35;
      vec2 q = p / c;
      vec2 id = floor(q);
      float m = 0.0;
      for (int j = -1; j <= 1; j++)
        for (int i = -1; i <= 1; i++) {
          vec2 n = id + vec2(float(i), float(j));
          vec2 a = (n + 0.2 + 0.6 * hash2(n)) * c;
          float node = length(p - a);
          m += stroke(node, 0.05) * 0.9 + exp(-node * 9.0) * 0.25;
          for (int k = 0; k < 3; k++) {
            vec2 o = k == 0 ? vec2(1.0, 0.0) : k == 1 ? vec2(0.0, 1.0) : vec2(1.0, 1.0);
            if (k == 2 && hash(n + 3.1) < 0.6) continue;
            vec2 b = (n + o + 0.2 + 0.6 * hash2(n + o)) * c;
            float t;
            float d = seg(p, a, b, t);
            float l = stroke(d, 0.008);
            float h = hash(n * 1.7 + float(k));
            float u = fract(uTime * (0.18 + 0.2 * h) + h);
            float pulse = exp(-abs(t - u) * 14.0) * uDetail;
            m += l * (0.22 + 1.3 * pulse) + exp(-d * 30.0) * pulse * 0.35;
          }
        }
      return m;
    }

    /* Space: a field of stars, orbits around suns, long trajectories. */
    float space(vec2 p) {
      float m = 0.0;
      vec2 sc = p / 0.38;
      vec2 sid = floor(sc);
      float sh = hash(sid);
      if (sh > 0.9) {
        vec2 sp = (sid + 0.5 + 0.35 * (hash2(sid) - 0.5)) * 0.38;
        float tw = 0.6 + 0.4 * sin(uTime * (1.0 + 3.0 * sh) + sh * 40.0);
        m += stroke(length(p - sp), 0.012 + 0.012 * sh) * tw;
      }
      float band = floor((p.y + 3.0) / 13.0);
      for (int k = -1; k <= 1; k++) {
        float s = band + float(k);
        vec2 c = vec2(mod(s, 2.0) < 1.0 ? -1.1 : 1.1, s * 13.0 + 3.5);
        vec2 d = p - c;
        float r = length(d);
        float a = atan(d.y, d.x);
        m += stroke(r, 0.09) * 1.2 + exp(-r * 3.0) * 0.4;
        for (int i = 1; i <= 5; i++) {
          float R = 0.6 + float(i) * 0.75;
          float dir = mod(float(i), 2.0) < 1.0 ? 1.0 : -1.0;
          float dash = mod(float(i), 2.0) < 1.0 ? 1.0 : step(0.35, fract((a / (2.0 * PI)) * R * 9.0 + uTime * 0.04 * dir));
          m += stroke(abs(r - R), 0.007) * 0.42 * dash;
          float pa = uTime * dir * 0.45 / R + hash(vec2(s, float(i))) * 6.283;
          vec2 planet = c + R * vec2(cos(pa), sin(pa));
          float pd = length(p - planet);
          m += stroke(pd, 0.045) * 1.1 + exp(-pd * 12.0) * 0.3 * uDetail;
        }
        // A long elliptic trajectory, like a probe's path between two suns.
        float e = length(d * vec2(0.42, 1.0));
        float trail = fract(a / (2.0 * PI) - uTime * 0.05);
        m += stroke(abs(e - 2.6), 0.006) * (0.25 + 0.9 * pow(trail, 6.0) * uDetail);
      }
      return m;
    }

    /* Medicine: a DNA double helix along the hall, cells on either side. */
    float medicine(vec2 p) {
      float m = 0.0;
      float k = 1.15;
      float A = 0.62;
      float ph = p.y * k + uTime * 0.5;
      float slope = A * k;
      for (int i = 0; i < 2; i++) {
        float o = float(i) * PI;
        float x = A * sin(ph + o);
        float depth = 0.55 + 0.45 * cos(ph + o);
        float d = abs(p.x - x) / sqrt(1.0 + pow(slope * cos(ph + o), 2.0));
        m += stroke(d, 0.018) * (0.3 + 0.6 * depth) + exp(-d * 20.0) * 0.15 * depth;
      }
      float step_ = 0.42;
      float zr = (floor(p.y / step_) + 0.5) * step_;
      float x1 = A * sin(zr * k + uTime * 0.5);
      float lo = min(x1, -x1);
      float hi = max(x1, -x1);
      if (p.x > lo && p.x < hi) m += stroke(abs(p.y - zr), 0.008) * 0.55;
      // Cells: a soft Voronoi tissue, breathing slowly.
      if (abs(p.x) > 1.05) {
        vec2 q = p / 0.85;
        vec2 id = floor(q);
        float f1 = 9.0;
        float f2 = 9.0;
        vec2 best = vec2(0.0);
        for (int j = -1; j <= 1; j++)
          for (int i = -1; i <= 1; i++) {
            vec2 n = id + vec2(float(i), float(j));
            vec2 h = hash2(n);
            vec2 c = n + 0.5 + 0.38 * sin(uTime * 0.3 + 6.283 * h);
            float d = length(q - c);
            if (d < f1) { f2 = f1; f1 = d; best = c; }
            else if (d < f2) { f2 = d; }
          }
        float edge = (f2 - f1) * 0.85;
        float fade = smoothstep(1.05, 1.6, abs(p.x));
        m += stroke(edge, 0.012) * 0.35 * fade;
        m += stroke(length(q - best) * 0.85, 0.05) * 0.4 * fade * uDetail;
      }
      return m;
    }

    /* Environment: contour lines of a living land, cyclones turning. */
    float environment(vec2 p) {
      float m = 0.0;
      float h = fbm(p * 0.22 + vec2(0.0, uTime * 0.012));
      float v = h * 11.0;
      float f = abs(fract(v) - 0.5);
      float w = fwidth(v);
      float major = 1.0 - step(0.5, mod(floor(v + 0.5), 5.0));
      float line = 1.0 - smoothstep(0.0, w * 1.4, 0.5 - f);
      m += line * (0.18 + 0.32 * major);
      float band = floor((p.y + 2.0) / 16.0);
      for (int k = -1; k <= 1; k++) {
        float s = band + float(k);
        vec2 c = vec2(mod(s, 2.0) < 1.0 ? 1.0 : -1.2, s * 16.0 + 6.0);
        vec2 d = p - c;
        float r = length(d);
        float a = atan(d.y, d.x);
        float arm = sin(2.0 * a + log(r + 0.05) * 5.5 - uTime * 0.7);
        float mask = exp(-r * 0.75) * smoothstep(0.05, 0.4, r);
        m += smoothstep(0.82, 0.98, arm) * mask * 1.3;
        m += stroke(r, 0.06) * 0.5;
      }
      // Currents: short streaks drifting along the land.
      if (uDetail > 0.5) {
        float ang = fbm(p * 0.12 + 3.0) * 6.283;
        vec2 dir = vec2(cos(ang), sin(ang));
        vec2 q = vec2(dot(p, dir), dot(p, vec2(-dir.y, dir.x)));
        float lane = floor(q.y / 0.18);
        float run = fract(q.x * 0.6 - uTime * 0.25 + hash(vec2(lane, 1.0)));
        float on = step(0.82, hash(vec2(lane, floor(q.x * 0.6 - uTime * 0.25))));
        m += stroke(abs(fract(q.y / 0.18) - 0.5) * 0.18, 0.004) * smoothstep(0.0, 0.7, run) * step(run, 0.95) * on * 0.6;
      }
      return m;
    }

    /* Inventions of the future: a blueprint, circuits, current running. */
    float inventions(vec2 p) {
      float m = 0.0;
      vec2 g = abs(fract(p / 0.25 + 0.5) - 0.5) * 0.25;
      m += stroke(min(g.x, g.y), 0.002) * 0.12;
      vec2 G = abs(fract(p + 0.5) - 0.5);
      m += stroke(min(G.x, G.y), 0.004) * 0.22;
      vec2 id = floor(p / 0.75);
      for (int j = -1; j <= 1; j++)
        for (int i = -1; i <= 1; i++) {
          vec2 n = id + vec2(float(i), float(j));
          float h = hash(n);
          if (h < 0.35) continue;
          vec2 a = (n + 0.5) * 0.75;
          vec2 b = a + (h > 0.68 ? vec2(0.75, 0.0) : vec2(0.0, 0.75));
          float t;
          float d = seg(p, a, b, t);
          float u = fract(uTime * 0.3 + h * 7.0);
          float pulse = exp(-abs(t - u) * 18.0) * uDetail;
          m += stroke(d, 0.012) * (0.35 + 1.4 * pulse);
          if (h > 0.78) m += stroke(abs(length(p - a) - 0.07), 0.01) * 0.8;
          if (h > 0.93) {
            vec2 r = abs(p - a) - vec2(0.24, 0.16);
            float box = length(max(r, 0.0)) + min(max(r.x, r.y), 0.0);
            m += stroke(abs(box), 0.008) * 0.9;
            vec2 pin = abs(fract((p - a) / 0.08) - 0.5);
            m += step(abs(r.y), 0.06) * step(0.0, r.y) * stroke(pin.x * 0.08, 0.008) * 0.5;
          }
        }
      return m;
    }

    /* Humanity: circles of people holding hands, threads between the circles. */
    float humanity(vec2 p) {
      float m = 0.0;
      float cell = 2.2;
      vec2 id = floor(p / cell);
      for (int j = -1; j <= 1; j++)
        for (int i = -1; i <= 1; i++) {
          vec2 n = id + vec2(float(i), float(j));
          vec2 h = hash2(n);
          vec2 c = (n + 0.5 + 0.25 * (h - 0.5)) * cell;
          float R = 0.45 + 0.25 * h.x;
          float d = length(p - c);
          float breathe = 0.5 + 0.5 * sin(uTime * 0.6 + 6.283 * h.y);
          m += stroke(abs(d - R), 0.01) * (0.3 + 0.25 * breathe);
          // The people: small dots on the circle.
          float k = 6.0 + floor(h.y * 4.0);
          float a = atan(p.y - c.y, p.x - c.x) + uTime * 0.05 * (h.x - 0.5);
          float sector = 6.283 / k;
          float ac = (floor(a / sector) + 0.5) * sector;
          vec2 dotP = c + R * vec2(cos(ac), sin(ac));
          m += stroke(length(p - dotP), 0.045) * 0.9;
          // A thread to the next circle along the corridor, a pulse running on it.
          vec2 nb = n + vec2(0.0, 1.0);
          vec2 hb = hash2(nb);
          vec2 cb = (nb + 0.5 + 0.25 * (hb - 0.5)) * cell;
          float t;
          float s = seg(p, c, cb, t);
          float u = fract(uTime * 0.12 + h.x);
          m += stroke(s, 0.006) * (0.18 + 1.0 * exp(-abs(t - u) * 14.0) * uDetail);
        }
      return m;
    }

    void main() {
      vec2 p = vP;
      float t = uTime;
      float m;
      if (uHall == 0) m = neural(p);
      else if (uHall == 1) m = space(p);
      else if (uHall == 2) m = medicine(p);
      else if (uHall == 3) m = environment(p);
      else if (uHall == 4) m = inventions(p);
      else m = humanity(p);

      // The projection is brightest around the visitor, and fades far away.
      float ahead = uCamZ - p.y;
      float near = exp(-pow((ahead - 4.0) / 9.0, 2.0));
      float far = exp(-max(0.0, ahead - 6.0) / 26.0);
      float behind = smoothstep(-2.0, 1.0, ahead);
      float lit = (0.45 + 0.85 * near) * far * behind;

      // The pointer reveals the floor beneath it (the girl's foot in the reference).
      float pr = length(p - uPointer.xy);
      float reveal = exp(-pr * pr * 1.6) * uPointer.z;
      lit *= 1.0 + 1.8 * reveal;

      // Memories: a restored one lights its neighbourhood.
      float bloom = 0.0;
      float halos = 0.0;
      float futHalo = 0.0;
      for (int i = 0; i < 6; i++) {
        vec4 s = uSt[i];
        if (s.w < 0.5) continue;
        vec4 st = uStState[i];
        vec2 d = p - s.xy;
        float r = length(d);
        float a = atan(d.y, d.x);
        float restored = st.x;
        bloom += restored * exp(-r * 0.45) * 0.6;
        float flick = s.z > 0.5 ? mix(0.35 + 0.3 * sin(t * 6.0 + float(i) * 2.1) * uMotion, 1.0, restored) : 0.8;
        float ring = stroke(abs(r - 0.82), 0.012) + stroke(abs(r - 1.02), 0.005) * step(0.45, fract(a / 6.283 * 36.0 + t * 0.03));
        float ticks = stroke(abs(r - 0.92), 0.05) * step(0.85, fract(a / 6.283 * 12.0)) * 0.6;
        float fill = exp(-r * 2.2) * 0.35 * (s.z > 0.5 ? restored : 0.5);
        float scan = st.y > 0.0 ? stroke(abs(r - st.y * 1.6), 0.03) * (1.0 - st.y) * 2.0 : 0.0;
        float hv = (ring + ticks) * flick + fill + scan;
        halos += hv * (1.0 - s.z);
        futHalo += hv * s.z;
      }
      lit *= 1.0 + bloom;

      // Rings from the visitor's presence, and the waves of clicks and taps.
      float waves = 0.0;
      vec2 me = vec2(0.0, uCamZ - 2.2);
      float rme = length(p - me);
      for (int k = 0; k < 3; k++) {
        float R = fract(t * 0.22 + float(k) / 3.0) * 7.0;
        waves += stroke(abs(rme - R), 0.012) * (1.0 - R / 7.0) * (0.25 + 0.75 * uMove) * uMotion;
      }
      for (int k = 0; k < ${MAX_RIPPLES}; k++) {
        vec4 w = uRipples[k];
        if (w.w <= 0.0) continue;
        float age = t - w.z;
        if (age < 0.0 || age > 3.0) continue;
        float R = age * 3.2;
        float rr = length(p - w.xy);
        waves += (stroke(abs(rr - R), 0.03) * 1.6 + exp(-abs(rr - R) * 6.0) * 0.35) * (1.0 - age / 3.0) * w.w;
      }
      waves += reveal * 0.25;

      // Tiles of the projection, very faint.
      vec2 tile = abs(fract(p / 1.5 + 0.5) - 0.5) * 1.5;
      float seams = stroke(min(tile.x, tile.y), 0.004) * 0.08;

      // Today: the line between the archive and the memories of the future.
      float fut = smoothstep(uToday + 1.2, uToday - 1.2, p.y);
      float todayLine = stroke(abs(p.y - uToday), 0.018) * step(0.38, fract(p.x * 1.6 + t * 0.15));
      todayLine += exp(-abs(p.y - uToday) * 5.0) * 0.12;

      // The slab's lit rim.
      float edge = min(uHalf.x - abs(p.x), min(${Z_NEAR.toFixed(2)} - p.y, p.y - (${Z_FAR.toFixed(2)})));
      float rim = stroke(abs(edge - 0.05), 0.01) * 1.4 + exp(-edge * 6.0) * 0.2;

      vec3 ink = mix(mix(PORCELAIN, STEEL, 0.25), ORANGE, fut);
      // The projection's own light: a soft luminous field under the lines.
      float field = fbm(p * 0.35 + vec2(0.0, t * 0.03));
      vec3 col = vec3(0.014) + ink * (0.025 + 0.05 * field) * lit;
      col += ink * m * 1.25 * lit;
      col += ink * seams * far;
      col += PORCELAIN * halos * far + ORANGE * futHalo * far;
      col += mix(PORCELAIN, ORANGE, fut) * waves * far;
      col += mix(PORCELAIN, ORANGE, 0.75) * todayLine;
      col += BRONZE * rim;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

/* ── The void beneath: the slab's light spilling onto it ───────────────── */

const voidShader = {
  vertexShader: floorShader.vertexShader,
  fragmentShader: /* glsl */ `
    varying vec2 vP;
    void main() {
      vec2 q = abs(vP - vec2(0.0, ${((Z_NEAR + Z_FAR) / 2).toFixed(2)})) - vec2(${HALF_W.toFixed(2)}, ${((Z_NEAR - Z_FAR) / 2).toFixed(2)});
      float d = max(length(max(q, 0.0)), 0.0);
      float glow = exp(-d * 5.0) * 1.1 + exp(-d * 1.2) * 0.16;
      gl_FragColor = vec4(vec3(0.788, 0.604, 0.357) * glow, 1.0);
    }
  `,
};

/** The year at the visitor's feet, redrawn only when it changes. */
function makeYear() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  let last = -1;
  const draw = (year: number) => {
    if (year === last) return;
    last = year;
    const font = getComputedStyle(document.documentElement).getPropertyValue("--font-inter").trim() || "system-ui, sans-serif";
    ctx.clearRect(0, 0, 1024, 256);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `600 200px ${font}`;
    // Orange is the future (DESIGN1 §2.5); porcelain up to today.
    ctx.fillStyle = year > 2026 ? "#ff791b" : "#f5f5f7";
    ctx.fillText(String(year), 512, 136);
    texture.needsUpdate = true;
  };
  return { texture, draw };
}

type FrameInput = {
  time: number;
  dt: number;
  reduced: boolean;
  level: Level;
  bridge: Bridge;
  keys: Parameters<typeof viewAt>[0];
  stations: Station[];
  camera: THREE.Camera;
};

/**
 * Everything the floor owns and changes every frame, made once per hall
 * (outside React's render: three.js objects are mutated here only).
 */
function makeFloor(hall: PieceHall, stations: Station[]) {
  const today = stations.length > 3 ? (stations[2].z + stations[3].z) / 2 : -20;
  const top = new THREE.ShaderMaterial({
    ...floorShader,
    uniforms: {
      uTime: { value: 0 },
      uMotion: { value: 1 },
      uDetail: { value: 1 },
      uHall: { value: HALL_INDEX[hall] },
      uCamZ: { value: 0 },
      uMove: { value: 0 },
      uToday: { value: today },
      uHalf: { value: new THREE.Vector2(HALF_W, 0) },
      uPointer: { value: new THREE.Vector3(0, 0, 0) },
      uRipples: { value: Array.from({ length: MAX_RIPPLES }, () => new THREE.Vector4(0, 0, 0, 0)) },
      // The halos stand in front of each vitrine: x, z, futur (1), present (1).
      uSt: {
        value: Array.from({ length: 6 }, (_, i) => {
          const st = stations[i];
          return st ? new THREE.Vector4(st.side * (CORRIDOR.HALF - 1.15), st.z, st.piece.kind === "futur" ? 1 : 0, 1) : new THREE.Vector4();
        }),
      },
      uStState: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) },
    },
    toneMapped: false,
  });
  const year = makeYear();
  const mats = {
    top,
    void: new THREE.ShaderMaterial({ ...voidShader, toneMapped: false }),
    rim: new THREE.MeshBasicMaterial({ color: light("#c99a5b", 3), toneMapped: false }),
    side: new THREE.MeshStandardMaterial({ color: "#0a0a0a", metalness: 0.6, roughness: 0.35 }),
    year: new THREE.MeshBasicMaterial({ map: year.texture, transparent: true, opacity: 0.78, depthWrite: false, toneMapped: false }),
  };
  const pointer = { ndc: new THREE.Vector2(), inside: false, strength: 0, clicks: [] as THREE.Vector2[] };
  const ray = { caster: new THREE.Raycaster(), plane: new THREE.Plane(new THREE.Vector3(0, 1, 0), -SLAB_Y), hit: new THREE.Vector3() };
  const run = { lastZ: Number.NaN, move: 0, ripple: 0 };
  const yearMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.475), mats.year);
  yearMesh.position.set(0, SLAB_Y + 0.004, 0);
  yearMesh.renderOrder = 2;

  /** The pointer over the canvas (the page's buttons lie above it: listen on the window). */
  function listen(el: HTMLCanvasElement) {
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (pointer.inside) pointer.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      return pointer.inside;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") at(e);
    };
    const down = (e: PointerEvent) => {
      if (at(e)) pointer.clicks.push(pointer.ndc.clone());
      if (e.pointerType !== "mouse") pointer.inside = false;
    };
    const leave = () => {
      pointer.inside = false;
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", down);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }

  function frame({ time, dt, reduced, level, bridge, keys, stations: sts, camera }: FrameInput) {
    const u = top.uniforms;
    u.uTime.value = time;
    u.uMotion.value = reduced ? 0 : 1;
    u.uDetail.value = level === 0 ? 0 : 1;

    // Where the visitor stands, and whether they are walking.
    const view = viewAt(keys, bridge.s);
    u.uCamZ.value = view.z;
    const speed = Number.isNaN(run.lastZ) ? 0 : Math.abs(view.z - run.lastZ) / Math.max(dt, 1e-3);
    run.lastZ = view.z;
    run.move += (Math.min(1, speed / 3) - run.move) * Math.min(1, dt * 4);
    u.uMove.value = run.move;

    // The pointer: where it meets the slab.
    const hitFloor = (ndc: THREE.Vector2) => {
      ray.caster.setFromCamera(ndc, camera);
      return ray.caster.ray.intersectPlane(ray.plane, ray.hit);
    };
    const target = pointer.inside && !reduced && hitFloor(pointer.ndc) ? 1 : 0;
    pointer.strength += (target - pointer.strength) * Math.min(1, dt * 6);
    if (target) u.uPointer.value.set(ray.hit.x, ray.hit.z, pointer.strength);
    else u.uPointer.value.z = pointer.strength;
    for (const c of pointer.clicks.splice(0)) {
      if (reduced || !hitFloor(c)) continue;
      (u.uRipples.value as THREE.Vector4[])[run.ripple].set(ray.hit.x, ray.hit.z, time, 1);
      run.ripple = (run.ripple + 1) % MAX_RIPPLES;
    }

    // The memories: restored (x), and the wave of their return (y, 0–1).
    const now = performance.now();
    (u.uStState.value as THREE.Vector4[]).forEach((v, i) => {
      const st = sts[i];
      if (!st) return;
      const restored = st.piece.kind === "futur" && bridge.restored.has(st.piece.id) ? 1 : 0;
      const start = bridge.scans.get(st.piece.id);
      const k = start != null && !reduced ? (now - start) / 1600 : 1;
      v.set(restored, k > 0 && k < 1 ? k : 0, 0, 0);
    });

    // The year at the visitor's feet, a few steps ahead.
    year.draw(Math.round(view.year));
    // Laid where the visitor looks, turned to face them.
    yearMesh.position.set(-Math.sin(view.yaw) * 4.8, SLAB_Y + 0.004, view.z - Math.cos(view.yaw) * 4.8);
    yearMesh.rotation.set(-Math.PI / 2, 0, view.yaw, "YXZ");
  }

  function dispose() {
    for (const m of Object.values(mats)) m.dispose();
    year.texture.dispose();
    yearMesh.geometry.dispose();
  }

  return { mats, yearMesh, listen, frame, dispose };
}

export function FloatingFloor({
  hall,
  stations,
  keys,
  bridgeRef,
  level,
}: {
  hall: PieceHall;
  stations: Station[];
  keys: Parameters<typeof viewAt>[0];
  bridgeRef: RefObject<Bridge>;
  level: Level;
}) {
  const gl = useThree((s) => s.gl);
  const floor = useMemo(() => makeFloor(hall, stations), [hall, stations]);
  useEffect(() => () => floor.dispose(), [floor]);
  useEffect(() => floor.listen(gl.domElement), [floor, gl]);

  useFrame((s, dt) => {
    const reduced = prefersReducedMotion();
    floor.frame({ time: reduced ? 0 : s.clock.elapsedTime, dt, reduced, level, bridge: bridgeRef.current, keys, stations, camera: s.camera });
  });

  const length = Z_NEAR - Z_FAR;
  const midZ = (Z_NEAR + Z_FAR) / 2;
  return (
    <group>
      {/* The void beneath, lit by the slab. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, (CORRIDOR.START_Z + CORRIDOR.END_Z) / 2]} material={floor.mats.void}>
        <planeGeometry args={[CORRIDOR.HALF * 2, CORRIDOR.START_Z - CORRIDOR.END_Z]} />
      </mesh>
      {/* The slab: its dark body, then its living top. */}
      <mesh position={[0, SLAB_Y - THICK / 2 - 0.002, midZ]} material={floor.mats.side}>
        <boxGeometry args={[HALF_W * 2, THICK, length]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SLAB_Y, midZ]} material={floor.mats.top}>
        <planeGeometry args={[HALF_W * 2, length]} />
      </mesh>
      {/* Its lit underside edge: the light that makes it float. */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * HALF_W, SLAB_Y - THICK - 0.004, midZ]} material={floor.mats.rim}>
          <boxGeometry args={[0.02, 0.012, length]} />
        </mesh>
      ))}
      <primitive object={floor.yearMesh} />
    </group>
  );
}
