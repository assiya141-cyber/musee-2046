"use client";

import { Canvas, useFrame, useThree, type RootState } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import * as THREE from "three";

import { CENTER_Y, Earth, RADIUS, SPIN } from "@/components/globe/earth-globe";
import { circleIn, freshScreen, globeMotion, resetGlobeMotion } from "@/components/globe/globe-motion";
import type { Dictionary } from "@/i18n/types";

import { frameAt, T, YEARS, type Circle, type Frame } from "./timing";

/**
 * The journey from the homepage (2026) to the 2046 hall, drawn over both
 * pages and kept alive across the route change (it is mounted by
 * JourneyProvider in the [lang] layout).
 *
 * One full-screen canvas holds the tunnel and the travelling Earth, which
 * is the homepage's own Earth component: it takes over from the homepage
 * globe at its exact place and angle, and hands over to the dome globe of
 * the hall the same way. The page underneath only changes phase
 * (html[data-journey]): see globals.css.
 *
 * It is mounted ahead of time (on hover or focus of a journey link) with
 * its canvas idle, so the WebGL context is ready when the visitor clicks.
 */

export type Run = { href: string; id: number };

type Props = {
  run: Run | null;
  t: Dictionary["journey"];
  reduced: boolean;
  navigate: (href: string) => void;
  hasArrived: (href: string) => boolean;
  onEnd: () => void;
  /** Filled in by the overlay: skip to the end, or drop the journey (browser Back). */
  controlsRef: RefObject<{ skip: () => void; abort: () => void } | null>;
};

/* ── Tunnel ───────────────────────────────────────────────────────────── */

/*
 * A full-screen pass that draws the night and the space-time tunnel: a
 * wireframe corridor (the same delicate line language as the Earth) seen
 * from inside. Depth along the corridor is 1/r from the vanishing point, so
 * rings and wall lines keep a true perspective while we fly; far rings are
 * dim and fine, near ones bright. Each year is a gate (a ring with clock
 * ticks) that comes at us and passes. At the end, the light ahead widens
 * and becomes the exit, a hole through which the hall shows.
 *
 * Colours are written as sRGB and premultiplied (the canvas is transparent).
 */
const tunnelShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = vec4(position.xy, 0.0, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTravel;
    uniform float uTime;
    uniform float uBackdrop;
    uniform float uAlpha;
    uniform float uWarm;
    uniform float uEnd;
    uniform float uOpen;
    uniform float uAspect;
    uniform vec3 uSway;
    uniform float uGates[4];
    varying vec2 vUv;

    const float TAU = 6.2831853;

    float hash(float n) { return fract(sin(n * 91.345) * 47453.21); }

    // A thin anti-aliased line on every integer of v, about px pixels wide.
    float lineAA(float v, float fw, float px) {
      float d = abs(fract(v + 0.5) - 0.5);
      return 1.0 - smoothstep(0.5 * px * fw, (0.5 * px + 1.0) * fw, d);
    }

    // Lines at equal angles around the vanishing point. The angle is read
    // twice with its seam in different places, so the width never jumps.
    float spokes(vec2 p, float count, float shift, float px) {
      float u1 = atan(p.y, p.x) / TAU * count + shift;
      float u2 = (atan(-p.y, -p.x) / TAU + 0.5) * count + shift;
      return lineAA(u1, min(fwidth(u1), fwidth(u2)), px);
    }

    void main() {
      vec2 screen = (vUv - 0.5) * vec2(uAspect, 1.0) * 2.0;
      // The flight sways a little: the vanishing point drifts, the view rolls.
      vec2 q = screen - uSway.xy;
      float c = cos(uSway.z), s = sin(uSway.z);
      vec2 p = vec2(c * q.x + s * q.y, -s * q.x + c * q.y);
      float r = length(p);

      vec3 gold = vec3(0.95, 0.79, 0.52);
      vec3 ice = vec3(0.74, 0.86, 0.95);
      vec3 tint = mix(ice, gold, uWarm);

      // ── The corridor ──
      float z = 0.6 / max(r, 0.001) + uTravel;
      float near = smoothstep(0.08, 1.3, r);          // 0 far down the tunnel … 1 beside us
      float depthFade = smoothstep(0.03, 0.3, r);

      float rings = lineAA(z * 2.0, fwidth(z * 2.0), 0.6 + near * 0.9);
      // Long wall lines, slowly twisting as we go.
      float walls = spokes(p, 28.0, z * 0.035 + uTime * 0.03, 0.6);
      // Brighter dashes on some of the walls: the speed shows in them.
      float u = atan(p.y, p.x) / TAU * 56.0 + z * 0.035 + uTime * 0.03;
      float id = floor(u + 0.5);
      float dash = fract(z * 0.45 + hash(id + 3.0));
      float dashes = spokes(p, 56.0, z * 0.035 + uTime * 0.03, 0.7)
        * step(0.7, hash(id)) * smoothstep(0.55, 0.75, dash) * (1.0 - smoothstep(0.9, 1.0, dash));

      vec3 light = tint * (rings * (0.16 + 0.42 * near) + walls * (0.05 + 0.14 * near)) * depthFade
        + mix(ice, gold, uWarm * 0.6) * dashes * 0.6 * depthFade;
      light *= uAlpha;

      // ── Year gates: a ring with clock ticks, coming at us ──
      for (int i = 0; i < 4; i++) {
        float g = uGates[i];
        if (g < 0.0) continue;
        float gr = 0.03 / max(1.0 - g, 0.012);       // true perspective: radius ∝ 1 / distance
        float px = 1.0 + 3.5 * g * g;
        // It shows once it is wider than the year in the middle, so it frames the number, never crosses it.
        float a = smoothstep(0.3, 0.48, gr) * (1.0 - smoothstep(0.93, 1.0, g));
        float fw = fwidth(r);
        float ring = 1.0 - smoothstep(0.5 * px * fw, (0.5 * px + 1.0) * fw, abs(r - gr));
        float inner = 1.0 - smoothstep(0.3 * px * fw, (0.3 * px + 1.0) * fw, abs(r - gr * 0.93));
        float ticks = spokes(p, 60.0, 0.0, 0.8 + g * 2.0) * step(gr * 0.93, r) * step(r, gr);
        float halo = exp(-abs(r - gr) / (0.012 + 0.05 * gr)) * 0.35;
        // Gates are the 2030–2046 milestones, cooling from gold to blue.
        vec3 gc = mix(gold, ice, float(i) / 3.0);
        light += gc * (ring * 0.95 + inner * 0.45 + ticks * 0.5 + halo) * a;
      }

      // ── The light ahead, growing into the exit ──
      float glow = exp(-r * mix(9.0, 3.2, uEnd)) * (0.14 + 0.55 * uEnd);
      light += mix(tint, vec3(0.93, 0.95, 1.0), uEnd) * glow * uAlpha;

      // The night, from 2026's deep teal to 2046's space blue.
      vec3 night = mix(vec3(0.024, 0.043, 0.09), vec3(0.02, 0.055, 0.063), uWarm)
        + vec3(0.03, 0.05, 0.08) * exp(-r * 1.5);

      // At arrival the exit widens from the middle and the hall shows through it.
      float hr = pow(uOpen, 1.6) * 2.8;
      float hole = uOpen > 0.0 ? smoothstep(hr - 0.05, hr + 0.03, r) : 1.0;
      float rim = uOpen > 0.0 ? exp(-abs(r - hr) / 0.025) * (1.0 - uOpen) * 0.9 : 0.0;

      float lum = clamp(max(max(light.r, light.g), light.b), 0.0, 1.0);
      float alpha = clamp(uBackdrop + lum * (1.0 - uBackdrop), 0.0, 1.0) * hole;
      vec3 color = (night * uBackdrop + light) * hole + vec3(0.96, 0.92, 0.84) * rim;
      gl_FragColor = vec4(color, max(alpha, rim));
    }
  `,
};

function Tunnel({ frameRef, travelRef }: { frameRef: RefObject<Frame | null>; travelRef: RefObject<number> }) {
  const size = useThree((s) => s.size);
  const material = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTravel: { value: 0 },
      uTime: { value: 0 },
      uBackdrop: { value: 0 },
      uAlpha: { value: 0 },
      uWarm: { value: 1 },
      uEnd: { value: 0 },
      uOpen: { value: 0 },
      uAspect: { value: 1 },
      uSway: { value: new THREE.Vector3() },
      uGates: { value: [-1, -1, -1, -1] },
    }),
    [],
  );
  useFrame(({ clock }) => {
    const u = material.current?.uniforms;
    if (!u) return;
    const f = frameRef.current;
    u.uAspect.value = size.width / Math.max(size.height, 1);
    u.uTravel.value = travelRef.current;
    u.uTime.value = clock.elapsedTime;
    u.uBackdrop.value = f?.backdrop ?? 0;
    u.uAlpha.value = f?.tunnel ?? 0;
    u.uWarm.value = f?.warm ?? 1;
    u.uEnd.value = f?.end ?? 0;
    u.uOpen.value = f?.open ?? 0;
    u.uSway.value.set(f?.sway.x ?? 0, f?.sway.y ?? 0, f?.sway.roll ?? 0);
    for (let i = 0; i < 4; i++) u.uGates.value[i] = f?.gates[i] ?? -1;
  });
  return (
    <mesh frustumCulled={false} renderOrder={-2}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        args={[tunnelShader]}
        uniforms={uniforms}
        transparent
        premultipliedAlpha
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

/* ── Warp streaks ─────────────────────────────────────────────────────── */

const STREAKS = 360;
const DEPTH = 70;

/**
 * Fine lines of light along the tunnel, really in 3D around the camera, so
 * they pass with parallax; they stretch with speed (the acceleration you
 * feel) and fade with distance.
 */
function Streaks({ frameRef }: { frameRef: RefObject<Frame | null> }) {
  const group = useRef<THREE.Group>(null);
  const lines = useRef<THREE.LineSegments>(null);
  // Where each streak is: spread around the tunnel, at every depth.
  const seedsRef = useRef(
    Array.from({ length: STREAKS }, (_, i) => {
      const a = (i / STREAKS) * Math.PI * 2 * 7.13;
      const radius = 0.5 + 3.2 * Math.sqrt(((i * 0.618034) % 1) * 0.9 + 0.1);
      return { x: Math.cos(a) * radius, y: Math.sin(a) * radius, z: -((i * 0.7548777) % 1) * DEPTH, warm: (i * 0.381966) % 1 };
    }),
  );
  const warmUp = useRef(WARM_UP_FRAMES);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(STREAKS * 6), 3));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(STREAKS * 6), 3));
    return g;
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const f = frameRef.current;
    const g = group.current;
    const geo = lines.current?.geometry;
    if (!g || !geo) return;
    const seeds = seedsRef.current;
    const alpha = f?.streaks ?? 0;
    g.visible = alpha > 0.001;
    if (!g.visible && warmUp.current > 0) {
      // Drawn black (invisible) a few times while idle, so its shader is compiled.
      warmUp.current -= 1;
      g.visible = true;
      return;
    }
    if (!g.visible || !f) return;
    // Same sway as the tunnel: a small turn of the head.
    g.rotation.set(f.sway.y * 0.27, -f.sway.x * 0.27, f.sway.roll);

    const v = 5 + f.speed * 9; // world units per second
    const len = 0.08 + v * 0.05;
    const pos = geo.attributes.position.array as Float32Array;
    const col = geo.attributes.color.array as Float32Array;
    const dt = Math.min(delta, 0.1);
    for (let i = 0; i < STREAKS; i++) {
      const s = seeds[i];
      s.z += v * dt;
      if (s.z > 0.5) s.z -= DEPTH;
      const o = i * 6;
      pos[o] = s.x;
      pos[o + 1] = s.y;
      pos[o + 2] = s.z;
      pos[o + 3] = s.x;
      pos[o + 4] = s.y;
      pos[o + 5] = s.z - len;
      // Bright head, dark tail; faint far away.
      const b = alpha * (1 - -s.z / DEPTH) ** 2 * 0.55;
      const w = f.warm * (0.4 + 0.6 * s.warm);
      const r = 0.55 + 0.4 * w;
      const gg = 0.68 + 0.12 * w;
      const bl = 0.85 - 0.45 * w;
      col[o] = r * b;
      col[o + 1] = gg * b;
      col[o + 2] = bl * b;
      col[o + 3] = col[o + 4] = col[o + 5] = 0;
    }
    geo.attributes.position.needsUpdate = true;
    geo.attributes.color.needsUpdate = true;
  });

  return (
    <group ref={group} visible={false}>
      <lineSegments ref={lines} geometry={geometry} frustumCulled={false} renderOrder={-1}>
        <lineBasicMaterial vertexColors transparent blending={THREE.AdditiveBlending} depthTest={false} depthWrite={false} toneMapped={false} />
      </lineSegments>
    </group>
  );
}

/* ── The travelling Earth ─────────────────────────────────────────────── */

const ray = new THREE.Vector3();

/** Places the Earth so that it covers `circle` on screen (client px, full-screen canvas). */
function place(group: THREE.Group, camera: THREE.PerspectiveCamera, w: number, h: number, circle: Circle) {
  const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const k = Math.max((circle.r / (h / 2)) * tanHalf, 1e-4);
  const distance = RADIUS * Math.sqrt(1 + 1 / (k * k));
  ray.set(((circle.x / w) * 2 - 1) * tanHalf * camera.aspect, (1 - (circle.y / h) * 2) * tanHalf, -1).normalize();
  group.position.copy(ray).multiplyScalar(distance);
}

/** Frames drawn with every object visible (and transparent) while idle, so all shaders compile before the click. */
const WARM_UP_FRAMES = 3;

function Traveller({ frameRef, readyRef }: { frameRef: RefObject<Frame | null>; readyRef: RefObject<boolean> }) {
  const group = useRef<THREE.Group>(null);
  const opacity = useRef(0);
  const warmUp = useRef(WARM_UP_FRAMES);
  const invalidate = useThree((s) => s.invalidate);
  // Mounted after its data loads: ask the idle canvas for the warm-up frames.
  useEffect(() => invalidate(), [invalidate]);
  useFrame(({ camera, size }) => {
    const g = group.current;
    const globe = frameRef.current?.globe;
    if (!g) return;
    if (!globe && warmUp.current > 0) {
      warmUp.current -= 1;
      g.visible = true;
      opacity.current = 0;
      g.position.set(0, 0, -12);
      invalidate();
      return;
    }
    readyRef.current = true;
    g.visible = Boolean(globe && globe.opacity > 0.001);
    if (!globe) return;
    opacity.current = globe.opacity;
    place(g, camera as THREE.PerspectiveCamera, size.width, size.height, globe.circle);
  });
  return (
    <group ref={group} visible={false}>
      <group position={[0, -CENTER_Y, 0]}>
        <Earth spin={SPIN} opacity={opacity} />
      </group>
    </group>
  );
}

/** Hands the canvas store to the overlay, so Skip can stop the rendering at once. */
function CanvasHandle({ storeRef }: { storeRef: RefObject<(() => RootState) | null> }) {
  const get = useThree((s) => s.get);
  useEffect(() => {
    storeRef.current = get;
  }, [get, storeRef]);
  return null;
}

/** A failed WebGL context falls back to the reduced (crossfade) journey. */
class CanvasBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/* ── Overlay ──────────────────────────────────────────────────────────── */

export default function JourneyOverlay({ run, t, reduced, navigate, hasArrived, onEnd, controlsRef }: Props) {
  const [failed, setFailed] = useState(false);
  const simple = reduced || failed;

  const frame = useRef<Frame | null>(null);
  const travel = useRef(0);
  const ready = useRef(false);
  const canvasStore = useRef<(() => RootState) | null>(null);

  const root = useRef<HTMLDivElement>(null);
  const backdrop = useRef<HTMLDivElement>(null);
  const timeline = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const yearText = useRef<HTMLParagraphElement>(null);
  const ticks = useRef<(HTMLLIElement | null)[]>([]);
  const skipButton = useRef<HTMLButtonElement>(null);

  // Latest callbacks, read by the clock without restarting it.
  const live = useRef({ navigate, hasArrived, onEnd });
  useEffect(() => {
    live.current = { navigate, hasArrived, onEnd };
  });

  useEffect(() => {
    if (!run) return;
    const html = document.documentElement;
    const overlay = root.current!;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // Start from the homepage globe if it is on screen, else from the middle.
    const home = freshScreen("home");
    const homeVisible = home && home.y + home.r > 0 && home.y - home.r < vh;
    const from: Circle = homeVisible ? home : { x: vw / 2, y: vh * 0.45, r: Math.min(vw, vh) * 0.2 };
    // Where the dome globe is: measured once it draws, computed from its slot
    // before (its canvas waits until we land), guessed until the hall exists.
    const domeGuess: Circle = { x: vw / 2, y: vh * 0.22, r: Math.min(vh * 0.15, vw * 0.3) };
    const dome = (): Circle => {
      const measured = freshScreen("dome");
      if (measured) return measured;
      const slot = document.querySelector('[data-globe-slot="dome"]');
      const box = slot?.getBoundingClientRect();
      return box && box.width > 0 ? circleIn(box) : domeGuess;
    };

    let raf = 0;
    let t0 = -1;
    let waitFrom = -1;
    let last = 0;
    let held = 0;
    let navigated = false;
    let landed = false;
    let decoding = false;
    let imagesReady = false;
    let landedAt = -1;
    let handedAt = -1;
    let skipping = false;
    let done = false;
    const timers: number[] = [];
    let shownYear = -1;

    // The page must not scroll under the journey. Blocking the scrolling input
    // (instead of overflow: hidden) leaves its layout untouched: no scrollbar
    // jump, no canvas resize.
    const scrollKeys = new Set([" ", "PageDown", "PageUp", "ArrowDown", "ArrowUp", "Home", "End"]);
    const blockScroll = (e: Event) => e.preventDefault();
    const blockScrollKeys = (e: KeyboardEvent) => {
      if (scrollKeys.has(e.key) && !(e.target instanceof HTMLButtonElement)) e.preventDefault();
    };
    window.addEventListener("wheel", blockScroll, { passive: false });
    window.addEventListener("touchmove", blockScroll, { passive: false });
    window.addEventListener("keydown", blockScrollKeys);

    // Everything the journey changes outside React, so every exit can undo it.
    const restore = () => {
      cancelAnimationFrame(raf);
      timers.forEach((id) => clearTimeout(id));
      delete html.dataset.journey;
      delete html.dataset.journeyDome;
      window.removeEventListener("wheel", blockScroll);
      window.removeEventListener("touchmove", blockScroll);
      window.removeEventListener("keydown", blockScrollKeys);
      overlay.style.transition = "";
      overlay.style.opacity = "";
      // Hidden and click-through now, without waiting for React to re-render.
      overlay.style.visibility = "hidden";
      overlay.style.pointerEvents = "none";
      resetGlobeMotion();
      frame.current = null;
    };

    html.dataset.journey = "depart";
    overlay.style.transition = "";
    overlay.style.opacity = "1";
    overlay.style.visibility = "";
    overlay.style.pointerEvents = "";
    // Keyboard and screen reader users land on Skip (Escape works too).
    requestAnimationFrame(() => skipButton.current?.focus({ preventScroll: true }));

    const go = () => {
      if (navigated) return;
      navigated = true;
      globeMotion.hidden.dome = true;
      html.dataset.journeyDome = "wait";
      html.dataset.journey = "travel";
      live.current.navigate(run.href);
    };

    const finish = (focus: boolean) => {
      if (done) return;
      done = true;
      restore();
      live.current.onEnd();
      // A task, not an animation frame: it must not wait behind a slow frame.
      if (focus) setTimeout(() => document.getElementById("hall-title")?.focus({ preventScroll: true }), 0);
    };

    // Skip (button or Escape). Stops the drawing at once, goes to the hall
    // now, and fades out as soon as it is there. Driven by timers, not by
    // animation frames, so it completes even on a device that renders slowly.
    const skip = () => {
      if (skipping || done) return;
      skipping = true;
      cancelAnimationFrame(raf);
      canvasStore.current?.().setFrameloop("never");
      if (skipButton.current) skipButton.current.hidden = true;
      go();
      const startedAt = performance.now();
      const reveal = () => {
        delete html.dataset.journey;
        delete html.dataset.journeyDome;
        globeMotion.hidden.dome = false;
        overlay.style.pointerEvents = "none";
        overlay.style.transition = "opacity 260ms ease-out";
        overlay.style.opacity = "0";
        timers.push(window.setTimeout(() => finish(true), 280));
      };
      const waitForHall = () => {
        // The hall is there (or 8 s have passed on a very slow network): reveal it.
        if (live.current.hasArrived(run.href) || performance.now() - startedAt > 8000) reveal();
        else timers.push(window.setTimeout(waitForHall, 30));
      };
      waitForHall();
    };

    const showYear = (i: number) => {
      if (i === shownYear) return;
      shownYear = i;
      if (yearText.current) {
        yearText.current.textContent = String(YEARS[i]);
        yearText.current.animate(
          [
            { opacity: 0, transform: "scale(0.55)", filter: "blur(6px)" },
            { opacity: 1, transform: "none", filter: "blur(0)" },
          ],
          { duration: 420, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
        );
      }
      ticks.current.forEach((li, k) => li?.toggleAttribute("data-reached", k <= i));
    };

    const tick = (now: number) => {
      if (skipping || done) return;
      raf = requestAnimationFrame(tick);
      // Wait for the canvas (normally ready already: it drew a first, invisible
      // frame when it was mounted on hover), but never more than 700 ms.
      if (waitFrom < 0) waitFrom = now;
      if (!simple && !ready.current && now - waitFrom < 700) return;
      if (t0 < 0) {
        t0 = now;
        last = now;
        if (!simple && homeVisible) globeMotion.hidden.home = true;
      }
      const dt = Math.min(now - last, 100);
      last = now;

      const onHall = navigated && live.current.hasArrived(run.href);
      // The hall is there: decode its images (not painted yet, see globals.css).
      if (onHall && !decoding) {
        decoding = true;
        // Only those in view: off-screen lazy images (the card strip on phones)
        // never load until scrolled to, and must not hold the arrival.
        const images = [...document.querySelectorAll<HTMLImageElement>(".journey-page img")].filter((img) => {
          const box = img.getBoundingClientRect();
          return box.width > 0 && box.bottom > 0 && box.top < vh && box.right > 0 && box.left < vw;
        });
        const decoded = Promise.allSettled(images.map((img) => img.decode()));
        const enough = new Promise((resolve) => timers.push(window.setTimeout(resolve, 2500)));
        void Promise.race([decoded, enough]).then(() => {
          imagesReady = true;
        });
      }
      const arrived = onHall && imagesReady;

      if (simple) {
        // Reduced motion: a short fade through night, "2026 → 2046", no tunnel.
        const elapsed = now - t0;
        if (elapsed > 250) go();
        const out = arrived ? Math.max(0, elapsed - Math.max(650, held)) : 0;
        if (!arrived) held = elapsed;
        if (backdrop.current) backdrop.current.style.opacity = String(Math.min(1, elapsed / 250) * (1 - Math.min(1, out / 300)));
        if (timeline.current) timeline.current.style.opacity = String(Math.min(1, elapsed / 250) * (1 - Math.min(1, out / 200)));
        if (arrived && out > 0 && html.dataset.journey !== "arrive") html.dataset.journey = "arrive";
        if (out > 320 || elapsed > 7000) finish(true);
        return;
      }

      // The clock stops at the arrival until the hall is there (slow network), up to 6 s.
      // Test hook: window.__journeyAt pins the clock (ms) so a frame can be inspected.
      const pinned = (window as { __journeyAt?: number }).__journeyAt;
      let t = typeof pinned === "number" ? pinned : now - t0 - held;
      if (typeof pinned !== "number" && t > T.ARRIVE && !arrived && held < 6000) {
        held += t - T.ARRIVE;
        t = T.ARRIVE;
      }
      if (t >= T.NAVIGATE) go();
      if (t >= T.ARRIVE && arrived && html.dataset.journey !== "arrive") html.dataset.journey = "arrive";

      const f = frameAt(t, from, dome(), vw, vh);
      frame.current = f;
      travel.current += (dt / 1000) * f.speed;
      globeMotion.boost = f.boost;

      // Landed: the dome globe may now create its canvas. The travelling Earth
      // holds its place until the dome globe has drawn (and measured) itself,
      // then the dome one shows: the same Earth, same place, same angle.
      if (!landed && t >= T.LAND) {
        landed = true;
        landedAt = performance.now();
        delete html.dataset.journeyDome;
      }
      if (landed && handedAt < 0 && (globeMotion.screens.dome?.at ?? 0) > landedAt) {
        handedAt = now;
        globeMotion.hidden.dome = false;
      }

      if (timeline.current) timeline.current.style.opacity = String(f.timeline);
      if (bar.current) bar.current.style.transform = `scaleX(${f.progress})`;
      if (t >= T.YEARS[0]) showYear(f.year);
      if (skipButton.current) skipButton.current.hidden = t >= T.ARRIVE;

      if ((t >= T.END && handedAt >= 0 && now - handedAt > 120) || t >= T.HANDOVER_MAX) finish(true);
    };
    raf = requestAnimationFrame(tick);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") skip();
    };
    window.addEventListener("keydown", onKey);
    // Browser Back (or Forward) during the journey: stop and leave the visitor where history took them.
    const onPop = () => finish(false);
    window.addEventListener("popstate", onPop);
    controlsRef.current = { skip, abort: () => finish(false) };

    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
      controlsRef.current = null;
      // Unmounted mid-way (route left by other means): leave the page clean.
      if (!done) restore();
    };
  }, [run, simple, controlsRef]);

  const active = Boolean(run);
  if (simple && !active) return null;

  return (
    <div
      ref={root}
      className="journey-overlay fixed inset-0 z-[70]"
      style={{ visibility: active ? "visible" : "hidden", pointerEvents: active ? "auto" : "none" }}
    >
      <div aria-hidden className="absolute inset-0">
        {simple && <div ref={backdrop} className="journey-backdrop absolute inset-0 opacity-0" />}
        {!simple && (
          <CanvasBoundary onFail={() => setFailed(true)}>
            <Canvas
              className="!absolute inset-0"
              dpr={[1, 1.5]}
              // Idle, it renders once ("demand"): the shaders compile before the click.
              frameloop={active ? "always" : "demand"}
              camera={{ fov: 30, position: [0, 0, 0], near: 0.01, far: 200 }}
              gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
              onCreated={({ gl }) => {
                gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
              }}
            >
              <CanvasHandle storeRef={canvasStore} />
              <Tunnel frameRef={frame} travelRef={travel} />
              <Streaks frameRef={frame} />
              <Suspense fallback={null}>
                <Traveller frameRef={frame} readyRef={ready} />
              </Suspense>
            </Canvas>
          </CanvasBoundary>
        )}

        {/* The timeline: the year passing, over a line that fills from 2026 to 2046. */}
        <div ref={timeline} className="absolute inset-0 grid place-items-center opacity-0">
          {simple ? (
            <p className="journey-year text-gold font-latin">
              2026 <span className="text-ivory/70">→</span> 2046
            </p>
          ) : (
            <>
              <p ref={yearText} className="journey-year text-gold font-latin">
                2026
              </p>
              <div className="absolute inset-x-0 bottom-[clamp(5rem,14svh,9rem)] flex justify-center">
                <div className="relative w-[min(88vw,38rem)]">
                  {/* The line runs from the first year's centre to the last one's (columns of 20 %). */}
                  <div className="mx-[10%] h-px bg-ivory/20" />
                  <div ref={bar} className="absolute inset-x-[10%] top-0 h-px origin-left scale-x-0 bg-gold-light rtl:origin-right" />
                  <ol className="font-latin mt-3 grid grid-cols-5 text-center text-[clamp(0.85rem,1vw,1rem)] text-ivory-dim">
                    {YEARS.map((year, i) => (
                      <li
                        key={year}
                        ref={(el) => {
                          ticks.current[i] = el;
                        }}
                        className="journey-tick"
                      >
                        {year}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {active && !simple && (
        <button
          ref={skipButton}
          type="button"
          onClick={() => controlsRef.current?.skip()}
          className="type-ui absolute bottom-[clamp(1rem,3svh,2rem)] end-[clamp(1.25rem,5.2vw,6rem)] flex items-center gap-3 rounded-full border border-ivory/30 px-5 py-2.5 text-ivory-dim transition-colors hover:border-gold-light hover:text-gold-light"
        >
          {t.skip}
          <kbd className="font-latin rounded border border-ivory/25 px-1.5 text-[0.8em] pointer-coarse:hidden">Esc</kbd>
        </button>
      )}
    </div>
  );
}

