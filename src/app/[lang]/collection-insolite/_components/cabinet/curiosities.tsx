"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type JSX } from "react";
import * as THREE from "three";

import { seeded } from "@/components/museum/scene/common";

import type { ItemId } from "../../i18n/types";

/**
 * Les sept objets du cabinet, faits de formes simples (aucun modèle
 * téléchargé). Chacun évoque l'histoire de son cartel.
 *
 * Repère : le centre de la vitrine est à l'origine ; le dessus du socle est
 * à y = -0.42 ; +z regarde le visiteur. Taille : environ 60 cm.
 * `still` (mouvement réduit) : rien ne bouge.
 */

type ObjectProps = { still: boolean };

/** Le dessus du socle, dans le repère de l'objet. */
const FLOOR = -0.41;

/* ── Matériaux (couleurs de DESIGN.md) ────────────────────────────────── */

const gold = new THREE.MeshStandardMaterial({ color: "#c99a5b", metalness: 0.85, roughness: 0.3 });
const goldLight = new THREE.MeshStandardMaterial({ color: "#f0d3a0", metalness: 0.6, roughness: 0.35, emissive: "#3a2a10" });
const bronze = new THREE.MeshStandardMaterial({ color: "#8a5a30", metalness: 0.35, roughness: 0.55 });
const ivory = new THREE.MeshStandardMaterial({ color: "#f4ede1", metalness: 0, roughness: 0.75 });
const dark = new THREE.MeshStandardMaterial({ color: "#0a1a1d", metalness: 0.45, roughness: 0.4 });
const screen = new THREE.MeshBasicMaterial({ color: "#1d3b3d" });
const clearGlass = new THREE.MeshStandardMaterial({
  color: "#d7e6f2",
  metalness: 0.1,
  roughness: 0.1,
  transparent: true,
  opacity: 0.28,
  depthWrite: false,
  side: THREE.DoubleSide,
});

/** Dispose une géométrie faite sur mesure quand l'objet disparaît. */
function useGeometry<T extends THREE.BufferGeometry>(make: () => T): T {
  const [geometry] = useState(make);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/* ── 01 · L'objet de Hanny : un nuage vert-bleu près d'une galaxie dorée ─ */

function Voorwerp({ still }: ObjectProps) {
  const spin = useRef<THREE.Group>(null);
  const cloud = useGeometry(() => {
    const rand = seeded(2007);
    const n = 1100;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      // Deux bras irréguliers, plus épais au centre, comme un nuage de gaz.
      const arm = i % 2;
      const t = Math.pow(rand(), 0.7);
      const r = 0.03 + t * 0.26;
      const a = t * Math.PI * 3.2 + arm * Math.PI + (rand() - 0.5) * 0.9;
      const spread = 0.02 + t * 0.05;
      pos[i * 3] = Math.cos(a) * r + (rand() - 0.5) * spread;
      pos[i * 3 + 1] = (rand() - 0.5) * (0.05 + spread);
      pos[i * 3 + 2] = Math.sin(a) * r + (rand() - 0.5) * spread;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  });
  const points = useMemo(
    () =>
      new THREE.PointsMaterial({
        color: "#9fbcbb",
        size: 0.014,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  useEffect(() => () => points.dispose(), [points]);
  useFrame((_, dt) => {
    if (spin.current && !still) spin.current.rotation.y += 0.12 * Math.min(dt, 0.1);
  });
  return (
    <group rotation={[0.55, 0, 0.15]}>
      <group ref={spin} position={[-0.05, 0, 0]}>
        <points geometry={cloud} material={points} />
      </group>
      {/* La galaxie voisine IC 2497 : un petit disque doré, et son noyau. */}
      <group position={[0.24, 0.12, -0.04]} rotation={[0.3, 0, 0.5]}>
        <mesh material={gold} scale={[1, 0.22, 1]}>
          <sphereGeometry args={[0.07, 24, 12]} />
        </mesh>
        <mesh material={goldLight}>
          <sphereGeometry args={[0.025, 16, 8]} />
        </mesh>
      </group>
    </group>
  );
}

/* ── 02 · Foldit : une chaîne de protéine repliée, comme un casse-tête ── */

function Foldit({ still }: ObjectProps) {
  const spin = useRef<THREE.Group>(null);
  const tube = useGeometry(() => {
    const rand = seeded(2011);
    const pts: THREE.Vector3[] = [];
    // D'abord une hélice (un motif typique des protéines)…
    for (let i = 0; i < 14; i++) {
      const a = i * 0.9;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.07 - 0.12, -0.28 + i * 0.03, Math.sin(a) * 0.07));
    }
    // …puis la chaîne se replie sur elle-même.
    let p = pts[pts.length - 1].clone();
    for (let i = 0; i < 18; i++) {
      p = p.clone().add(new THREE.Vector3((rand() - 0.4) * 0.2, (rand() - 0.5) * 0.14, (rand() - 0.5) * 0.2));
      p.clampLength(0, 0.3);
      pts.push(p);
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.018, 8, false);
  });
  // Les « pièces du puzzle » que les joueurs déplacent.
  const beads: [number, number, number][] = [
    [0.12, 0.08, 0.1],
    [-0.02, 0.2, -0.08],
    [0.16, -0.12, -0.05],
  ];
  useFrame((_, dt) => {
    if (spin.current && !still) spin.current.rotation.y += 0.15 * Math.min(dt, 0.1);
  });
  return (
    <group ref={spin}>
      <mesh geometry={tube} material={gold} />
      {beads.map((b, i) => (
        <mesh key={i} position={b} material={ivory}>
          <sphereGeometry args={[0.03, 16, 10]} />
        </mesh>
      ))}
    </group>
  );
}

/* ── 03 · Le steak de laboratoire : une boîte de Petri et ses bandes ──── */

function Steak() {
  // Trois couches de fines bandes croisées, découpées en rond.
  const strips = useMemo(() => {
    const out: { p: [number, number, number]; len: number; rot: number; layer: number }[] = [];
    const R = 0.15;
    for (let layer = 0; layer < 3; layer++) {
      for (let k = -3; k <= 3; k++) {
        const off = k * 0.04;
        const len = 2 * Math.sqrt(Math.max(0, R * R - off * off));
        out.push({ p: [0, FLOOR + 0.035 + layer * 0.02, off], len, rot: layer % 2 ? Math.PI / 2 : 0, layer });
      }
    }
    return out;
  }, []);
  return (
    <group rotation={[0, 0.3, 0]}>
      {/* La boîte de verre : fond et bord. */}
      <mesh position={[0, FLOOR + 0.008, 0]} material={clearGlass}>
        <cylinderGeometry args={[0.26, 0.26, 0.012, 48]} />
      </mesh>
      <mesh position={[0, FLOOR + 0.035, 0]} material={clearGlass}>
        <cylinderGeometry args={[0.26, 0.26, 0.06, 48, 1, true]} />
      </mesh>
      {strips.map((s, i) => (
        <group key={i} rotation={[0, s.rot, 0]}>
          <mesh position={s.p} material={i % 3 ? bronze : gold}>
            <boxGeometry args={[s.len, 0.018, 0.034]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── 04 · Concours Lépine : le téléphone, la goutte, la médaille ──────── */

function Lepine({ still }: ObjectProps) {
  const medal = useRef<THREE.Group>(null);
  // Une goutte : un profil tourné autour de son axe.
  const drop = useGeometry(() => {
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      const y = -Math.cos(t * Math.PI) * 0.5 + 0.5;
      const r = Math.sin(t * Math.PI) * (1 - t) * 0.9 + Math.sin(t * Math.PI) * 0.15;
      pts.push(new THREE.Vector2(r * 0.05, y * 0.1 - 0.05));
    }
    return new THREE.LatheGeometry(pts, 24);
  });
  useFrame((state) => {
    if (medal.current && !still) medal.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.35;
  });
  return (
    <group>
      {/* Le téléphone, debout, un peu incliné vers l'arrière. */}
      <group position={[-0.06, FLOOR + 0.2, -0.05]} rotation={[-0.15, 0.25, 0]}>
        <mesh material={dark}>
          <boxGeometry args={[0.2, 0.4, 0.022]} />
        </mesh>
        <mesh position={[0, 0, 0.012]} material={screen}>
          <planeGeometry args={[0.18, 0.36]} />
        </mesh>
        <mesh position={[0, 0.02, 0.03]} geometry={drop} material={goldLight} />
      </group>
      {/* La médaille, sur un petit pied, devant. */}
      <group ref={medal} position={[0.15, FLOOR + 0.1, 0.12]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={gold}>
          <cylinderGeometry args={[0.065, 0.065, 0.012, 40]} />
        </mesh>
        <mesh position={[0, 0, 0.007]} rotation={[Math.PI / 2, 0, 0]} material={goldLight}>
          <cylinderGeometry args={[0.04, 0.04, 0.004, 32]} />
        </mesh>
        <mesh position={[0, -0.08, 0]} material={bronze}>
          <boxGeometry args={[0.02, 0.06, 0.02]} />
        </mesh>
      </group>
      <mesh position={[0.15, FLOOR + 0.006, 0.12]} material={bronze}>
        <cylinderGeometry args={[0.04, 0.045, 0.012, 24]} />
      </mesh>
    </group>
  );
}

/* ── 05 · La chenille : sur un film de plastique troué ────────────────── */

function Chenille({ still }: ObjectProps) {
  const segs = useRef<(THREE.Mesh | null)[]>([]);
  const film = useGeometry(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.27, -0.2);
    s.lineTo(0.27, -0.2);
    s.lineTo(0.27, 0.2);
    s.lineTo(-0.27, 0.2);
    s.closePath();
    // Les trous laissés par les chenilles.
    for (const [x, y, r] of [
      [-0.17, 0.09, 0.035],
      [0.18, -0.1, 0.028],
      [0.05, 0.12, 0.022],
    ]) {
      const h = new THREE.Path();
      h.absarc(x, y, r, 0, Math.PI * 2, true);
      s.holes.push(h);
    }
    return new THREE.ShapeGeometry(s, 24);
  });
  const count = 8;
  useFrame((state) => {
    if (still) return;
    const t = state.clock.elapsedTime;
    segs.current.forEach((m, i) => {
      // Une vague qui court le long du corps.
      if (m) m.position.y = FLOOR + 0.04 + Math.max(0, Math.sin(t * 2.4 - i * 0.7)) * 0.022;
    });
  });
  return (
    <group rotation={[0, -0.4, 0]}>
      <mesh position={[0, FLOOR + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0.1]} geometry={film} material={clearGlass} />
      {Array.from({ length: count }, (_, i) => {
        const r = 0.036 - Math.abs(i - 3) * 0.002;
        return (
          <mesh
            key={i}
            ref={(el) => {
              segs.current[i] = el;
            }}
            position={[-0.13 + i * 0.04, FLOOR + 0.04, 0.02]}
            material={i === count - 1 ? bronze : ivory}
          >
            <sphereGeometry args={[r, 16, 10]} />
          </mesh>
        );
      })}
    </group>
  );
}

/* ── 06 · Paperfuge : le disque de papier qui tourne entre deux ficelles ─ */

function Paperfuge({ still }: ObjectProps) {
  const disc = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    if (disc.current && !still) disc.current.rotation.x += 9 * Math.min(dt, 0.1);
  });
  const spokes = [0, 1, 2, 3, 4, 5];
  return (
    // L'axe des ficelles est l'axe x ; tourné pour que le visiteur voie le disque de trois quarts.
    <group rotation={[0, -0.9, 0]} position={[0, 0.02, 0]}>
      <group ref={disc}>
        <mesh rotation={[0, 0, Math.PI / 2]} material={ivory}>
          <cylinderGeometry args={[0.17, 0.17, 0.006, 48]} />
        </mesh>
        {/* Un motif doré, pour voir le disque tourner. */}
        <mesh rotation={[0, Math.PI / 2, 0]} position={[0.004, 0, 0]} material={gold}>
          <torusGeometry args={[0.12, 0.006, 6, 48]} />
        </mesh>
        {spokes.map((k) => (
          <mesh key={k} rotation={[(k * Math.PI) / 3, 0, 0]} position={[0.004, 0, 0]} material={gold}>
            <boxGeometry args={[0.003, 0.24, 0.008]} />
          </mesh>
        ))}
      </group>
      {/* Les deux ficelles et les deux poignées. */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * 0.17, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={ivory}>
            <cylinderGeometry args={[0.003, 0.003, 0.34, 6]} />
          </mesh>
          <mesh position={[side * 0.34, 0, 0]} material={gold}>
            <cylinderGeometry args={[0.016, 0.016, 0.14, 16]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ── 07 · Ingenuity : le petit hélicoptère martien ────────────────────── */

function Ingenuity({ still }: ObjectProps) {
  const body = useRef<THREE.Group>(null);
  const top = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (still) return;
    const d = Math.min(dt, 0.1);
    // Deux rotors qui tournent en sens contraires.
    if (top.current) top.current.rotation.y += 11 * d;
    if (bottom.current) bottom.current.rotation.y -= 11 * d;
    if (body.current) body.current.position.y = Math.sin(state.clock.elapsedTime * 1.3) * 0.018 + 0.02;
  });
  const legs: [number, number][] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  return (
    <group ref={body}>
      {/* Le corps. */}
      <mesh position={[0, -0.16, 0]} material={gold}>
        <boxGeometry args={[0.13, 0.1, 0.13]} />
      </mesh>
      {/* Quatre pattes fines, écartées. */}
      {legs.map(([sx, sz], i) => (
        <mesh key={i} position={[sx * 0.1, -0.29, sz * 0.1]} rotation={[sz * 0.45, 0, -sx * 0.45]} material={dark}>
          <cylinderGeometry args={[0.005, 0.005, 0.24, 6]} />
        </mesh>
      ))}
      {/* Le mât, les deux rotors, le panneau solaire. */}
      <mesh position={[0, 0, 0]} material={dark}>
        <cylinderGeometry args={[0.01, 0.01, 0.24, 8]} />
      </mesh>
      <group ref={bottom} position={[0, -0.04, 0]}>
        <mesh material={goldLight}>
          <boxGeometry args={[0.58, 0.006, 0.04]} />
        </mesh>
      </group>
      <group ref={top} position={[0, 0.03, 0]}>
        <mesh material={goldLight}>
          <boxGeometry args={[0.58, 0.006, 0.04]} />
        </mesh>
      </group>
      <mesh position={[0, 0.13, 0]} material={dark}>
        <boxGeometry args={[0.16, 0.01, 0.09]} />
      </mesh>
      <mesh position={[0, 0.125, 0]} material={gold}>
        <boxGeometry args={[0.17, 0.006, 0.1]} />
      </mesh>
      {/* Le minuscule morceau de tissu du Flyer 1, sous le panneau. */}
      <mesh position={[0, 0.09, 0.012]} material={ivory}>
        <boxGeometry args={[0.025, 0.025, 0.004]} />
      </mesh>
    </group>
  );
}

export const CURIOSITIES: Record<ItemId, (props: ObjectProps) => JSX.Element> = {
  voorwerp: Voorwerp,
  foldit: Foldit,
  steak: Steak,
  lepine: Lepine,
  chenille: Chenille,
  paperfuge: Paperfuge,
  ingenuity: Ingenuity,
};
