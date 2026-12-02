import { createRoot, extend, type ReconcilerRoot, type RootStore } from "@react-three/fiber";
import { createElement } from "react";
import * as THREE from "three";

import { EYE, roomCamera } from "./room-frame";
import { RoomScene, type RoomQuality } from "./room-scene";

/**
 * The hall's 3D canvas, owned here rather than by the page.
 *
 * Creating a WebGL context and compiling the hall's shaders blocks the page
 * for a moment. Doing it while the visitor flies through the tunnel would
 * make it stutter, so the canvas is built ahead: when they point at (or
 * focus, or touch) a link to the hall, while the homepage is at rest. It
 * compiles everything, then waits. The hall page adopts this very canvas (a
 * canvas keeps its context when moved in the page).
 *
 * The hall is still (Stage A), so it draws on demand only: when it is
 * resized or something loads. Once, after arriving, it draws for two
 * seconds to measure the device: below 45 frames a second the glow goes
 * (and the pixel ratio drops to 1); below 28, the floor's live reflection
 * too.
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
  probed: boolean;
};

let room: Room | null = null;

function viewport() {
  return { width: window.innerWidth, height: window.innerHeight, top: 0, left: 0 };
}

function render(r: Room) {
  r.root.render(createElement(RoomScene, { rtl: r.rtl, quality: r.quality }));
}

/** Builds the hall (once) and compiles its shaders. */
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
  // Touch devices start without the glow; others keep it unless they prove slow.
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  void root.configure({
    size,
    dpr: [1, coarse ? 2 : 1.5],
    frameloop: "demand",
    camera: { fov: view.fov, position: [0, EYE, view.z], near: 0.1, far: 4000 },
    gl: { antialias: true, powerPreference: "high-performance" },
    onCreated: ({ gl }) => {
      // No synchronous shader checks in production: they stall the frame that compiles.
      gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
    },
  });
  const rtl = document.documentElement.dir === "rtl";
  const r: Room = { canvas, root, store: undefined as unknown as RootStore, rtl, quality: { glow: !coarse, reflect: true }, probed: false };
  r.store = root.render(createElement(RoomScene, { rtl, quality: r.quality }));
  room = r;
  // TEMP-DEBUG (removed before review): measure costs.
  (window as unknown as { __room: unknown }).__room = {
    set(q: RoomQuality, dpr: number) { r.quality = q; r.store.getState().setDpr(dpr); render(r); },
    fps(ms = 2000) {
      r.store.getState().setFrameloop("always");
      return new Promise((done) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < ms) requestAnimationFrame(f); else { r.store.getState().setFrameloop("demand"); done(Math.round((n * 1000) / (performance.now() - t0))); } }; requestAnimationFrame(f); });
    },
    info() { return r.store.getState().gl.info.render; },
  };
  // Compile every shader in the background (the driver's own threads, where
  // it can: KHR_parallel_shader_compile), then draw one frame to upload the
  // geometry. Twice: once the scene has mounted, once more when the images
  // have landed.
  const warm = async () => {
    const { gl, scene, camera } = r.store.getState();
    try {
      await gl.compileAsync(scene, camera);
    } catch {
      // A first frame compiles whatever is left.
    }
    if (r.store.getState().frameloop === "demand") r.store.getState().invalidate();
  };
  setTimeout(warm, 60);
  setTimeout(warm, 900);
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
    r.store.getState().setFrameloop("never");
    r.canvas.remove();
  };
}

export function setRoomLoop(loop: Loop) {
  const r = warmRoom();
  r.store.getState().setFrameloop(loop);
  if (loop !== "never") r.store.getState().invalidate();
}

/**
 * Measures, once, how fast this device draws the hall, and lightens it if
 * needed. Runs while the hall is at rest on screen (not under the tunnel).
 */
export function probeRoom() {
  const r = warmRoom();
  if (location.search.includes("noprobe")) return;
  if (r.probed) return;
  r.probed = true;
  const state = r.store.getState();
  state.setFrameloop("always");
  let frames = 0;
  let first = 0;
  let id = 0;
  const tick = (now: number) => {
    if (r.store.getState().frameloop !== "always") return; // left, or the tunnel came back
    if (!first) first = now;
    else frames++;
    if (now - first < 2000) {
      id = requestAnimationFrame(tick);
      return;
    }
    const fps = (frames * 1000) / (now - first);
    r.store.getState().setFrameloop("demand");
    if (fps < 45) {
      r.quality = { glow: false, reflect: fps >= 28 };
      r.store.getState().setDpr(1);
      render(r);
    }
    r.store.getState().invalidate();
    document.documentElement.dataset.hallFps = fps.toFixed(0);
  };
  // Give the first frames (uploads, the reflections' first pass) a moment before measuring.
  setTimeout(() => {
    id = requestAnimationFrame(tick);
  }, 1500);
  void id;
}
