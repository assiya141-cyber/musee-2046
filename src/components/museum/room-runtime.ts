import { advance, createRoot, extend, type ReconcilerRoot, type RootStore } from "@react-three/fiber";
import { createElement } from "react";
import * as THREE from "three";

import { roomCamera, type RoomCamera } from "./room-frame";
import { markCompiled } from "./room-progress";
import { RoomScene, type RoomQuality } from "./room-scene";
import { showInside } from "./room-inside";

/**
 * The hall's 3D canvas, owned here rather than by the page.
 *
 * Creating a WebGL context and compiling the hall's shaders is heavy. Done
 * while the visitor flies through the tunnel, it would make it stutter, so
 * the canvas is built ahead: when they point at (or focus, or touch) a link
 * to the hall. It draws nothing until its shaders have compiled in the
 * background (compileAsync: the driver's own threads, where it can), so
 * building it never blocks the page, even when it starts at the click. The
 * hall page then adopts this very canvas (a canvas keeps its context when
 * moved in the page).
 *
 * The hall is still (Stage A), so it draws on demand only: when it is
 * resized or something loads. It starts without the glow. Once, at rest
 * after arriving, it draws for two seconds to measure the device: at 50
 * frames a second or more (and with a mouse) the glow comes on; below 40
 * the pixel ratio drops to 1, below 28 the floor's live reflection goes.
 *
 * One canvas for the whole visit: leaving the hall detaches it, coming
 * back re-attaches it.
 */

type Loop = "demand" | "never";

type Room = {
  canvas: HTMLCanvasElement;
  root: ReconcilerRoot<HTMLCanvasElement>;
  store: RootStore;
  rtl: boolean;
  quality: RoomQuality;
  coarse: boolean;
  /** Shaders compiled: the hall may draw. */
  ready: boolean;
  /** The frame loop the page asks for, applied once ready. */
  wanted: Loop;
  probe: "no" | "waiting" | "done";
  /** Where the visitor stands and looks (set by the page as they look around). */
  view: RoomCamera;
  /** Every memory restored: the finale (Aurore sky, falling gold). */
  finale: boolean;
};

let room: Room | null = null;

function viewport() {
  return { width: window.innerWidth, height: window.innerHeight, top: 0, left: 0 };
}

function render(r: Room) {
  r.root.render(createElement(RoomScene, { rtl: r.rtl, quality: r.quality, finale: r.finale }));
}

/** Puts the camera where the view says. */
function place(r: Room) {
  const { camera } = r.store.getState();
  if (!(camera instanceof THREE.PerspectiveCamera)) return;
  const v = r.view;
  camera.fov = v.fov;
  camera.near = 0.1;
  camera.far = 4000;
  camera.position.set(v.x, v.y, v.z);
  camera.rotation.set(v.pitch, v.yaw, 0, "YXZ");
  camera.updateProjectionMatrix();
}

function apply(r: Room) {
  const state = r.store.getState();
  state.setFrameloop(r.wanted);
  if (r.wanted !== "never") state.invalidate();
}

/** Builds the hall (once) and compiles its shaders in the background. */
export function warmRoom(): Room {
  if (room) return room;
  // <Canvas> registers three.js for JSX itself; a bare root must do it.
  extend(THREE as unknown as Parameters<typeof extend>[0]);
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.style.display = "block";
  canvas.style.width = "100%";
  canvas.style.height = "100%";
  const root = createRoot(canvas);
  const size = viewport();
  const view = roomCamera(size.width, size.height);
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  void root.configure({
    size,
    dpr: [1, coarse ? 2 : 1.5],
    // Nothing is drawn before the shaders are ready (see warm below).
    frameloop: "never",
    camera: { fov: view.fov, position: [view.x, view.y, view.z], near: 0.1, far: 4000 },
    gl: { antialias: true, powerPreference: "high-performance" },
    onCreated: ({ gl }) => {
      // No synchronous shader checks in production: they stall the frame that compiles.
      gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    },
  });
  const rtl = document.documentElement.dir === "rtl";
  const r: Room = {
    canvas,
    root,
    store: undefined as unknown as RootStore,
    rtl,
    quality: { glow: false, reflect: true },
    coarse,
    ready: false,
    // During the tunnel the hall waits; at rest it may draw.
    wanted: document.documentElement.dataset.journey ? "never" : "demand",
    probe: "no",
    view,
    finale: false,
  };
  r.store = root.render(createElement(RoomScene, { rtl, quality: r.quality }));
  place(r);
  room = r;
  // Once the scene has mounted: compile every shader without drawing, then let it draw.
  setTimeout(async () => {
    const { gl, scene, camera } = r.store.getState();
    try {
      await gl.compileAsync(scene, camera);
    } catch {
      // The first frame compiles whatever is left.
    }
    r.ready = true;
    markCompiled();
    apply(r);
    if (r.probe === "waiting") measure(r);
  }, 50);
  return r;
}

/** Puts the hall's canvas into `host` (in this language's layout) and keeps it sized to it. Returns the release. */
export function adoptRoom(host: HTMLElement, rtl: boolean) {
  const r = warmRoom();
  if (r.rtl !== rtl) {
    r.rtl = rtl;
    render(r);
  }
  host.appendChild(r.canvas);
  const fit = () => {
    const box = host.getBoundingClientRect();
    r.store.getState().setSize(host.clientWidth || box.width, host.clientHeight || box.height, box.top, box.left);
  };
  fit();
  const observer = new ResizeObserver(fit);
  observer.observe(host);
  return () => {
    observer.disconnect();
    r.wanted = "never";
    r.store.getState().setFrameloop("never");
    r.canvas.remove();
  };
}

/** Plays (or stops) the finale under the dome. */
export function setRoomFinale(on: boolean) {
  const r = warmRoom();
  if (r.finale === on) return;
  r.finale = on;
  render(r);
  r.store.getState().invalidate();
}

/**
 * Moves the visitor's view, and draws it in this very frame (not the next):
 * the page moves the hall's signs in the same frame, so they never lag
 * behind the walls they sit on.
 */
export function setRoomView(view: RoomCamera) {
  const r = warmRoom();
  r.view = view;
  place(r);
  const state = r.store.getState();
  if (r.ready && state.frameloop !== "never") advance(performance.now(), false, state);
}

/** The room the visitor is in (its pieces hidden: room-inside.ts), or null for the main hall. Redraws. */
export function setRoomInside(id: string | null) {
  const r = warmRoom();
  showInside(id);
  const state = r.store.getState();
  if (r.ready && state.frameloop !== "never") state.invalidate();
}

/**
 * The page's wish: draw on demand, or not at all (under the tunnel). Before
 * the shaders are ready it waits for them, unless `now` (the tunnel is
 * opening onto the hall: it must be there, compiled or not).
 */
export function setRoomLoop(loop: Loop, now = false) {
  const r = warmRoom();
  r.wanted = loop;
  if (r.ready || now) apply(r);
}

/**
 * Measures, once, how fast this device draws the hall, and sets its quality.
 * Runs while the hall is at rest on screen (not under the tunnel).
 */
export function probeRoom() {
  const r = warmRoom();
  if (r.probe !== "no") return;
  r.probe = "waiting";
  if (r.ready) measure(r);
}

function measure(r: Room) {
  r.probe = "done";
  let frames = 0;
  let first = 0;
  const tick = (now: number) => {
    if (r.store.getState().frameloop !== "always") return; // left, or the tunnel came back
    if (!first) first = now;
    else frames++;
    if (now - first < 2000) {
      requestAnimationFrame(tick);
      return;
    }
    const fps = (frames * 1000) / (now - first);
    r.store.getState().setFrameloop(r.wanted);
    // The glow (scene/effects.tsx) stays off: with it on, the hall is drawn as one
    // flat blue colour (seen in dev, in production and on the live site, FR/AR/EN).
    // TODO: fix the glow pass, then restore `glow: fps >= 50 && !r.coarse`.
    const quality = { glow: false, reflect: fps >= 28 };
    if (fps < 40) r.store.getState().setDpr(1);
    if (quality.glow !== r.quality.glow || quality.reflect !== r.quality.reflect) {
      r.quality = quality;
      render(r);
    }
    r.store.getState().invalidate();
  };
  // Give the first frames (uploads, the reflections' first pass) a moment before measuring.
  setTimeout(() => {
    if (r.wanted === "never") return;
    r.store.getState().setFrameloop("always");
    requestAnimationFrame(tick);
  }, 1500);
}
