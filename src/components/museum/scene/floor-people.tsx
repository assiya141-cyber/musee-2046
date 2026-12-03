"use client";

import { MeshReflectorMaterial } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { WALL_R, type Bay } from "../room-frame";
import { DEG, light, materials, seeded } from "./common";

/**
 * The hall's floor and its visitors (ph.png): wide polished dark marble
 * that mirrors the lit displays, with gold inlaid rings; and a few
 * visitors, life-size silhouettes, standing or walking between the
 * displays (by the pillars), so that none hides a display's picture.
 */

/* ── Floor ────────────────────────────────────────────────────────────── */

/** Black marble with fine pale veins (DESIGN1: Gallery Black), drawn once on a canvas. */
function marble() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const random = seeded(12);
  ctx.fillStyle = "#0a0a0a";
  ctx.fillRect(0, 0, size, size);
  // Soft clouds of lighter stone.
  for (let i = 0; i < 70; i++) {
    const x = random() * size;
    const y = random() * size;
    const r = 60 + random() * 220;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(80, 80, 84, ${0.05 + random() * 0.08})`);
    g.addColorStop(1, "rgba(80, 80, 84, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Veins: long wandering strokes.
  for (let i = 0; i < 26; i++) {
    let x = random() * size;
    let y = random() * size;
    let a = random() * Math.PI * 2;
    ctx.strokeStyle = `rgba(190, 196, 214, ${0.05 + random() * 0.12})`;
    ctx.lineWidth = 0.6 + random() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let k = 0; k < 60; k++) {
      a += (random() - 0.5) * 0.5;
      x += Math.cos(a) * 14;
      y += Math.sin(a) * 14;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(5, 5);
  texture.anisotropy = 8;
  return texture;
}

export function Floor({ reflect }: { reflect: boolean }) {
  const map = useMemo(() => marble(), []);
  const inlays = useMemo(() => {
    const rings: THREE.BufferGeometry[] = [];
    for (const [r, w] of [
      [13.2, 0.05],
      [8.2, 0.07],
      [7.9, 0.025],
      [2.6, 0.03],
    ] as const) {
      rings.push(new THREE.RingGeometry(r - w, r + w, 360, 1).rotateX(-Math.PI / 2).toNonIndexed());
    }
    // Radial lines between the rings, aimed at each display (and between them).
    for (let k = -6; k <= 6; k++) {
      const a = k * 11.5 * DEG;
      const len = 13.15 - 8.27;
      const strip = new THREE.PlaneGeometry(0.03, len).rotateX(-Math.PI / 2).translate(0, 0, -(8.27 + len / 2));
      strip.rotateY(-a);
      rings.push(strip.toNonIndexed());
    }
    return mergeGeometries(rings).translate(0, 0.006, 0);
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[WALL_R + 0.1, 128]} />
        {reflect ? (
          <MeshReflectorMaterial
            map={map ?? undefined}
            resolution={512}
            blur={[260, 80]}
            mixBlur={0.8}
            mixStrength={5}
            mixContrast={1.15}
            mirror={0.9}
            roughness={0.22}
            metalness={0.55}
            depthScale={0}
            color="#2a2a2e"
          />
        ) : (
          <meshStandardMaterial map={map ?? undefined} color="#2a2a2e" metalness={0.55} roughness={0.22} />
        )}
      </mesh>
      <mesh geometry={inlays}>
        <meshStandardMaterial color="#c99a5b" metalness={1} roughness={0.3} emissive="#3a2a14" />
      </mesh>
    </group>
  );
}

/* ── Visitors ─────────────────────────────────────────────────────────── */

/** A standing figure, 1 m tall (scaled per visitor), feet at the origin, facing −z. */
function figure(stride: number) {
  const parts = [
    new THREE.SphereGeometry(0.068, 12, 10).scale(1, 1.18, 1.05).translate(0, 0.93, 0),
    new THREE.CylinderGeometry(0.035, 0.04, 0.06, 8).translate(0, 0.855, 0),
    // Torso: shoulders to hips.
    new THREE.CapsuleGeometry(0.105, 0.2, 4, 12).scale(1.05, 1, 0.62).translate(0, 0.68, 0),
    new THREE.CapsuleGeometry(0.095, 0.1, 4, 12).scale(1.05, 1, 0.7).translate(0, 0.53, 0),
    // Arms.
    new THREE.CapsuleGeometry(0.032, 0.3, 3, 8).rotateZ(0.06).translate(-0.142, 0.63, 0),
    new THREE.CapsuleGeometry(0.032, 0.3, 3, 8).rotateZ(-0.06).translate(0.142, 0.63, 0),
    // Legs, a little apart when walking.
    new THREE.CapsuleGeometry(0.045, 0.42, 3, 8).rotateX(stride).translate(-0.055, 0.25, Math.sin(stride) * 0.24),
    new THREE.CapsuleGeometry(0.045, 0.42, 3, 8).rotateX(-stride).translate(0.055, 0.25, -Math.sin(stride) * 0.24),
  ];
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
}

/**
 * Where visitors stand: [angle (deg), distance from the centre, height (m), turn (deg), walking].
 * Displays are centred near ±13°, ±35.5° and ±55.7°; the pillars between
 * them near ±25° and ±46°. Standing visitors gather by the pillars and look
 * at a display from the side; walkers cross the middle of the hall, low in
 * the view, under the pictures.
 */
const VISITORS: [number, number, number, number, boolean][] = [
  [-46.5, 12.6, 1.74, 28, false],
  [-45, 12.0, 1.62, -32, false],
  [-25.5, 12.4, 1.68, -26, false],
  [-24, 10.2, 1.8, 30, true],
  [25, 12.5, 1.68, 24, false],
  [26.5, 11.9, 1.58, -30, false],
  [46, 12.3, 1.71, -28, false],
  [-1, 9.6, 1.77, 160, true],
  [30, 9.2, 1.83, -70, true],
];

export function Visitors() {
  const geo = useMemo(() => {
    const standing = figure(0);
    const walking = figure(0.22);
    const parts: THREE.BufferGeometry[] = [];
    for (const [angle, r, h, turn, walks] of VISITORS) {
      const a = angle * DEG;
      const g = (walks ? walking : standing).clone();
      g.scale(h, h, h);
      // Facing their display, then turned a little.
      g.rotateY(-a + turn * DEG);
      g.translate(Math.sin(a) * r, 0, -Math.cos(a) * r);
      parts.push(g);
    }
    return mergeGeometries(parts);
  }, []);
  return <mesh geometry={geo} material={materials().person} />;
}

/** Soft pools of light on the floor in front of each display (cheap: additive discs, no lights). */
export function Pools({ list }: { list: Bay[] }) {
  const geo = useMemo(() => {
    const parts = list.map((bay) => {
      const a = bay.angle * DEG;
      const r = WALL_R - 2.2;
      return new THREE.CircleGeometry(1, 48)
        .scale(bay.width * 0.62, 2.4, 1)
        .rotateX(-Math.PI / 2)
        .rotateY(-a)
        .translate(Math.sin(a) * r, 0.012, -Math.cos(a) * r);
    });
    return mergeGeometries(parts);
  }, [list]);
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: light("#ffd9a8", 0.16) } },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() { vUv = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying vec2 vUv;
        void main() { float d = length(vUv); gl_FragColor = vec4(uColor * smoothstep(1.0, 0.0, d), 1.0); }
      `,
    });
  }, []);
  return <mesh geometry={geo} material={material} />;
}
