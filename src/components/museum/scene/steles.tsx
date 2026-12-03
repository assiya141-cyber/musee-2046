"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { insideRoom, registerInterior } from "../room-inside";
import { STELE, steleSpots, type Bay } from "../room-frame";
import { light } from "./common";

/**
 * Hall 1's four steles ("Les souvenirs à rallumer"): in the AI room only,
 * and only seen from inside it (the main hall is unchanged). Each is a
 * slim gold foot, a gold-edged pane of faint glass (its words are HTML,
 * laid on it by the page: room-visit.tsx) and, above, a small gold emblem
 * of its subject, turning slowly (still under reduced motion):
 *
 * 1. ImageNet: a stack of picture frames, a library of images.
 * 2. AlexNet: layers of a neural network, narrowing one after the other.
 * 3. The Transformer: words on a ring, each linked to every other (attention).
 * 4. Gender Shades: a mask, inside the ring of a camera's lens.
 */
const ROOM = "ai";
/** Turning speed of the emblems (rad/s), and how often they are redrawn (ms): slow and light. */
const SPIN = 0.32;
const FRAME_MS = 40;

let made: ReturnType<typeof makeMaterials> | null = null;
function makeMaterials() {
  return {
    gold: new THREE.MeshStandardMaterial({ color: "#f0d3a0", metalness: 0.9, roughness: 0.3, envMapIntensity: 0.9 }),
    goldLine: new THREE.LineBasicMaterial({ color: light("#f0d3a0", 1.25), transparent: true, opacity: 0.85 }),
    pane: new THREE.MeshBasicMaterial({ color: "#d7e6f2", transparent: true, opacity: 0.07, side: THREE.DoubleSide, depthWrite: false }),
    edge: new THREE.MeshBasicMaterial({ color: light("#f0d3a0", 1.15) }),
    dark: new THREE.MeshStandardMaterial({ color: "#050e10", metalness: 0.3, roughness: 0.5 }),
  };
}
const mats = () => (made ??= makeMaterials());

/** A square outline of thin bars, `size` across, in the xy plane. */
function frameBars(size: number, bar: number) {
  const h = size / 2;
  return [
    new THREE.BoxGeometry(size, bar, bar).translate(0, h, 0),
    new THREE.BoxGeometry(size, bar, bar).translate(0, -h, 0),
    new THREE.BoxGeometry(bar, size, bar).translate(-h, 0, 0),
    new THREE.BoxGeometry(bar, size, bar).translate(h, 0, 0),
  ];
}

/** Each emblem, about 0.28 m across, centred on 0: solid gold parts and gold lines. */
function emblem(index: number): { solid: THREE.BufferGeometry | null; lines: THREE.BufferGeometry | null } {
  switch (index) {
    case 0: {
      // ImageNet: four picture frames fanned one behind the other; a grid of little images in the front one.
      const parts: THREE.BufferGeometry[] = [];
      for (let i = 0; i < 4; i++) {
        const turn = (i - 1.5) * 0.12;
        for (const bar of frameBars(0.2, 0.012)) parts.push(bar.rotateZ(turn).translate(0.025 * (i - 1.5), 0.012 * (i - 1.5), -0.04 * i));
      }
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 3; c++)
          parts.push(new THREE.BoxGeometry(0.046, 0.046, 0.008).translate((c - 1) * 0.055, (1 - r) * 0.055, 0.004).rotateZ(-0.18).translate(-0.0375, -0.018, 0));
      return { solid: mergeGeometries(parts), lines: null };
    }
    case 1: {
      // AlexNet: five layers, from a wide image to a small answer.
      const sizes = [0.24, 0.19, 0.14, 0.1, 0.06];
      const parts = sizes.map((s, i) => new THREE.BoxGeometry(0.018, s, s * 0.9).translate(-0.12 + i * 0.06, 0, 0));
      const pts: number[] = [];
      for (let i = 0; i < sizes.length - 1; i++) {
        const a = sizes[i] / 2;
        const b = sizes[i + 1] / 2;
        const x0 = -0.12 + i * 0.06;
        const x1 = x0 + 0.06;
        for (const [sy, sz] of [
          [1, 1],
          [1, -1],
          [-1, 1],
          [-1, -1],
        ])
          pts.push(x0, sy * a, sz * a * 0.9, x1, sy * b, sz * b * 0.9);
      }
      const lines = new THREE.BufferGeometry();
      lines.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      return { solid: mergeGeometries(parts), lines };
    }
    case 2: {
      // The Transformer: seven words on a ring, every one linked to every other.
      const n = 7;
      const r = 0.13;
      const at = Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + Math.PI / 2;
        return [Math.cos(a) * r, Math.sin(a) * r, 0] as const;
      });
      const parts: THREE.BufferGeometry[] = at.map(([x, y, z]) => new THREE.SphereGeometry(0.019, 14, 10).translate(x, y, z));
      parts.push(new THREE.TorusGeometry(r, 0.004, 6, 64));
      const pts: number[] = [];
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pts.push(...at[i], ...at[j]);
      const lines = new THREE.BufferGeometry();
      lines.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      return { solid: mergeGeometries(parts), lines };
    }
    default: {
      // Gender Shades: a mask (the front of a face), inside the ring of a lens.
      const mask = new THREE.SphereGeometry(0.1, 28, 18, -Math.PI / 2, Math.PI, 0.12 * Math.PI, 0.78 * Math.PI).scale(0.78, 1.12, 0.55);
      const lens = new THREE.TorusGeometry(0.165, 0.007, 8, 72);
      const marks = [0, 1, 2, 3].map((i) =>
        new THREE.BoxGeometry(0.008, 0.03, 0.008).translate(0, 0.165, 0).rotateZ((i * Math.PI) / 2 + Math.PI / 4),
      );
      return { solid: mergeGeometries([mask.toNonIndexed(), lens.toNonIndexed(), ...marks.map((m) => m.toNonIndexed())]), lines: null };
    }
  }
}

/** The mask's eyes: two dark ovals just in front of it. */
function eyes() {
  return mergeGeometries([
    new THREE.CircleGeometry(0.016, 18).scale(1.5, 0.8, 1).translate(-0.032, 0.022, 0.056),
    new THREE.CircleGeometry(0.016, 18).scale(1.5, 0.8, 1).translate(0.032, 0.022, 0.056),
  ]);
}

/** The stele itself: foot, column, the pane's gold edges, the pane. */
function body() {
  const { halfWidth: hw, bottom, top } = STELE;
  const w = hw * 2;
  const h = top - bottom;
  const midY = (top + bottom) / 2;
  const bar = 0.012;
  const foot = mergeGeometries([
    new THREE.CylinderGeometry(0.2, 0.22, 0.035, 40).translate(0, 0.0175, 0),
    new THREE.CylinderGeometry(0.03, 0.04, bottom - 0.035, 16).translate(0, 0.035 + (bottom - 0.035) / 2, 0),
    new THREE.BoxGeometry(w * 0.55, 0.02, 0.05).translate(0, bottom - 0.01, 0),
  ]);
  const edges = mergeGeometries([
    new THREE.BoxGeometry(w + bar, bar, bar).translate(0, top, 0),
    new THREE.BoxGeometry(w + bar, bar, bar).translate(0, bottom, 0),
    new THREE.BoxGeometry(bar, h, bar).translate(-hw, midY, 0),
    new THREE.BoxGeometry(bar, h, bar).translate(hw, midY, 0),
  ]);
  const pane = new THREE.PlaneGeometry(w, h).translate(0, midY, -0.004);
  return { foot, edges, pane };
}

export function Steles({ list, rtl }: { list: Bay[]; rtl: boolean }) {
  const bay = list.find((b) => b.id === ROOM);
  const spots = useMemo(() => (bay ? steleSpots(bay, rtl) : []), [bay, rtl]);
  const shapes = useMemo(() => ({ body: body(), emblems: [0, 1, 2, 3].map(emblem), eyes: eyes() }), []);
  const spinners = useRef<(THREE.Group | null)[]>([]);
  const invalidate = useThree((s) => s.invalidate);
  const still = useRef(false);
  const next = useRef(0);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      still.current = motion.matches;
    };
    update();
    motion.addEventListener("change", update);
    return () => {
      motion.removeEventListener("change", update);
      window.clearTimeout(next.current);
    };
  }, []);

  // A slow turn while the visitor is in the room (a frame every FRAME_MS, not every screen refresh).
  useFrame((state) => {
    if (insideRoom() !== ROOM || still.current) return;
    const t = state.clock.getElapsedTime();
    spinners.current.forEach((g, i) => {
      if (g) g.rotation.y = Math.sin(t * SPIN + i * 1.7) * 0.55;
    });
    if (!next.current) {
      next.current = window.setTimeout(() => {
        next.current = 0;
        invalidate();
      }, FRAME_MS);
    }
  });

  if (!bay) return null;
  const m = mats();
  return (
    <group ref={(g) => registerInterior(ROOM, g)}>
      {spots.map((spot, i) => {
        const e = shapes.emblems[i];
        return (
          <group key={i} position={spot.foot} rotation={[0, spot.yaw, 0]}>
            <mesh geometry={shapes.body.foot} material={m.gold} />
            <mesh geometry={shapes.body.edges} material={m.edge} />
            <mesh geometry={shapes.body.pane} material={m.pane} />
            <group
              position={[0, STELE.emblemY, 0]}
              ref={(g) => {
                spinners.current[i] = g;
              }}
            >
              {e.solid && <mesh geometry={e.solid} material={m.gold} />}
              {e.lines && <lineSegments geometry={e.lines} material={m.goldLine} />}
              {i === 3 && <mesh geometry={shapes.eyes} material={m.dark} />}
            </group>
          </group>
        );
      })}
    </group>
  );
}
