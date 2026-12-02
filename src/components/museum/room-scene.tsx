"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { getYear, subscribeYear } from "@/components/timeline/year-store";

import { newSkyState, skyFor, writeUniforms, type SkyState } from "./era-sky";
import { bays, EYE, landingCircle, roomCamera, skyStarDirection } from "./room-frame";
import { markFrame } from "./room-progress";
import { Architecture } from "./scene/architecture";
import { Glow } from "./scene/effects";
import { Exhibits } from "./scene/exhibits";
import { Floor, Plants, Pools, Visitors } from "./scene/floor-people";
import { City, Sky, Traffic } from "./scene/sky-city";

/**
 * The 2046 hall (ph.png), built in code: a round hall under a glass dome.
 * Facing the visitor, a wide curved wall holds the five exhibition
 * displays, each a framed opening onto a lit room. Above, the balconies,
 * the dome's steel ribs, and through the glass a night city of tall towers.
 * A polished marble floor mirrors it all.
 *
 * Stage A: static. A fixed first-person view, no motion; the canvas renders
 * on demand only.
 */

export type RoomQuality = { glow: boolean; reflect: boolean };

function FixedCamera() {
  const get = useThree((s) => s.get);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  useLayoutEffect(() => {
    const { camera, invalidate } = get();
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const view = roomCamera(width, height);
    camera.fov = view.fov;
    camera.near = 0.1;
    camera.far = 4000;
    camera.position.set(0, EYE, view.z);
    camera.rotation.set(view.pitch, 0, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [get, width, height]);
  return null;
}

/** Tells the loading screen when a complete picture of the hall has been drawn. */
function FrameReporter() {
  useFrame(() => markFrame());
  return null;
}

const LERP = 0.08;
const REDUCED_FADE = 400;

function copySky(from: SkyState, to: SkyState) {
  to.top.copy(from.top);
  to.horizon.copy(from.horizon);
  to.windows.copy(from.windows);
  to.density = from.density;
  to.blackout = from.blackout;
  to.stars = from.stars;
  to.aurora = from.aurora;
}

/** current += (target - current) * k, for every value of the sky. Returns how far it still is. */
function blendSky(current: SkyState, target: SkyState, k: number) {
  let gap = 0;
  const num = (a: number, b: number) => {
    gap = Math.max(gap, Math.abs(b - a));
    return a + (b - a) * k;
  };
  for (const key of ["top", "horizon", "windows"] as const) {
    const c = current[key];
    const t = target[key];
    gap = Math.max(gap, Math.abs(t.r - c.r), Math.abs(t.g - c.g), Math.abs(t.b - c.b));
    c.lerp(t, k);
  }
  current.density = num(current.density, target.density);
  current.blackout = num(current.blackout, target.blackout);
  current.stars = num(current.stars, target.stars);
  current.aurora = num(current.aurora, target.aurora);
  return gap;
}

/**
 * Moves the sky towards the timeline's year (reference/DESIGN.md §2.3, §8):
 * a lerp of .08 per frame, drawing frames only while it moves (the hall
 * draws on demand). With reduced motion: a .4s fade to the new sky instead.
 */
function EraDriver() {
  const invalidate = useThree((s) => s.invalidate);
  const state = useRef<{ current: SkyState; target: SkyState; from: SkyState; fadeStart: number } | null>(null);
  if (state.current == null) {
    const current = skyFor(getYear(), newSkyState());
    writeUniforms(current);
    state.current = { current, target: skyFor(getYear(), newSkyState()), from: skyFor(getYear(), newSkyState()), fadeStart: -1 };
  }

  useEffect(
    () =>
      subscribeYear(() => {
        const s = state.current!;
        skyFor(getYear(), s.target);
        copySky(s.current, s.from);
        s.fadeStart = -1;
        invalidate();
      }),
    [invalidate],
  );

  useFrame(() => {
    const s = state.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let gap: number;
    if (reduced) {
      const now = performance.now();
      if (s.fadeStart < 0) s.fadeStart = now;
      const k = Math.min(1, (now - s.fadeStart) / REDUCED_FADE);
      copySky(s.from, s.current);
      gap = k >= 1 ? 0 : 1;
      blendSky(s.current, s.target, k);
    } else {
      gap = blendSky(s.current, s.target, LERP);
    }
    writeUniforms(s.current);
    if (gap > 0.0015) invalidate();
    else if (!reduced) {
      copySky(s.target, s.current);
      writeUniforms(s.current);
    }
  });
  return null;
}

/** The sky, with the Earth's point of light exactly where the journey leaves it. */
function NightSky() {
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const { star, size } = useMemo(() => {
    const view = roomCamera(width, height);
    const circle = landingCircle(width, height);
    const tanHalf = Math.tan(((view.fov / 2) * Math.PI) / 180);
    return { star: skyStarDirection(view), size: Math.atan((circle.r / (height / 2)) * tanHalf) };
  }, [width, height]);
  return <Sky star={star} starSize={size} />;
}

/** Reflections for the metal: a warm, studio-like room of light, rendered once. */
function Reflections() {
  return (
    <Environment frames={1} resolution={128}>
      <color attach="background" args={["#05070f"]} />
      <Lightformer form="ring" intensity={1.4} color="#ffd29a" scale={10} position={[0, 7, -6]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={0.9} color="#ffcf96" scale={[30, 1.2, 1]} position={[0, 4, -12]} />
      <Lightformer form="rect" intensity={0.7} color="#ffcf96" scale={[30, 1, 1]} position={[0, 4, 12]} rotation={[0, Math.PI, 0]} />
      <Lightformer form="rect" intensity={0.8} color="#4f6fc0" scale={[30, 30, 1]} position={[0, 16, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={0.5} color="#ffd8a8" scale={[1, 12, 1]} position={[-10, 3, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Lightformer form="rect" intensity={0.5} color="#ffd8a8" scale={[1, 12, 1]} position={[10, 3, 0]} rotation={[0, -Math.PI / 2, 0]} />
    </Environment>
  );
}

export function RoomScene({ rtl, quality }: { rtl: boolean; quality: RoomQuality }) {
  const list = useMemo(() => bays(rtl), [rtl]);
  return (
    <>
      <FixedCamera />
      <FrameReporter />
      <EraDriver />
      <color attach="background" args={["#03060f"]} />
      {/* Night blue from the dome, warm from the architecture's lights. */}
      <hemisphereLight args={["#3b5596", "#2a1c0e", 0.38]} />
      <directionalLight position={[0, 14, 12]} color="#ffe2b8" intensity={0.6} />
      <pointLight position={[0, 6.2, -9]} color="#ffcf92" intensity={45} distance={26} decay={1.4} />
      <Reflections />
      <NightSky />
      <City />
      <Traffic />
      <Architecture list={list} />
      <Exhibits list={list} />
      <Floor reflect={quality.reflect} />
      <Pools list={list} />
      <Plants list={list} />
      <Visitors />
      {quality.glow ? <Glow /> : null}
    </>
  );
}
