"use client";

import { MeshReflectorMaterial } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { FASCIA, WALL_R, type Bay } from "../room-frame";
import { DEG, light, materials, seeded } from "./common";

/**
 * The hall's floor, its plants and its visitors (ph.png): wide polished
 * dark marble that mirrors the lit displays, with gold inlaid rings; planted
 * beds on the first balcony and two trees at the far corners; and a few
 * visitors, life-size silhouettes, standing or walking at the displays.
 */

/* ── Floor ────────────────────────────────────────────────────────────── */

/** Dark blue-black marble with fine pale veins, drawn once on a canvas. */
function marble() {
  const size = 1024;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const random = seeded(12);
  ctx.fillStyle = "#0e1424";
  ctx.fillRect(0, 0, size, size);
  // Soft clouds of lighter stone.
  for (let i = 0; i < 70; i++) {
    const x = random() * size;
    const y = random() * size;
    const r = 60 + random() * 220;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(60, 70, 95, ${0.05 + random() * 0.08})`);
    g.addColorStop(1, "rgba(60, 70, 95, 0)");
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
            color="#3a4c78"
          />
        ) : (
          <meshStandardMaterial map={map ?? undefined} color="#3a4c78" metalness={0.55} roughness={0.22} />
        )}
      </mesh>
      <mesh geometry={inlays}>
        <meshStandardMaterial color="#d8b77a" metalness={1} roughness={0.25} emissive="#5a4220" />
      </mesh>
    </group>
  );
}

/* ── Plants ───────────────────────────────────────────────────────────── */

export function Plants({ list }: { list: Bay[] }) {
  const { leaves, wood } = useMemo(() => {
    const random = seeded(46);
    const matrices: THREE.Matrix4[] = [];
    const colors: THREE.Color[] = [];
    const q = new THREE.Quaternion();
    const bush = (x: number, y: number, z: number, size: number, blobs: number, tall = 1) => {
      for (let b = 0; b < blobs; b++) {
        const s = size * (0.12 + random() * 0.16);
        const a = random() * Math.PI * 2;
        const r = Math.sqrt(random()) * size * 1.2;
        const h = (random() - 0.35) * size * tall;
        matrices.push(
          new THREE.Matrix4().compose(
            new THREE.Vector3(x + Math.cos(a) * r, y + size * 0.4 + h, z + Math.sin(a) * r),
            q.setFromEuler(new THREE.Euler(random() * 3, random() * 3, random() * 3)),
            new THREE.Vector3(s, s * 0.7, s),
          ),
        );
        const warmth = Math.max(0, 0.3 - h / (size * tall)) * 0.12;
        colors.push(new THREE.Color().setHSL(0.27 + random() * 0.07 - warmth * 0.4, 0.5, 0.09 + random() * 0.09 + warmth));
      }
    };
    // Planted along the first balcony, just behind its glass rail.
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2 + random() * 0.03;
      const r = FASCIA.r + 0.75;
      bush(Math.sin(a) * r, FASCIA.top, -Math.cos(a) * r, 0.42, 6, 0.5);
    }
    // Two trees at the far corners of the curved wall, beyond the outer displays.
    const outer = Math.max(...list.map((b) => Math.abs(b.angle))) + 17;
    const trees = [outer, -outer].map((a) => [Math.sin(a * DEG) * 14.2, -Math.cos(a * DEG) * 14.2] as const);
    for (const [x, z] of trees) bush(x, 2.6, z, 1.1, 260, 1.7);
    const wood = mergeGeometries(
      trees.flatMap(([x, z]) => [
        new THREE.CylinderGeometry(0.12, 0.2, 3.4, 8).translate(x, 1.7, z).toNonIndexed(),
        new THREE.CylinderGeometry(1.25, 1.35, 0.55, 32).translate(x, 0.275, z).toNonIndexed(),
      ]),
    );
    const mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, metalness: 0 }), matrices.length);
    matrices.forEach((matrix, i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, colors[i]);
    });
    return { leaves: mesh, wood };
  }, [list]);
  return (
    <group>
      <primitive object={leaves} />
      <mesh geometry={wood} material={materials().planter} />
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

/** Where visitors stand: [angle of the display they face (deg), distance from the centre, height (m), turn (deg), walking]. */
const VISITORS: [number, number, number, number, boolean][] = [
  [-41, 11.6, 1.74, 6, false],
  [-38, 11.9, 1.62, -10, false],
  [-21, 10.4, 1.8, 30, true],
  [8, 12.6, 1.68, -8, false],
  [5, 12.2, 1.58, 4, false],
  [27, 9.6, 1.83, -70, true],
  [43, 12.0, 1.71, -4, false],
  [-9, 9.8, 1.77, 160, true],
  [19, 9.4, 1.65, 120, true],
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
