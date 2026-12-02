"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";

import type { Shape3D } from "./types";

/**
 * L'unique composant 3D du musée : une forme au trait doré, choisie par `shape`.
 * Utilisé en grand (scène de la salle, avec commandes) et en petit (objets des
 * souvenirs du futur). Chargé seulement dans le navigateur, voir scene-frame.tsx.
 */

/* Couleurs du thème (mêmes valeurs que globals.css : gold, gold-light, ice). */
const GOLD = new THREE.Color("#c99a5b");
const GOLD_LIGHT = new THREE.Color("#f0d3a0");
const ICE = new THREE.Color("#d7e6f2");

type Motion = { still: boolean };

/* ── Réseau de neurones (salle IA) ─────────────────────────────────── */
const LAYERS = [5, 7, 7, 4];
function Network({ still }: Motion) {
  const spheres = useRef<THREE.Mesh[]>([]);
  const { nodes, lines } = useMemo(() => {
    const nodes = LAYERS.map((count, l) =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2 + l * 0.6;
        const r = 1.1 + (count > 5 ? 0.35 : 0);
        return new THREE.Vector3((l - (LAYERS.length - 1) / 2) * 1.5, Math.sin(a) * r, Math.cos(a) * r);
      }),
    );
    const pts: number[] = [];
    for (let l = 0; l < nodes.length - 1; l++) for (const a of nodes[l]) for (const b of nodes[l + 1]) pts.push(a.x, a.y, a.z, b.x, b.y, b.z);
    const lines = new THREE.BufferGeometry();
    lines.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return { nodes, lines };
  }, []);

  useFrame(({ clock }) => {
    if (still) return;
    const t = clock.getElapsedTime();
    let k = 0;
    nodes.forEach((layer, l) =>
      layer.forEach(() => {
        const mesh = spheres.current[k++];
        if (!mesh) return;
        const wave = 0.5 + 0.5 * Math.sin(t * 2.2 - l * 1.1);
        mesh.scale.setScalar(0.8 + wave * 0.5);
        (mesh.material as THREE.MeshBasicMaterial).color.copy(GOLD).lerp(GOLD_LIGHT, wave);
      }),
    );
  });

  let i = 0;
  return (
    <group>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={ICE} transparent opacity={0.22} />
      </lineSegments>
      {nodes.flat().map((p) => {
        const k = i++;
        return (
          <mesh key={k} position={p} ref={(m) => void (m && (spheres.current[k] = m))}>
            <sphereGeometry args={[0.11, 16, 16]} />
            <meshBasicMaterial color={GOLD_LIGHT} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ── Planète, anneau et lune en orbite (espace) ────────────────────── */
function Orbit({ still }: Motion) {
  const moon = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!still && moon.current) moon.current.rotation.y += d * 0.8;
  });
  return (
    <group rotation={[0.35, 0, 0.15]}>
      <mesh>
        <sphereGeometry args={[1, 24, 16]} />
        <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.75, 0.012, 8, 96]} />
        <meshBasicMaterial color={GOLD_LIGHT} />
      </mesh>
      <group ref={moon}>
        <mesh position={[2.35, 0, 0]}>
          <sphereGeometry args={[0.16, 16, 16]} />
          <meshBasicMaterial color={ICE} />
        </mesh>
      </group>
    </group>
  );
}

/* ── Double hélice (médecine, vivant) ──────────────────────────────── */
function Helix({ still }: Motion) {
  const group = useRef<THREE.Group>(null);
  const rungs = 14;
  const items = useMemo(
    () =>
      Array.from({ length: rungs }, (_, i) => {
        const y = (i - (rungs - 1) / 2) * 0.24;
        const a = i * 0.55;
        return { y, a: new THREE.Vector3(Math.cos(a) * 0.8, y, Math.sin(a) * 0.8), b: new THREE.Vector3(-Math.cos(a) * 0.8, y, -Math.sin(a) * 0.8) };
      }),
    [],
  );
  const lines = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(items.flatMap(({ a, b }) => [a.x, a.y, a.z, b.x, b.y, b.z]), 3));
    return g;
  }, [items]);
  useFrame((_, d) => {
    if (!still && group.current) group.current.rotation.y += d * 0.5;
  });
  return (
    <group ref={group} rotation={[0, 0, 0.35]}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={ICE} transparent opacity={0.35} />
      </lineSegments>
      {items.map(({ a, b }, i) => (
        <group key={i}>
          <mesh position={a}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshBasicMaterial color={GOLD_LIGHT} />
          </mesh>
          <mesh position={b}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshBasicMaterial color={GOLD} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── Globe et satellites (environnement, planète) ──────────────────── */
function Globe({ still }: Motion) {
  const ring = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (!still && ring.current) ring.current.rotation.z += d * 0.4;
  });
  return (
    <group>
      <mesh>
        <icosahedronGeometry args={[1.25, 2]} />
        <meshBasicMaterial color={GOLD} wireframe transparent opacity={0.6} />
      </mesh>
      <group ref={ring} rotation={[1.1, 0.3, 0]}>
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const a = (k / 6) * Math.PI * 2;
          return (
            <mesh key={k} position={[Math.cos(a) * 1.8, Math.sin(a) * 1.8, 0]}>
              <sphereGeometry args={[0.07, 10, 10]} />
              <meshBasicMaterial color={k % 2 ? ICE : GOLD_LIGHT} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/* ── Nœud (inventions, agents) ─────────────────────────────────────── */
function Knot() {
  return (
    <mesh>
      <torusKnotGeometry args={[0.95, 0.22, 120, 12, 2, 3]} />
      <meshBasicMaterial color={GOLD_LIGHT} wireframe transparent opacity={0.6} />
    </mesh>
  );
}

/* ── Anneaux entrelacés (société, travail) ─────────────────────────── */
function Rings() {
  const colors = [GOLD_LIGHT, GOLD, ICE];
  return (
    <group>
      {colors.map((c, k) => (
        <mesh key={k} rotation={[k * 1.05, k * 0.6, 0]}>
          <torusGeometry args={[1.15, 0.025, 8, 96]} />
          <meshBasicMaterial color={c} />
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial color={GOLD_LIGHT} />
      </mesh>
    </group>
  );
}

/* ── Cristal (matériaux, énergie) ──────────────────────────────────── */
function Crystal() {
  return (
    <group>
      <mesh>
        <octahedronGeometry args={[1.3, 0]} />
        <meshBasicMaterial color={GOLD_LIGHT} wireframe />
      </mesh>
      <mesh scale={0.55}>
        <octahedronGeometry args={[1.3, 0]} />
        <meshBasicMaterial color={ICE} wireframe transparent opacity={0.6} />
      </mesh>
    </group>
  );
}

function Shape({ shape, still }: { shape: Shape3D } & Motion) {
  switch (shape) {
    case "network":
      return <Network still={still} />;
    case "orbit":
      return <Orbit still={still} />;
    case "helix":
      return <Helix still={still} />;
    case "globe":
      return <Globe still={still} />;
    case "knot":
      return <Knot />;
    case "rings":
      return <Rings />;
    case "crystal":
      return <Crystal />;
  }
}

/** Fait tourner la forme vers l'angle demandé par les boutons, et lentement sur elle-même. */
function Turntable({ turn, still, spin, children }: { turn: number; still: boolean; spin: boolean; children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const base = useRef(0);
  useFrame((_, d) => {
    const g = group.current;
    if (!g) return;
    if (spin && !still) base.current += d * 0.35;
    const target = turn + base.current;
    g.rotation.y += (target - g.rotation.y) * Math.min(1, d * 4);
  });
  return <group ref={group}>{children}</group>;
}

type Props = {
  shape: Shape3D;
  /** Angle demandé par les boutons (grande scène). */
  turn?: number;
  still: boolean;
  /** Dessine seulement si visible à l'écran. */
  active: boolean;
  /** Grande scène : on peut la faire tourner à la souris. */
  controls?: boolean;
};

export default function ObjectCanvas({ shape, turn = 0, still, active, controls = false }: Props) {
  return (
    <Canvas
      dpr={[1, controls ? 2 : 1.5]}
      camera={{ position: [0, 0.6, shape === "network" ? 6.4 : 5.2], fov: 45 }}
      frameloop={active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
    >
      <Turntable turn={turn} still={still} spin={!controls}>
        <Shape shape={shape} still={still} />
      </Turntable>
      {controls && <OrbitControls enableZoom={false} enablePan={false} autoRotate={!still} autoRotateSpeed={0.6} />}
    </Canvas>
  );
}
