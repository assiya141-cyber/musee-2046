"use client";

import { Environment, Lightformer } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";

import { bays, EYE, landingCircle, roomCamera, skyStarDirection } from "./room-frame";
import { easeCamera } from "../hall/ease";
import { finishFlight, flightEnd, publishPose, roomFlight, roomTarget, setRoomKick } from "./room-camera";
import { markFrame } from "./room-progress";
import { Architecture } from "./scene/architecture";
import { seeded } from "./scene/common";
import { EraDriver } from "./scene/era-driver";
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

/**
 * The visitor's eye (room-camera.ts): at rest, the fixed first-person view
 * of the hall; it leans towards a display the visitor points at, and flies
 * through one to enter its hall. It asks for frames only while it moves.
 */
function CameraRig() {
  const get = useThree((s) => s.get);
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const invalidate = useThree((s) => s.invalidate);
  const now = useRef({ yaw: 0, forward: 0 });

  useEffect(() => {
    setRoomKick(invalidate);
    return () => setRoomKick(() => {});
  }, [invalidate]);
  // A new size: draw the view again.
  useLayoutEffect(() => invalidate(), [width, height, invalidate]);

  useFrame((_, dt) => {
    const { camera } = get();
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    const view = roomCamera(width, height);
    if (camera.fov !== view.fov) {
      camera.fov = view.fov;
      camera.near = 0.1;
      camera.far = 4000;
      camera.updateProjectionMatrix();
    }
    camera.rotation.order = "YXZ";
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const flight = roomFlight();
    if (flight) {
      const k = Math.min(1, (performance.now() - flight.start) / FLY_MS);
      const e = easeCamera(k);
      const end = flightEnd(flight.bay, EYE);
      const from = now.current;
      camera.position.set(end.x * e, EYE, view.z - from.forward + (end.z - (view.z - from.forward)) * e);
      camera.rotation.set(view.pitch * (1 - e), from.yaw + (end.yaw - from.yaw) * e, 0);
      publishPose({ yaw: from.yaw, forward: from.forward, fly: e });
      if (k >= 1) finishFlight();
      else invalidate();
      return;
    }
    // The lean: eased (about .4s), none with reduced motion.
    const target = reduced ? { yaw: 0, forward: 0 } : roomTarget();
    const c = now.current;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 9);
    c.yaw += (target.yaw - c.yaw) * k;
    c.forward += (target.forward - c.forward) * k;
    if (Math.abs(target.yaw - c.yaw) < 1e-4 && Math.abs(target.forward - c.forward) < 1e-3) {
      c.yaw = target.yaw;
      c.forward = target.forward;
    } else invalidate();
    camera.position.set(0, EYE, view.z - c.forward);
    camera.rotation.set(view.pitch, c.yaw, 0);
    publishPose({ yaw: c.yaw, forward: c.forward, fly: null });
  });
  return null;
}

const FLY_MS = 1200;

/** Tells the loading screen when a complete picture of the hall has been drawn. */
function FrameReporter() {
  useFrame(() => markFrame());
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

/**
 * The finale (reference/DESIGN.md §6): every memory restored, gold falls
 * slowly under the dome, about 500 flakes drifting down for as long as the
 * message stays. Not drawn with reduced motion.
 */
function GoldRain() {
  const invalidate = useThree((s) => s.invalidate);
  const ref = useRef<THREE.Points>(null);
  const COUNT = 520;
  const { geometry, material, speed } = useMemo(() => {
    const rand = seeded(46);
    const pos = new Float32Array(COUNT * 3);
    const speed = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      const r = Math.sqrt(rand()) * 14;
      const a = rand() * Math.PI * 2;
      pos[i * 3] = Math.sin(a) * r;
      pos[i * 3 + 1] = rand() * 22;
      pos[i * 3 + 2] = -Math.cos(a) * r;
      speed[i] = 0.25 + rand() * 0.35;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const material = new THREE.PointsMaterial({
      color: new THREE.Color("#f0d3a0").multiplyScalar(1.6),
      size: 0.075,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry, material, speed };
  }, []);
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  useFrame((state, dt) => {
    const points = ref.current;
    if (!points) return;
    const p = points.geometry.attributes.position as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    const t = state.clock.elapsedTime;
    const step = Math.min(dt, 0.1);
    for (let i = 0; i < COUNT; i++) {
      a[i * 3 + 1] -= speed[i] * step;
      a[i * 3] += Math.sin(t * 0.6 + i) * 0.04 * step;
      if (a[i * 3 + 1] < 0) a[i * 3 + 1] += 22;
    }
    p.needsUpdate = true;
    invalidate();
  });
  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}

export function RoomScene({ rtl, quality, finale = false }: { rtl: boolean; quality: RoomQuality; finale?: boolean }) {
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const list = useMemo(() => bays(rtl), [rtl]);
  return (
    <>
      <CameraRig />
      <FrameReporter />
      {/* The finale holds the sky at full Aurore. */}
      <EraDriver override={finale ? 2046 : null} />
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
      {finale && !reduced ? <GoldRain /> : null}
      {quality.glow ? <Glow /> : null}
    </>
  );
}
