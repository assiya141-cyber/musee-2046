"use client";

import { Environment, Lightformer, PerformanceMonitor, useFBO } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

import { CORRIDOR_READY } from "@/components/hall-entry/entry-store";
import type { PieceHall } from "@/content/pieces";

import { quadMatrix } from "../museum/room-frame";
import { materials } from "../museum/scene/common";
import { NovaModel, type NovaCue } from "../nova/nova-model";
import { EraDriver } from "../museum/scene/era-driver";
import { Sky } from "../museum/scene/sky-city";
import { CORRIDOR, pictureCorners, viewAt, vitrineCorners, type HallPiece, type Station } from "./corridor-layout";
import { easeScan, prefersReducedMotion, SCAN_MS } from "./ease";
import { FloatingFloor, SLAB_Y } from "./floating-floor";
import { HeroPiece } from "./hero-objects";
import { drawPieceArt, drawPlate, fontsOf } from "./piece-art";
import { drawMakersArt, loadPortrait } from "./makers-art";
import { cachedPiecePhoto, loadPiecePhoto } from "./piece-photos";

/**
 * The hall's corridor in 3D (reference/DESIGN.md §4.3, §6, §7.1).
 *
 * The page drives it through `bridge`, a plain object both sides share
 * (the scene reads it every frame, nothing re-renders): where to stand on
 * the track, which memories are restored, the Time Lens. The scene writes
 * back where each vitrine is on screen, onto its DOM twin (the focusable,
 * clickable button over it), so the HTML and the 3D never drift apart.
 *
 * Quality (reference/DESIGN.md §9), set by drei's PerformanceMonitor:
 * 2 High: reflections, pixel ratio up to 1.75, the lens.
 * 1 Medium: no reflections. 0 Low: pixel ratio 1; the lens draws its
 * extra pass only while it is over a piece.
 */

export type Quad = [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }, { x: number; y: number }];

export type Bridge = {
  /** Where to go on the track (0–1); `jump`: no easing (reduced motion). */
  target: { s: number; jump: boolean };
  /** Where the camera is now on the track. */
  s: number;
  twins: (HTMLElement | null)[];
  /** Each picture on screen (css px from the canvas' corner), for the lens. */
  quads: (Quad | null)[];
  lens: { on: boolean; x: number; y: number; r: number };
  /** Restored memories, and when their scan line started (this visit). */
  restored: Set<string>;
  scans: Map<string, number>;
  /** The archive piece under the lens (the page announces it). */
  overId: string | null;
  onLensOver: (id: string | null) => void;
  /**
   * Stepping in from the rotunda's doorway: 0 when done, -1 while waiting at
   * the door (behind the doorway's light), -2 to step in from the next frame
   * drawn, or when the step started.
   */
  arrive: number;
  /** Called once the step in is done. */
  onArrived: () => void;
};

/** The step in from the door: how far back it starts (m), and how long it lasts. */
const ARRIVE_BACK = 2.2;
export const ARRIVE_MS = 1800;
const easeInOut = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/** Tells the entry (hall-entry/) that the corridor is on screen, once. */
let announced: Bridge | null = null;

export function makeBridge(): Bridge {
  return {
    target: { s: 0, jump: true },
    s: 0,
    twins: [],
    quads: [],
    lens: { on: false, x: 0, y: 0, r: 80 },
    restored: new Set(),
    scans: new Map(),
    overId: null,
    onLensOver: () => {},
    arrive: 0,
    onArrived: () => {},
  };
}

export type Level = 0 | 1 | 2;

/* ── The fading-memory picture (reference/DESIGN.md §6) ───────────────── */

/** Shared by every picture: the lens pass flips uShowFuture for one render. */
const globals = {
  uShowFuture: { value: 0 },
  uTime: { value: 0 },
  uNoise: { value: 1 },
};

/** Per frame (never during render): the time, the grain, and which side of the memory the next render shows. */
function setGlobals(next: { time?: number; noise?: number; showFuture?: number }) {
  if (next.time !== undefined) globals.uTime.value = next.time;
  if (next.noise !== undefined) globals.uNoise.value = next.noise;
  if (next.showFuture !== undefined) globals.uShowFuture.value = next.showFuture;
}

const pictureShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D uMap;
    uniform sampler2D uFuture;
    uniform float uHasFuture;
    uniform float uShowFuture;
    uniform float uFaded;
    uniform float uScan;
    uniform float uTime;
    uniform float uNoise;
    uniform vec2 uTexel;
    varying vec2 vUv;

    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

    void main() {
      if (uShowFuture > 0.5 && uHasFuture > 0.5) {
        gl_FragColor = texture2D(uFuture, vUv);
        #include <colorspace_fragment>
        return;
      }
      vec4 clear = texture2D(uMap, vUv);
      // Faded: blur(2px) grayscale(.6), with a moving gold grain.
      vec3 b = vec3(0.0);
      for (int i = -1; i <= 1; i++)
        for (int j = -1; j <= 1; j++)
          b += texture2D(uMap, vUv + vec2(float(i), float(j)) * uTexel * 2.0).rgb;
      b /= 9.0;
      float g = dot(b, vec3(0.299, 0.587, 0.114));
      vec3 faded = mix(b, vec3(g), 0.6);
      float n = hash(floor(vUv * vec2(160.0, 120.0)) + floor(uTime * 12.0));
      faded += vec3(0.83, 0.64, 0.35) * step(0.86, n) * 0.5 * uNoise;

      float f = uFaded;
      float glow = 0.0;
      if (uScan >= 0.0) {
        // The scan line runs from the top down: restored above it.
        float line = 1.0 - uScan;
        f = step(vUv.y, line);
        glow = exp(-abs(vUv.y - line) * 60.0);
      }
      vec3 col = mix(clear.rgb, faded, f);
      float alpha = mix(1.0, 0.35, f);
      col += vec3(1.0, 0.92, 0.76) * glow * 1.2;
      gl_FragColor = vec4(col, max(alpha, glow));
      #include <colorspace_fragment>
    }
  `,
};

function canvasTexture(w: number, h: number) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return { canvas, ctx: canvas.getContext("2d")!, texture };
}

/** Redraws once the site's faces are loaded (canvas text needs them in memory). */
function whenFontsReady(draw: () => void) {
  draw();
  const css = getComputedStyle(document.documentElement);
  const families = ["--font-inter", "--font-plex-arabic"].map((v) => css.getPropertyValue(v).trim()).filter(Boolean);
  void Promise.all(families.map((f) => document.fonts.load(`600 48px ${f}`).catch(() => null)))
    .then(() => document.fonts.ready)
    .then(draw);
}

/* ── A vitrine ────────────────────────────────────────────────────────── */

type VitrineMats = { picture: THREE.ShaderMaterial; plate: THREE.MeshBasicMaterial };

function makeVitrineMaterials(piece: HallPiece, tag: string, rtl: boolean, invalidate: () => void): VitrineMats {
  const art = canvasTexture(1024, 768);
  // Under the lens: the people behind the piece when they are known (makers-art.ts), else the piece in 2046.
  const people = piece.makers?.people.length ? piece.makers : null;
  const future = people || piece.future2046 ? canvasTexture(1024, 768) : null;
  const plate = canvasTexture(1024, 200);
  const paint = () => {
    const fonts = fontsOf(rtl);
    drawPieceArt(art.ctx, piece, { tag, rtl, fonts, photo: cachedPiecePhoto(piece.id) });
    art.texture.needsUpdate = true;
    if (future && people) drawMakersArt(future.ctx, people, fonts, rtl);
    else if (future) drawPieceArt(future.ctx, piece, { tag, rtl, fonts, in2046: true, photo: cachedPiecePhoto(piece.id, true) });
    if (future) future.texture.needsUpdate = true;
    drawPlate(plate.ctx, piece, fonts, rtl);
    plate.texture.needsUpdate = true;
    invalidate();
  };
  whenFontsReady(paint);
  // The pictures (piece-photos.ts) replace the drawing once loaded.
  void Promise.all([
    loadPiecePhoto(piece.id),
    people ? Promise.all(people.people.map((p) => loadPortrait(p.portrait.src))) : future ? loadPiecePhoto(piece.id, true) : null,
  ]).then(paint);
  const picture = new THREE.ShaderMaterial({
    ...pictureShader,
    uniforms: {
      uMap: { value: art.texture },
      uFuture: { value: future?.texture ?? art.texture },
      uHasFuture: { value: future ? 1 : 0 },
      uFaded: { value: piece.kind === "futur" ? 1 : 0 },
      uScan: { value: -1 },
      uTexel: { value: new THREE.Vector2(1 / 1024, 1 / 768) },
      ...globals,
    },
    transparent: true,
    toneMapped: false,
  });
  return { picture, plate: new THREE.MeshBasicMaterial({ map: plate.texture, toneMapped: false }) };
}

/** Every vitrine's materials, made once for the hall (the vitrines draw them, the rig animates them). */
function useVitrineMaterials(stations: Station[], tags: { archive: string; futur: string }, rtl: boolean) {
  const invalidate = useThree((s) => s.invalidate);
  const all = useMemo(
    () => stations.map((st) => makeVitrineMaterials(st.piece, st.piece.kind === "archive" ? tags.archive : tags.futur, rtl, invalidate)),
    [stations, tags, rtl, invalidate],
  );
  useEffect(
    () => () => {
      for (const m of all) {
        m.picture.uniforms.uMap.value.dispose();
        m.picture.uniforms.uFuture.value.dispose();
        m.picture.dispose();
        m.plate.map?.dispose();
        m.plate.dispose();
      }
    },
    [all],
  );
  return all;
}

/** DESIGN1 §2.4: bronze is the light on the pieces and their metal frames. */
let bronzeFrame: THREE.MeshStandardMaterial | null = null;
function frameMaterial() {
  bronzeFrame ??= new THREE.MeshStandardMaterial({ color: "#c99a5b", metalness: 0.85, roughness: 0.38, envMapIntensity: 0.6 });
  return bronzeFrame;
}

function Vitrine({ st, mats }: { st: Station; mats: VitrineMats }) {
  const { HALF, PICTURE_W: W, PICTURE_H: H, PICTURE_Y: Y } = CORRIDOR;
  const m = materials();
  // Local frame: x along the wall (to the right when facing it), y up, z out of the wall.
  const rotation: [number, number, number] = [0, st.side === -1 ? Math.PI / 2 : -Math.PI / 2, 0];
  const position: [number, number, number] = [st.side * HALF, 0, st.z];
  const F = 0.035;
  const frame = frameMaterial();
  return (
    <group position={position} rotation={rotation}>
      {/* Backing: the faded picture shows this dark glass through it. */}
      <mesh position={[0, Y, 0.06]} material={m.signGlass}>
        <planeGeometry args={[W + F * 2, H + F * 2]} />
      </mesh>
      <mesh position={[0, Y, 0.075]} material={mats.picture}>
        <planeGeometry args={[W, H]} />
      </mesh>
      {/* A slim bronze frame: the picture melts into the black inside it. */}
      <mesh position={[0, Y + H / 2 + F / 2, 0.1]} material={frame}>
        <boxGeometry args={[W + F * 2, F, 0.05]} />
      </mesh>
      <mesh position={[0, Y - H / 2 - F / 2, 0.1]} material={frame}>
        <boxGeometry args={[W + F * 2, F, 0.05]} />
      </mesh>
      <mesh position={[-W / 2 - F / 2, Y, 0.1]} material={frame}>
        <boxGeometry args={[F, H, 0.05]} />
      </mesh>
      <mesh position={[W / 2 + F / 2, Y, 0.1]} material={frame}>
        <boxGeometry args={[F, H, 0.05]} />
      </mesh>
      {/* A light line above, and the label plate below. */}
      <mesh position={[0, Y + H / 2 + 0.2, 0.12]} material={m.warmLight}>
        <boxGeometry args={[W * 0.7, 0.02, 0.02]} />
      </mesh>
      <mesh position={[0, Y - H / 2 - 0.36, 0.09]} material={mats.plate}>
        <planeGeometry args={[1.25, 0.245]} />
      </mesh>
      <pointLight position={[0, Y + 0.6, 1.6]} color="#ffdcb0" intensity={5} distance={5.5} decay={1.5} />
    </group>
  );
}

/* ── The corridor ─────────────────────────────────────────────────────── */

function textPlane(lines: { text: string; size: number; font: string; color: string; spacing?: number }[], w: number, h: number, rtl: boolean) {
  const t = canvasTexture(w, h);
  whenFontsReady(() => {
    const { ctx } = t;
    ctx.clearRect(0, 0, w, h);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = rtl ? "rtl" : "ltr";
    const total = lines.reduce((a, l) => a + l.size * 1.25, 0);
    let y = h / 2 - total / 2;
    for (const l of lines) {
      ctx.font = `600 ${l.size}px ${l.font}`;
      ctx.fillStyle = l.color;
      if ("letterSpacing" in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${l.spacing ?? 0}px`;
      ctx.fillText(l.text, w / 2, y + (l.size * 1.25) / 2);
      y += l.size * 1.25;
    }
    t.texture.needsUpdate = true;
  });
  return new THREE.MeshBasicMaterial({ map: t.texture, transparent: true, depthWrite: false, toneMapped: false });
}

function Shell({ stations, labels, rtl }: { stations: Station[]; labels: { past: string; future: string; today: string }; rtl: boolean }) {
  const { HALF, HEIGHT, START_Z, END_Z } = CORRIDOR;
  const m = materials();
  const length = START_Z - END_Z;
  const midZ = (START_Z + END_Z) / 2;

  const local = useMemo(() => {
    const fonts = fontsOf(rtl);
    const latin = fontsOf(false);
    return {
      // DESIGN1 surfaces: charcoal walls, a black ceiling; the pieces carry the light.
      wall: new THREE.MeshStandardMaterial({ color: "#151515", metalness: 0.2, roughness: 0.7, envMapIntensity: 0.4 }),
      ceiling: new THREE.MeshStandardMaterial({ color: "#0a0a0a", metalness: 0.3, roughness: 0.6 }),
      past: textPlane(
        [
          { text: "2006 — 2026", size: 120, font: latin.year, color: "#f5f5f7" },
          { text: rtl ? labels.past : labels.past.toUpperCase(), size: 54, font: fonts.text, color: "#86868b", spacing: rtl ? 0 : 10 },
        ],
        1024,
        320,
        rtl,
      ),
      future: textPlane(
        [
          { text: "2027 — 2046", size: 120, font: latin.year, color: "#ff791b" },
          { text: rtl ? labels.future : labels.future.toUpperCase(), size: 54, font: fonts.text, color: "#86868b", spacing: rtl ? 0 : 10 },
        ],
        1024,
        320,
        rtl,
      ),
      today: textPlane([{ text: `${labels.today} · 2026`, size: 64, font: fonts.text, color: "#f5f5f7", spacing: rtl ? 0 : 6 }], 1024, 128, rtl),
      end: textPlane([{ text: "2046", size: 300, font: latin.year, color: "#ff791b" }], 1024, 400, false),
    };
  }, [labels, rtl]);

  // Between the past and the future: a dashed gold line across the floor.
  const boundary = stations.length > 3 ? (stations[2].z + stations[3].z) / 2 : -20;
  const pilasters = useMemo(() => {
    const zs: number[] = [];
    for (let z = START_Z - 1.5; z > END_Z; z -= CORRIDOR.SPACING / 2) zs.push(z);
    return zs.filter((z) => stations.every((st) => Math.abs(st.z - z) > 1.6));
  }, [stations, START_Z, END_Z]);
  const ribs = useMemo(() => {
    const zs: number[] = [];
    for (let z = START_Z; z > END_Z; z -= 3.5) zs.push(z);
    return zs;
  }, [START_Z, END_Z]);
  const pastZ = stations[1]?.z ?? -13;
  const futureZ = stations[4]?.z ?? -34;

  return (
    <group>
      {/* The floor is the living, floating slab (floating-floor.tsx). */}
      {/* Walls, with a warm cornice light and a skirting line. */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * HALF, HEIGHT / 2, midZ]} rotation={[0, -side * (Math.PI / 2), 0]} material={local.wall}>
            <planeGeometry args={[length, HEIGHT]} />
          </mesh>
          <mesh position={[side * (HALF - 0.05), HEIGHT - 0.35, midZ]} material={m.warmSoft}>
            <boxGeometry args={[0.04, 0.04, length]} />
          </mesh>
          <mesh position={[side * (HALF - 0.03), 0.12, midZ]} material={m.champagne}>
            <boxGeometry args={[0.06, 0.24, length]} />
          </mesh>
          {pilasters.map((z) => (
            <mesh key={z} position={[side * (HALF - 0.08), HEIGHT / 2, z]} material={m.champagne}>
              <boxGeometry args={[0.16, HEIGHT, 0.26]} />
            </mesh>
          ))}
        </group>
      ))}
      {/* The ceiling: two dark bands and a glass roof between, open onto the sky of the year. */}
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (HALF - 1.05), HEIGHT, midZ]} rotation={[Math.PI / 2, 0, 0]} material={local.ceiling}>
          <planeGeometry args={[2.1, length]} />
        </mesh>
      ))}
      {ribs.map((z) => (
        <mesh key={z} position={[0, HEIGHT + 0.05, z]} material={m.steel}>
          <boxGeometry args={[HALF * 2, 0.08, 0.08]} />
        </mesh>
      ))}
      {[-1.5, 1.5].map((x) => (
        <mesh key={x} position={[x, HEIGHT - 0.02, midZ]} material={m.warmLight}>
          <boxGeometry args={[0.03, 0.03, length]} />
        </mesh>
      ))}
      {/* The opposite walls name the two halves of the corridor. */}
      <mesh position={[HALF - 0.02, 3.1, pastZ]} rotation={[0, -Math.PI / 2, 0]} material={local.past}>
        <planeGeometry args={[3.6, 1.125]} />
      </mesh>
      <mesh position={[-HALF + 0.02, 3.1, futureZ]} rotation={[0, Math.PI / 2, 0]} material={local.future}>
        <planeGeometry args={[3.6, 1.125]} />
      </mesh>
      {/* Today: its line is drawn by the floor; here, its name. */}
      <mesh position={[0, SLAB_Y + 0.006, boundary + 0.55]} rotation={[-Math.PI / 2, 0, 0]} material={local.today}>
        <planeGeometry args={[3.2, 0.4]} />
      </mesh>
      {/* The far end: 2046 in gold on the end wall. */}
      <mesh position={[0, HEIGHT / 2, END_Z]} material={local.wall}>
        <planeGeometry args={[HALF * 2, HEIGHT]} />
      </mesh>
      <mesh position={[0, 2.6, END_Z + 0.03]} material={local.end}>
        <planeGeometry args={[4.4, 1.72]} />
      </mesh>
      <pointLight position={[0, 3.2, END_Z + 3]} color="#9af2cc" intensity={10} distance={10} decay={1.5} />
      <mesh position={[0, HEIGHT / 2, START_Z]} rotation={[0, Math.PI, 0]} material={local.wall}>
        <planeGeometry args={[HALF * 2, HEIGHT]} />
      </mesh>
    </group>
  );
}

/* ── NOVA at the far end ─────────────────────────────────────────────── */

/** NOVA's size in the corridor (her model is about 2.2 units tall). */
const NOVA_SCALE = 0.7;
const noDraw = () => {};

/**
 * NOVA, the guide, waits at the far end of the corridor under "2046" and
 * welcomes the visitor: she floats, blinks and faces the way in. Under
 * reduced motion she stands still. She uses the corridor's own light.
 */
function NovaGuide({ rtl }: { rtl: boolean }) {
  const cue = useRef<NovaCue>({
    look: null,
    presenting: false,
    lookAt: 0,
    rect: null,
    inward: rtl ? 1 : -1,
    appear: Number.NEGATIVE_INFINITY,
    wave: [0, 0],
    talk: [0, 0],
    happy: [0, 0],
    hop: Number.NEGATIVE_INFINITY,
    face: [0, Number.POSITIVE_INFINITY],
  });
  const reduced = useMemo(() => prefersReducedMotion(), []);
  return (
    <group position={[0, SLAB_Y + 1.24 * NOVA_SCALE, CORRIDOR.END_Z + 3]} scale={NOVA_SCALE}>
      <NovaModel cue={cue} reduced={reduced} register={noDraw} studio={false} />
    </group>
  );
}

function Reflections() {
  return (
    <Environment frames={1} resolution={128}>
      <color attach="background" args={["#05070f"]} />
      <Lightformer form="rect" intensity={1.1} color="#ffd29a" scale={[2, 60, 1]} position={[0, 6, -20]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={0.6} color="#ffcf96" scale={[60, 1, 1]} position={[-6, 4, -20]} rotation={[0, Math.PI / 2, 0]} />
      <Lightformer form="rect" intensity={0.6} color="#ffcf96" scale={[60, 1, 1]} position={[6, 4, -20]} rotation={[0, -Math.PI / 2, 0]} />
      <Lightformer form="rect" intensity={0.5} color="#4f6fc0" scale={[30, 30, 1]} position={[0, 16, -20]} rotation={[Math.PI / 2, 0, 0]} />
    </Environment>
  );
}

/* ── The Time Lens pass (reference/DESIGN.md §6) ──────────────────────── */

const lensShader = {
  uniforms: {
    uScene: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uLens: { value: new THREE.Vector3(0, 0, 80) },
  },
  vertexShader: /* glsl */ `
    void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D uScene;
    uniform vec2 uRes;
    uniform vec3 uLens;
    void main() {
      vec2 d = (gl_FragCoord.xy - uLens.xy) / uLens.z;
      float r = length(d);
      if (r > 1.0) discard;
      // A glass bead: refraction .3 (bends towards the rim), chromatic aberration .01.
      float cap = sqrt(1.0 - r * r);
      vec2 bend = d * (1.0 - cap) * 0.3 * uLens.z;
      vec2 uv = (gl_FragCoord.xy - bend) / uRes;
      vec2 ca = d * 0.01;
      vec3 col = vec3(
        texture2D(uScene, uv + ca).r,
        texture2D(uScene, uv).g,
        texture2D(uScene, uv - ca).b
      );
      // A soft sheen at the top of the glass.
      col += vec3(0.95, 0.86, 0.66) * smoothstep(0.55, 1.0, r) * 0.12;
      col += vec3(1.0) * smoothstep(0.35, 0.0, length(d - vec2(-0.35, 0.45))) * 0.06;
      gl_FragColor = vec4(col, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }
  `,
};

/* ── The camera, the twins, the lens: one frame ───────────────────────── */

const v = new THREE.Vector3();

function Rig({
  stations,
  keys,
  bridgeRef,
  mats,
  lensOn,
  cheap,
}: {
  stations: Station[];
  keys: Parameters<typeof viewAt>[0];
  bridgeRef: RefObject<Bridge>;
  mats: VitrineMats[];
  lensOn: boolean;
  /** Low quality: the lens's extra pass only while it is over a piece. */
  cheap: boolean;
}) {
  const fbo = useFBO({ samples: 4 });
  const lens = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
    const material = new THREE.ShaderMaterial({ ...lensShader, uniforms: THREE.UniformsUtils.clone(lensShader.uniforms), depthTest: false, depthWrite: false });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.frustumCulled = false;
    const s = new THREE.Scene();
    s.add(mesh);
    material.uniforms.uScene.value = fbo.texture;
    return { scene: s, material, camera: new THREE.OrthographicCamera() };
  }, [fbo]);
  useEffect(() => () => lens.material.dispose(), [lens]);

  // Everything three.js is taken from the frame's state: it is changed here, after render.
  useFrame((state, dt) => {
    const { gl, scene, camera, size } = state;
    const bridge = bridgeRef.current;
    // This frame is the corridor's first on screen: the black of the entry may lift.
    if (announced !== bridge) {
      announced = bridge;
      window.dispatchEvent(new Event(CORRIDOR_READY));
    }
    const reduced = prefersReducedMotion();
    const now = performance.now();
    setGlobals({ time: reduced ? 0 : state.clock.elapsedTime, noise: reduced ? 0 : 1 });

    // Move along the track.
    const t = bridge.target;
    if (t.jump || reduced) bridge.s = t.s;
    else bridge.s += (t.s - bridge.s) * (1 - Math.exp(-Math.min(dt, 0.1) * 5));
    const view = viewAt(keys, bridge.s);
    const cam = camera as THREE.PerspectiveCamera;
    const aspect = size.width / Math.max(1, size.height);
    const fov = aspect < 1 ? 74 : aspect < 1.4 ? 64 : 56;
    if (cam.fov !== fov) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    cam.rotation.order = "YXZ";
    // Coming in from the rotunda: a step back at the door, then into the hall.
    let back = 0;
    if (bridge.arrive === -2) bridge.arrive = now;
    if (bridge.arrive !== 0) {
      const k = bridge.arrive < 0 ? 0 : Math.min(1, (now - bridge.arrive) / ARRIVE_MS);
      back = reduced ? 0 : (1 - easeInOut(k)) * ARRIVE_BACK;
      if (k >= 1) {
        bridge.arrive = 0;
        bridge.onArrived();
      }
    }
    cam.position.set(0, CORRIDOR.EYE, view.z + back);
    // Slightly down: the living floor is part of the view (level at the door).
    cam.rotation.set(-0.06 + (back / ARRIVE_BACK) * 0.05, view.yaw, 0);
    cam.updateMatrixWorld();

    // The memories: faded, scanning, or restored.
    stations.forEach((st, i) => {
      const u = mats[i].picture.uniforms;
      if (st.piece.kind !== "futur") return;
      const restored = bridge.restored.has(st.piece.id);
      const start = bridge.scans.get(st.piece.id);
      if (!restored) {
        u.uFaded.value = 1;
        u.uScan.value = -1;
      } else if (start != null && !reduced && now - start < SCAN_MS) {
        u.uScan.value = easeScan((now - start) / SCAN_MS);
      } else {
        u.uFaded.value = 0;
        u.uScan.value = -1;
      }
    });

    // Each vitrine's twin, laid exactly over it.
    stations.forEach((st, i) => {
      const el = bridge.twins[i];
      const pts = vitrineCorners(st).map(([x, y, z]) => {
        v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
        if (v.z > -0.2) return null;
        v.set(x, y, z).project(cam);
        return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height };
      });
      const pic = pictureCorners(st).map(([x, y, z]) => {
        v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
        if (v.z > -0.2) return null;
        v.set(x, y, z).project(cam);
        return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height };
      });
      bridge.quads[i] = pic.every(Boolean) ? (pic as Quad) : null;
      if (!el) return;
      if (pts.some((p) => !p)) {
        el.dataset.offscreen = "";
        return;
      }
      const [p0, p1, p2, p3] = pts as Quad;
      const w = Math.max(40, Math.hypot(p1.x - p0.x, p1.y - p0.y), Math.hypot(p2.x - p3.x, p2.y - p3.y));
      const h = w / ((CORRIDOR.PICTURE_W + 0.4) / (CORRIDOR.PICTURE_H + 0.82));
      el.style.width = `${w}px`;
      el.style.height = `${h}px`;
      el.style.transform = quadMatrix(w, h, [p0, p1, p2, p3]);
      const box = { l: Math.min(p0.x, p3.x), r: Math.max(p1.x, p2.x) };
      if (box.r < 0 || box.l > size.width) el.dataset.offscreen = "";
      else delete el.dataset.offscreen;
    });

    // Which archive picture is under the lens.
    let over: string | null = null;
    if (lensOn && bridge.lens.on) {
      stations.forEach((st, i) => {
        const q = bridge.quads[i];
        if (st.piece.kind === "archive" && q && inQuad(bridge.lens.x, bridge.lens.y, q)) over = st.piece.id;
      });
    }
    if (over !== bridge.overId) {
      bridge.overId = over;
      bridge.onLensOver(over);
    }

    // Draw: the scene, then the lens (the scene again with every archive piece in 2046, or its people, bent by the glass).
    // On a weak device, only while it is over a piece: elsewhere the lens is just its glass ring (the page's button).
    const drawLens = lensOn && bridge.lens.on && (!cheap || over !== null);
    if (drawLens) {
      setGlobals({ showFuture: 1 });
      gl.setRenderTarget(fbo);
      gl.render(scene, camera);
      gl.setRenderTarget(null);
      setGlobals({ showFuture: 0 });
    }
    gl.render(scene, camera);
    if (drawLens) {
      const dpr = gl.getPixelRatio();
      const u = lens.material.uniforms;
      u.uRes.value.set(size.width * dpr, size.height * dpr);
      u.uLens.value.set(bridge.lens.x * dpr, (size.height - bridge.lens.y) * dpr, bridge.lens.r * dpr);
      const auto = gl.autoClear;
      gl.autoClear = false;
      gl.render(lens.scene, lens.camera);
      gl.autoClear = auto;
    }
  }, 1);
  return null;
}

function inQuad(x: number, y: number, q: Quad) {
  // Inside a convex quad: on the same side of all four edges.
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i];
    const b = q[(i + 1) % 4];
    const c = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
    if (c !== 0) {
      if (sign === 0) sign = Math.sign(c);
      else if (Math.sign(c) !== sign) return false;
    }
  }
  return true;
}

function Quality({ level, onLevel }: { level: Level; onLevel: (l: Level) => void }) {
  const setDpr = useThree((s) => s.setDpr);
  useEffect(() => {
    const device = window.devicePixelRatio || 1;
    setDpr(level === 2 ? Math.min(device, 1.75) : level === 1 ? Math.min(device, 1.25) : 1);
  }, [level, setDpr]);
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => onLevel(Math.max(0, level - 1) as Level)}
      onIncline={() => onLevel(Math.min(2, level + 1) as Level)}
      onFallback={() => onLevel(0)}
    />
  );
}

export function CorridorScene({
  hall,
  stations,
  keys,
  bridgeRef,
  tags,
  labels,
  rtl,
  level,
  onLevel,
  lensOn,
  onOpen,
}: {
  hall: PieceHall;
  stations: Station[];
  keys: Parameters<typeof viewAt>[0];
  bridgeRef: RefObject<Bridge>;
  tags: { archive: string; futur: string };
  labels: { past: string; future: string; today: string };
  rtl: boolean;
  level: Level;
  onLevel: (l: Level) => void;
  lensOn: boolean;
  onOpen: (id: string) => void;
}) {
  const hero = stations.find((st) => st.piece.hero);
  const mats = useVitrineMaterials(stations, tags, rtl);
  return (
    <>
      <Quality level={level} onLevel={onLevel} />
      <EraDriver />
      <color attach="background" args={["#000000"]} />
      <hemisphereLight args={["#3b5596", "#2a1c0e", 0.5]} />
      <ambientLight intensity={0.12} />
      {level === 2 ? <Reflections /> : null}
      <Sky star={[0, 1, 0]} starSize={0.0001} />
      <Shell stations={stations} labels={labels} rtl={rtl} />
      <NovaGuide rtl={rtl} />
      <FloatingFloor hall={hall} stations={stations} keys={keys} bridgeRef={bridgeRef} level={level} />
      {mats.map((m, i) => (
        <Vitrine key={stations[i].piece.id} st={stations[i]} mats={m} />
      ))}
      <Rig stations={stations} keys={keys} bridgeRef={bridgeRef} mats={mats} lensOn={lensOn} cheap={level === 0} />
      {hero ? (
        <HeroPiece
          hall={hall}
          position={[hero.side * (CORRIDOR.HALF - 1.25), SLAB_Y, hero.z + 2.2]}
          onOpen={() => onOpen(hero.piece.id)}
        />
      ) : null}
    </>
  );
}
