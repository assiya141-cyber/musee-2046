"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import type { PieceHall } from "@/content/pieces";

import { light, materials, seeded } from "../museum/scene/common";
import { prefersReducedMotion } from "./ease";

/**
 * The centrepiece of each hall (reference/DESIGN.md §7.1): a 3D object on
 * a plinth, inside a glass dome, turning at 0.15 rad/s (still with reduced
 * motion). Built from simple shapes, about 70 cm across:
 *
 * - AI · AlphaFold 2: a protein's folded chain.
 * - Space · the M87* black hole: the dark shadow in its ring of light.
 * - Medicine · CRISPR: the double helix of DNA.
 * - Environment · perovskite: the crystal's corner-sharing octahedra.
 * - Future inventions · Raspberry Pi: the small board.
 * - Humanity · the manuscripts of Timbuktu: an open book, its pages fanned.
 */

const gold = new THREE.MeshStandardMaterial({ color: "#d9b277", metalness: 0.9, roughness: 0.28, envMapIntensity: 1 });
const goldSoft = new THREE.MeshStandardMaterial({ color: "#f0d3a0", metalness: 0.6, roughness: 0.35, emissive: "#3a2a10", envMapIntensity: 0.8 });
const ice = new THREE.MeshStandardMaterial({ color: "#d7e6f2", metalness: 0.2, roughness: 0.15, transparent: true, opacity: 0.45, envMapIntensity: 1 });
const dark = new THREE.MeshStandardMaterial({ color: "#0b1a1c", metalness: 0.4, roughness: 0.5 });

function Protein() {
  const geometry = useMemo(() => {
    const rand = seeded(2020);
    const pts: THREE.Vector3[] = [];
    let p = new THREE.Vector3(0, -0.3, 0);
    for (let i = 0; i < 26; i++) {
      p = p.clone().add(new THREE.Vector3((rand() - 0.5) * 0.28, (rand() - 0.45) * 0.12, (rand() - 0.5) * 0.28));
      p.clampLength(0, 0.34);
      pts.push(p);
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.022, 8, false);
  }, []);
  return <mesh geometry={geometry} material={gold} />;
}

function BlackHole() {
  const ring = useMemo(() => new THREE.MeshBasicMaterial({ color: light("#ffb35c", 1.6) }), []);
  const halo = useMemo(() => new THREE.MeshBasicMaterial({ color: light("#ff8a3a", 1.1), transparent: true, opacity: 0.35, depthWrite: false }), []);
  return (
    <group rotation={[0.5, 0, 0.2]}>
      <mesh material={dark}>
        <sphereGeometry args={[0.17, 32, 16]} />
      </mesh>
      <mesh material={ring} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.27, 0.035, 16, 96]} />
      </mesh>
      <mesh material={halo} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.3, 0.085, 12, 96]} />
      </mesh>
    </group>
  );
}

function Helix() {
  const { spheres, rungs } = useMemo(() => {
    const s: [number, number, number][] = [];
    const r: { p: [number, number, number]; rot: number }[] = [];
    const n = 22;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const y = -0.36 + t * 0.72;
      const a = t * Math.PI * 3.2;
      s.push([Math.cos(a) * 0.16, y, Math.sin(a) * 0.16], [Math.cos(a + Math.PI) * 0.16, y, Math.sin(a + Math.PI) * 0.16]);
      r.push({ p: [0, y, 0], rot: -a });
    }
    return { spheres: s, rungs: r };
  }, []);
  return (
    <group>
      {spheres.map((p, i) => (
        <mesh key={i} position={p} material={i % 2 ? goldSoft : gold}>
          <sphereGeometry args={[0.03, 12, 8]} />
        </mesh>
      ))}
      {rungs.map(({ p, rot }, i) => (
        <mesh key={i} position={p} rotation={[0, rot, Math.PI / 2]} material={ice}>
          <cylinderGeometry args={[0.008, 0.008, 0.32, 6]} />
        </mesh>
      ))}
    </group>
  );
}

function Perovskite() {
  const cells = useMemo(() => {
    const out: [number, number, number][] = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) out.push([x * 0.15, y * 0.15, z * 0.15]);
    return out;
  }, []);
  return (
    <group rotation={[0.6, 0.4, 0]}>
      {cells.map((p, i) => (
        <mesh key={i} position={p} material={i % 3 ? gold : ice}>
          <octahedronGeometry args={[0.12, 0]} />
        </mesh>
      ))}
      <mesh material={goldSoft}>
        <sphereGeometry args={[0.05, 16, 12]} />
      </mesh>
    </group>
  );
}

function Board() {
  const pins = useMemo(() => Array.from({ length: 20 }, (_, i) => [-0.33 + i * 0.035, 0.05, -0.22] as [number, number, number]), []);
  return (
    <group rotation={[0.35, 0, 0]}>
      <mesh material={dark}>
        <boxGeometry args={[0.85, 0.03, 0.56]} />
      </mesh>
      <mesh position={[-0.05, 0.035, 0.02]} material={gold}>
        <boxGeometry args={[0.16, 0.03, 0.16]} />
      </mesh>
      <mesh position={[0.25, 0.05, 0.1]} material={goldSoft}>
        <boxGeometry args={[0.2, 0.07, 0.16]} />
      </mesh>
      <mesh position={[0.25, 0.05, -0.12]} material={goldSoft}>
        <boxGeometry args={[0.2, 0.07, 0.14]} />
      </mesh>
      {pins.map((p, i) => (
        <mesh key={i} position={p} material={gold}>
          <boxGeometry args={[0.012, 0.05, 0.012]} />
        </mesh>
      ))}
    </group>
  );
}

function Manuscript() {
  // Two covers, and pages fanning from the spine like a manuscript being read.
  const pages = [-0.9, -0.62, -0.36, -0.14, 0.14, 0.36, 0.62, 0.9];
  return (
    <group rotation={[0.35, 0, 0]} position={[0, -0.05, 0]}>
      {[-1, 1].map((side) => (
        <mesh key={side} material={gold} position={[side * 0.17, -0.02, 0]} rotation={[0, 0, side * 0.12]}>
          <boxGeometry args={[0.34, 0.018, 0.46]} />
        </mesh>
      ))}
      {pages.map((a, i) => (
        <group key={i} rotation={[0, 0, a * 0.5]}>
          <mesh material={goldSoft} position={[Math.sign(a) * 0.15, 0.03 + (1 - Math.abs(a)) * 0.06, 0]}>
            <boxGeometry args={[0.3, 0.004, 0.42]} />
          </mesh>
        </group>
      ))}
      <mesh material={gold} position={[0, -0.01, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.46, 12]} />
      </mesh>
    </group>
  );
}

const OBJECTS: Record<PieceHall, () => React.JSX.Element> = {
  ai: Protein,
  space: BlackHole,
  medicine: Helix,
  environment: Perovskite,
  future: Board,
  humanity: Manuscript,
};

/** The plinth, the dome and the turning object. `onOpen`: clicking it opens the piece's card. */
export function HeroPiece({
  hall,
  position,
  onOpen,
}: {
  hall: PieceHall;
  position: [number, number, number];
  onOpen: () => void;
}) {
  const spin = useRef<THREE.Group>(null);
  const Obj = OBJECTS[hall];
  const glass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#cfe2ff",
        metalness: 0.1,
        roughness: 0.05,
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        envMapIntensity: 1.2,
      }),
    [],
  );
  useFrame((_, dt) => {
    if (spin.current && !prefersReducedMotion()) spin.current.rotation.y += 0.15 * Math.min(dt, 0.1);
  });
  const m = materials();
  return (
    <group
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      onPointerOver={() => (document.body.style.cursor = "pointer")}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {/* Plinth: champagne metal, a warm light line at its top. */}
      <mesh position={[0, 0.5, 0]} material={m.champagne}>
        <cylinderGeometry args={[0.46, 0.52, 1, 48]} />
      </mesh>
      <mesh position={[0, 1.005, 0]} material={m.warmLight}>
        <cylinderGeometry args={[0.47, 0.47, 0.012, 48]} />
      </mesh>
      <group ref={spin} position={[0, 1.4, 0]}>
        <Obj />
      </group>
      {/* The glass dome. */}
      <mesh position={[0, 1.43, 0]} material={glass}>
        <sphereGeometry args={[0.5, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh position={[0, 1.22, 0]} material={glass}>
        <cylinderGeometry args={[0.5, 0.5, 0.42, 40, 1, true]} />
      </mesh>
      <pointLight position={[0, 2.1, 0]} color="#ffd8a8" intensity={6} distance={4} decay={1.6} />
    </group>
  );
}
