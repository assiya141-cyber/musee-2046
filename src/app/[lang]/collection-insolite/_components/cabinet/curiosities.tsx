"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type JSX } from "react";
import * as THREE from "three";

import { seeded } from "@/components/museum/scene/common";

import type { ItemId } from "../../i18n/types";

/**
 * Les sept objets du cabinet, faits en code (aucun modèle téléchargé), assez
 * détaillés pour être reconnus au premier coup d'œil.
 *
 * Repère : l'objet est centré sur l'axe y ; il est POSÉ sur le dessus du socle,
 * à y = FLOOR (rien ne flotte : les objets suspendus ont un petit présentoir) ;
 * +z regarde le visiteur. Taille : environ 60 cm de haut.
 * Couleurs : celles de DESIGN1.md (Bronze Light, Porcelain, Steel, #111, #1d1d1f).
 * `still` (mouvement réduit) : rien ne bouge.
 */

type ObjectProps = { still: boolean };

/** Le dessus du socle, dans le repère de l'objet. */
export const FLOOR = -0.41;

/* ── Matériaux (couleurs de DESIGN1.md) ────────────────────────────────── */

const bronzeMetal = new THREE.MeshStandardMaterial({ color: "#c99a5b", metalness: 0.85, roughness: 0.3 });
const bronzeMatte = new THREE.MeshStandardMaterial({ color: "#c99a5b", metalness: 0.2, roughness: 0.75 });
const porcelain = new THREE.MeshStandardMaterial({ color: "#f5f5f7", metalness: 0, roughness: 0.7 });
const porcelainGlow = new THREE.MeshStandardMaterial({ color: "#f5f5f7", emissive: "#f5f5f7", emissiveIntensity: 0.9, roughness: 0.4 });
const steel = new THREE.MeshStandardMaterial({ color: "#86868b", metalness: 0.5, roughness: 0.45 });
const dark = new THREE.MeshStandardMaterial({ color: "#111111", metalness: 0.4, roughness: 0.45 });
const ink = new THREE.MeshStandardMaterial({ color: "#1d1d1f", metalness: 0.2, roughness: 0.6 });
const glass = new THREE.MeshStandardMaterial({
  color: "#f5f5f7",
  metalness: 0.1,
  roughness: 0.08,
  transparent: true,
  opacity: 0.22,
  depthWrite: false,
  side: THREE.DoubleSide,
});

/** Crée une ressource une seule fois et la libère quand l'objet disparaît. */
function useDisposable<T extends { dispose: () => void }>(make: () => T): T {
  const [res] = useState(make);
  useEffect(() => () => res.dispose(), [res]);
  return res;
}

/** Une texture dessinée sur une toile 2D (écran de téléphone, papier imprimé). */
function useCanvasTexture(size: [number, number], draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void) {
  return useDisposable(() => {
    const canvas = document.createElement("canvas");
    [canvas.width, canvas.height] = size;
    const ctx = canvas.getContext("2d");
    if (ctx) draw(ctx, canvas.width, canvas.height);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  });
}

/** Un petit présentoir de musée : un disque posé sur le socle et une fine tige. */
function Stand({ height }: { height: number }) {
  return (
    <group>
      <mesh position={[0, FLOOR + 0.008, 0]} material={bronzeMetal}>
        <cylinderGeometry args={[0.09, 0.1, 0.016, 40]} />
      </mesh>
      <mesh position={[0, FLOOR + height / 2, 0]} material={bronzeMetal}>
        <cylinderGeometry args={[0.006, 0.006, height, 10]} />
      </mesh>
    </group>
  );
}

/* ── 01 · L'objet de Hanny : la galaxie, le nuage, le faisceau ─────────── */

function Voorwerp({ still }: ObjectProps) {
  const spin = useRef<THREE.Group>(null);
  // La galaxie IC 2497 : un disque spiralé à deux bras, plus dense au centre.
  const galaxy = useDisposable(() => {
    const rand = seeded(2497);
    const n = 1200;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const arm = i % 2;
      const t = Math.pow(rand(), 0.8);
      const r = 0.015 + t * 0.15;
      const a = Math.log(1 + t * 6) * 2.4 + arm * Math.PI + (rand() - 0.5) * 0.5;
      pos[i * 3] = Math.cos(a) * r + (rand() - 0.5) * 0.015;
      pos[i * 3 + 1] = (rand() - 0.5) * 0.012 * (1 - t);
      pos[i * 3 + 2] = Math.sin(a) * r + (rand() - 0.5) * 0.015;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  });
  // Le « Voorwerp » : un nuage de gaz irrégulier, plus loin.
  const cloud = useDisposable(() => {
    const rand = seeded(2007);
    const n = 600;
    const pos = new Float32Array(n * 3);
    const lobes: [number, number, number, number][] = [
      [0, 0, 0, 0.07],
      [0.06, 0.03, 0.02, 0.05],
      [-0.05, -0.02, 0.01, 0.05],
      [0.02, -0.05, -0.03, 0.04],
    ];
    for (let i = 0; i < n; i++) {
      const [cx, cy, cz, r] = lobes[i % lobes.length];
      const u = rand() * Math.PI * 2;
      const v = Math.acos(2 * rand() - 1);
      const d = Math.cbrt(rand()) * r;
      pos[i * 3] = cx + Math.sin(v) * Math.cos(u) * d;
      pos[i * 3 + 1] = cy + Math.cos(v) * d * 0.7;
      pos[i * 3 + 2] = cz + Math.sin(v) * Math.sin(u) * d;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return g;
  });
  const starMat = useDisposable(
    () => new THREE.PointsMaterial({ color: "#f5f5f7", size: 0.012, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  const gasMat = useDisposable(
    () => new THREE.PointsMaterial({ color: "#86868b", size: 0.016, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending }),
  );
  // Le faisceau de lumière de l'ancien quasar, qui éclaire le nuage.
  const beamMat = useDisposable(
    () => new THREE.MeshBasicMaterial({ color: "#c99a5b", transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }),
  );
  useFrame((_, dt) => {
    if (spin.current && !still) spin.current.rotation.y += 0.1 * Math.min(dt, 0.1);
  });
  return (
    <group>
      {/* Une tige courte : la galaxie reste près du socle. */}
      <Stand height={0.2} />
      <group ref={spin} position={[0, -0.15, 0]}>
        {/* La galaxie, inclinée, et son noyau brillant. */}
        <group position={[-0.1, 0, 0]} rotation={[0.9, 0, 0.25]}>
          <points geometry={galaxy} material={starMat} />
          <mesh material={porcelainGlow}>
            <sphereGeometry args={[0.022, 20, 12]} />
          </mesh>
        </group>
        {/* Le faisceau, du noyau vers le nuage. */}
        <mesh position={[0.06, 0.03, 0]} rotation={[0, 0, -Math.PI / 2 + 0.2]} material={beamMat}>
          <cylinderGeometry args={[0.045, 0.004, 0.26, 24, 1, true]} />
        </mesh>
        <points position={[0.22, 0.06, 0]} geometry={cloud} material={gasMat} />
      </group>
    </group>
  );
}

/* ── 02 · Foldit : une protéine repliée (hélices, feuillets) et l'écran du jeu ─ */

function Foldit({ still }: ObjectProps) {
  const spin = useRef<THREE.Group>(null);
  const glow = useRef<THREE.MeshStandardMaterial>(null);
  // Deux hélices et une boucle qui les relie.
  const helix = (cx: number, cz: number, y0: number, turns: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= turns * 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      pts.push(new THREE.Vector3(cx + Math.cos(a) * 0.045, y0 + i * 0.0065, cz + Math.sin(a) * 0.045));
    }
    return pts;
  };
  const helixA = useDisposable(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(-0.09, 0, -0.16, 3.5)), 200, 0.014, 8, false));
  const helixB = useDisposable(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(helix(0.1, -0.04, -0.12, 2.5)), 160, 0.014, 8, false));
  const coil = useDisposable(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.09, 0.11, 0.04),
          new THREE.Vector3(-0.02, 0.17, 0.08),
          new THREE.Vector3(0.05, 0.12, 0.06),
          new THREE.Vector3(0.1, 0.07, 0),
          new THREE.Vector3(0.12, -0.13, 0.04),
          new THREE.Vector3(0.0, -0.18, 0.08),
          new THREE.Vector3(-0.09, -0.16, 0.04),
        ]),
        120,
        0.008,
        6,
        false,
      ),
  );
  // Les feuillets : des rubans plats terminés en flèche.
  const sheets: { p: [number, number, number]; r: number }[] = [
    { p: [0.0, -0.02, 0.1], r: 0.2 },
    { p: [0.0, 0.03, 0.115], r: 0.2 },
    { p: [0.0, 0.08, 0.13], r: 0.2 },
  ];
  const arrow = useDisposable(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.08, -0.012);
    s.lineTo(0.05, -0.012);
    s.lineTo(0.05, -0.024);
    s.lineTo(0.085, 0);
    s.lineTo(0.05, 0.024);
    s.lineTo(0.05, 0.012);
    s.lineTo(-0.08, 0.012);
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: false });
  });
  // Les contacts trouvés par les joueurs : de petites billes qui s'allument.
  const contacts: [number, number, number][] = [
    [-0.04, 0.0, 0.07],
    [0.05, -0.06, 0.07],
    [0.02, 0.1, 0.02],
  ];
  useFrame((state, dt) => {
    if (still) return;
    if (spin.current) spin.current.rotation.y += 0.14 * Math.min(dt, 0.1);
    if (glow.current) glow.current.emissiveIntensity = 0.5 + 0.5 * Math.sin(state.clock.elapsedTime * 2);
  });
  return (
    <group>
      <Stand height={0.27} />
      {/* L'écran du jeu : un fin cadre, derrière la protéine. */}
      <group position={[0, 0.02, -0.2]}>
        {[
          [0, 0.2, 0.5, 0.012],
          [0, -0.2, 0.5, 0.012],
          [0.25, 0, 0.012, 0.412],
          [-0.25, 0, 0.012, 0.412],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0]} material={steel}>
            <boxGeometry args={[w, h, 0.012]} />
          </mesh>
        ))}
        <mesh position={[0, -0.33, 0]} material={steel}>
          <boxGeometry args={[0.012, 0.15, 0.012]} />
        </mesh>
      </group>
      <group ref={spin} position={[0, 0.03, 0]}>
        <mesh geometry={helixA} material={bronzeMetal} />
        <mesh geometry={helixB} material={bronzeMetal} />
        <mesh geometry={coil} material={steel} />
        {sheets.map((s, i) => (
          <mesh key={i} geometry={arrow} position={s.p} rotation={[0, s.r, i % 2 ? Math.PI : 0]} material={porcelain} />
        ))}
        {contacts.map((c, i) => (
          <mesh key={i} position={c}>
            <sphereGeometry args={[0.018, 16, 10]} />
            <meshStandardMaterial ref={i === 0 ? glow : undefined} color="#c99a5b" emissive="#c99a5b" emissiveIntensity={0.7} roughness={0.4} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ── 03 · Le steak de laboratoire : boîte de Petri, galette de fibres, pipette ─ */

function Steak() {
  // La galette : des fibres fines, côte à côte (les 20 000 bandes de muscle).
  const fibres = useMemo(() => {
    const out: { z: number; len: number; y: number }[] = [];
    const R = 0.13;
    for (let k = -9; k <= 9; k++) {
      const z = k * 0.014;
      const len = 2 * Math.sqrt(Math.max(0, R * R - z * z));
      out.push({ z, len, y: 0.048 + Math.cos((k / 9) * (Math.PI / 2)) * 0.008 });
    }
    return out;
  }, []);
  return (
    <group rotation={[0, 0.35, 0]}>
      {/* La boîte de Petri : fond, bord, et son couvercle posé de travers à côté. */}
      <mesh position={[0, FLOOR + 0.004, 0]} material={glass}>
        <cylinderGeometry args={[0.2, 0.2, 0.008, 56]} />
      </mesh>
      <mesh position={[0, FLOOR + 0.03, 0]} material={glass}>
        <cylinderGeometry args={[0.2, 0.2, 0.052, 56, 1, true]} />
      </mesh>
      <group position={[0.035, FLOOR + 0.072, 0.025]} rotation={[0.14, 0, 0.1]}>
        <mesh material={glass}>
          <cylinderGeometry args={[0.21, 0.21, 0.006, 56]} />
        </mesh>
        <mesh position={[0, -0.02, 0]} material={glass}>
          <cylinderGeometry args={[0.21, 0.21, 0.04, 56, 1, true]} />
        </mesh>
      </group>
      {/* La galette, posée dans la boîte. */}
      <mesh position={[0, FLOOR + 0.026, 0]} material={bronzeMatte}>
        <cylinderGeometry args={[0.135, 0.14, 0.036, 48]} />
      </mesh>
      {fibres.map((f, i) => (
        <mesh key={i} position={[0, FLOOR + f.y, f.z]} rotation={[0, 0, Math.PI / 2]} material={i % 3 ? bronzeMatte : porcelain}>
          <cylinderGeometry args={[0.005, 0.005, f.len, 6]} />
        </mesh>
      ))}
      {/* La pipette, couchée devant la boîte. */}
      <group position={[-0.05, FLOOR + 0.014, 0.25]} rotation={[0, 0.35, Math.PI / 2]}>
        <mesh material={glass}>
          <cylinderGeometry args={[0.008, 0.003, 0.26, 12]} />
        </mesh>
        <mesh position={[0, -0.15, 0]} material={porcelain}>
          <sphereGeometry args={[0.018, 16, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/* ── 04 · L'appli du concours Lépine : le téléphone allumé et la médaille ── */

function Lepine({ still }: ObjectProps) {
  const medal = useRef<THREE.Group>(null);
  // L'écran : une interface simple (une goutte, des barres de mesures, un bouton).
  const screenTex = useCanvasTexture([256, 512], (ctx, w, h) => {
    ctx.fillStyle = "#111111";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "#1d1d1f";
    ctx.fillRect(16, 16, w - 32, 56);
    ctx.fillStyle = "#86868b";
    ctx.fillRect(32, 36, 90, 14);
    // La goutte.
    ctx.fillStyle = "#c99a5b";
    ctx.beginPath();
    ctx.moveTo(w / 2, 110);
    ctx.bezierCurveTo(w / 2 + 70, 210, w / 2 + 60, 270, w / 2, 270);
    ctx.bezierCurveTo(w / 2 - 60, 270, w / 2 - 70, 210, w / 2, 110);
    ctx.fill();
    // Les barres (les mesures de la journée).
    const bars = [40, 70, 55, 90, 62, 48];
    bars.forEach((b, i) => {
      ctx.fillStyle = i === 3 ? "#f5f5f7" : "#86868b";
      ctx.fillRect(36 + i * 32, 400 - b, 20, b);
    });
    // Le bouton.
    ctx.fillStyle = "#f5f5f7";
    ctx.beginPath();
    ctx.roundRect(48, 430, w - 96, 44, 22);
    ctx.fill();
  });
  const screenMat = useDisposable(() => new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false }));
  useFrame((state) => {
    if (medal.current && !still) medal.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.4;
  });
  return (
    <group>
      {/* Le petit support incliné, et le téléphone posé dessus. */}
      <mesh position={[-0.05, FLOOR + 0.03, -0.04]} rotation={[0.35, 0.2, 0]} material={ink}>
        <boxGeometry args={[0.2, 0.06, 0.1]} />
      </mesh>
      <group position={[-0.05, FLOOR + 0.24, -0.06]} rotation={[-0.2, 0.2, 0]}>
        <mesh material={dark}>
          <boxGeometry args={[0.21, 0.42, 0.024]} />
        </mesh>
        <mesh position={[0, 0, 0.0125]} material={screenMat}>
          <planeGeometry args={[0.19, 0.38]} />
        </mesh>
        {/* La caméra et le haut-parleur. */}
        <mesh position={[0, 0.2, 0.013]} material={ink}>
          <boxGeometry args={[0.05, 0.008, 0.002]} />
        </mesh>
      </group>
      {/* La médaille du concours, avec son ruban, sur un petit pied. */}
      <mesh position={[0.17, FLOOR + 0.008, 0.12]} material={bronzeMetal}>
        <cylinderGeometry args={[0.045, 0.05, 0.016, 32]} />
      </mesh>
      <mesh position={[0.17, FLOOR + 0.08, 0.12]} material={bronzeMetal}>
        <cylinderGeometry args={[0.005, 0.005, 0.14, 8]} />
      </mesh>
      <group ref={medal} position={[0.17, FLOOR + 0.2, 0.12]}>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.018, 0.06, 0]} rotation={[0, 0, s * 0.35]} material={porcelain}>
            <boxGeometry args={[0.026, 0.1, 0.004]} />
          </mesh>
        ))}
        <mesh rotation={[Math.PI / 2, 0, 0]} material={bronzeMetal}>
          <cylinderGeometry args={[0.06, 0.06, 0.012, 48]} />
        </mesh>
        <mesh position={[0, 0, 0.007]} rotation={[Math.PI / 2, 0, 0]} material={steel}>
          <cylinderGeometry args={[0.038, 0.038, 0.004, 40]} />
        </mesh>
      </group>
    </group>
  );
}

/* ── 05 · La chenille : tête, anneaux, pattes, sur un film de plastique troué ─ */

const SEGMENTS = 12;

function Chenille({ still }: ObjectProps) {
  const segs = useRef<(THREE.Group | null)[]>([]);
  const film = useDisposable(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.26, -0.17);
    s.lineTo(0.26, -0.17);
    s.lineTo(0.26, 0.17);
    s.lineTo(-0.26, 0.17);
    s.closePath();
    // Les trous laissés par les chenilles.
    for (const [x, y, r] of [
      [-0.18, 0.09, 0.035],
      [0.18, -0.1, 0.028],
      [0.06, 0.11, 0.022],
      [-0.06, -0.12, 0.018],
    ]) {
      const hole = new THREE.Path();
      hole.absarc(x, y, r, 0, Math.PI * 2, true);
      s.holes.push(hole);
    }
    return new THREE.ShapeGeometry(s, 24);
  });
  const filmMat = useDisposable(
    () => new THREE.MeshStandardMaterial({ color: "#86868b", transparent: true, opacity: 0.35, roughness: 0.2, side: THREE.DoubleSide, depthWrite: false }),
  );
  // Rayon de chaque anneau : fin à la queue, plus large au milieu, la tête à l'avant (+x).
  const radius = (i: number) => 0.024 + Math.sin((i / (SEGMENTS - 1)) * Math.PI * 0.9 + 0.15) * 0.012;
  const xs = Array.from({ length: SEGMENTS }, (_, i) => -0.2 + i * 0.034);
  useFrame((state) => {
    if (still) return;
    const t = state.clock.elapsedTime;
    segs.current.forEach((g, i) => {
      // La vague qui avance de la queue vers la tête.
      if (g) g.position.y = FLOOR + radius(i) + 0.004 + Math.max(0, Math.sin(t * 2.6 - i * 0.6)) * 0.02;
    });
  });
  return (
    <group rotation={[0, -0.5, 0]}>
      <mesh position={[0, FLOOR + 0.003, 0]} rotation={[-Math.PI / 2, 0, 0.12]} geometry={film} material={filmMat} />
      {xs.map((x, i) => {
        const r = radius(i);
        const front = i >= SEGMENTS - 4 && i < SEGMENTS - 1;
        const middle = i >= 3 && i <= 6;
        return (
          <group
            key={i}
            ref={(el) => {
              segs.current[i] = el;
            }}
            position={[x, FLOOR + r + 0.004, 0]}
          >
            {/* Un anneau, un peu aplati. */}
            <mesh scale={[0.85, 1, 1]} material={porcelain}>
              <sphereGeometry args={[r, 18, 12]} />
            </mesh>
            {/* Les vraies pattes (3 paires, à l'avant) et les fausses pattes (au milieu). */}
            {(front || middle) &&
              [-1, 1].map((s) => (
                <mesh
                  key={s}
                  position={[0, -r * 0.75, s * r * 0.75]}
                  rotation={[s * (front ? 0.5 : 0.2), 0, 0]}
                  material={front ? ink : bronzeMatte}
                >
                  <cylinderGeometry args={[front ? 0.003 : 0.006, front ? 0.002 : 0.007, front ? 0.024 : 0.014, 6]} />
                </mesh>
              ))}
            {/* La tête : plus sombre, avec deux yeux et deux mandibules. */}
            {i === SEGMENTS - 1 && (
              <group position={[r * 0.6, 0, 0]}>
                <mesh material={bronzeMatte}>
                  <sphereGeometry args={[r * 0.95, 18, 12]} />
                </mesh>
                {[-1, 1].map((s) => (
                  <group key={s}>
                    <mesh position={[r * 0.55, r * 0.35, s * r * 0.45]} material={dark}>
                      <sphereGeometry args={[r * 0.16, 10, 8]} />
                    </mesh>
                    <mesh position={[r * 0.95, -r * 0.35, s * r * 0.25]} rotation={[0, 0, -Math.PI / 2]} material={ink}>
                      <coneGeometry args={[r * 0.14, r * 0.4, 8]} />
                    </mesh>
                  </group>
                ))}
              </group>
            )}
          </group>
        );
      })}
    </group>
  );
}

/* ── 06 · Paperfuge : disque imprimé, ficelles torsadées, poignées en bois ─ */

function Paperfuge({ still }: ObjectProps) {
  const disc = useRef<THREE.Group>(null);
  // Le papier imprimé : des cercles, des rayons et un repère, pour voir le disque tourner.
  const paper = useCanvasTexture([512, 512], (ctx, w) => {
    const c = w / 2;
    ctx.fillStyle = "#f5f5f7";
    ctx.fillRect(0, 0, w, w);
    ctx.strokeStyle = "#86868b";
    ctx.lineWidth = 6;
    for (const r of [60, 130, 200, 245]) {
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(c + Math.cos(a) * 60, c + Math.sin(a) * 60);
      ctx.lineTo(c + Math.cos(a) * 245, c + Math.sin(a) * 245);
      ctx.stroke();
    }
    // Le petit tube de sang, collé au disque.
    ctx.fillStyle = "#c99a5b";
    ctx.fillRect(c + 90, c - 14, 120, 28);
  });
  const paperMat = useDisposable(() => new THREE.MeshStandardMaterial({ map: paper, roughness: 0.85, side: THREE.DoubleSide }));
  const blurMat = useDisposable(
    () => new THREE.MeshBasicMaterial({ color: "#f5f5f7", transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide }),
  );
  // Deux brins torsadés de chaque côté du disque.
  const strands = useDisposable(() => {
    const geos: THREE.TubeGeometry[] = [];
    for (const side of [-1, 1]) {
      for (const phase of [0, Math.PI]) {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 40; i++) {
          const t = i / 40;
          const x = side * (0.01 + t * 0.26);
          const a = t * Math.PI * 10 + phase;
          const spread = 0.008 * (1 - t) + 0.004;
          pts.push(new THREE.Vector3(x, Math.cos(a) * spread, Math.sin(a) * spread));
        }
        geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.0025, 5, false));
      }
    }
    return { list: geos, dispose: () => geos.forEach((g) => g.dispose()) };
  });
  useFrame((_, dt) => {
    if (disc.current && !still) disc.current.rotation.x += 10 * Math.min(dt, 0.1);
  });
  const axisY = 0.04;
  return (
    <group>
      <group rotation={[0, -0.75, 0]}>
        {/* Deux petites tiges tiennent les poignées : la Paperfuge est exposée, pas suspendue. */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.28, 0, 0]}>
            <mesh position={[0, FLOOR + 0.008, 0]} material={bronzeMetal}>
              <cylinderGeometry args={[0.04, 0.045, 0.016, 24]} />
            </mesh>
            <mesh position={[0, (FLOOR + axisY - 0.016) / 2, 0]} material={bronzeMetal}>
              <cylinderGeometry args={[0.005, 0.005, axisY - 0.016 - FLOOR, 8]} />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[0, axisY, 0]} rotation={[0, -0.75, 0]}>
        <group ref={disc}>
          <mesh rotation={[0, Math.PI / 2, 0]} material={paperMat}>
            <circleGeometry args={[0.17, 64]} />
          </mesh>
          {/* Le flou de rotation, sur le bord. */}
          {!still && (
            <mesh rotation={[0, Math.PI / 2, 0]} material={blurMat}>
              <ringGeometry args={[0.15, 0.185, 64]} />
            </mesh>
          )}
        </group>
        {strands.list.map((g, i) => (
          <mesh key={i} geometry={g} material={porcelain} />
        ))}
        {/* Les poignées en bois, perpendiculaires aux ficelles. */}
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.28, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={bronzeMatte}>
            <cylinderGeometry args={[0.016, 0.016, 0.16, 16]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ── 07 · Ingenuity : fuselage, 4 pieds, mât, 2 rotors contrarotatifs, panneau solaire ─ */

/** Une pale : fine, plus large au milieu, légèrement vrillée. */
function useBladeGeometry() {
  return useDisposable(() => {
    const s = new THREE.Shape();
    s.moveTo(0.02, -0.012);
    s.quadraticCurveTo(0.17, -0.03, 0.3, -0.01);
    s.lineTo(0.3, 0.01);
    s.quadraticCurveTo(0.17, 0.028, 0.02, 0.012);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false });
    g.rotateX(Math.PI / 2);
    return g;
  });
}

/** Un rotor : le moyeu et deux pales opposées. */
function Rotor({ y, flip, blade }: { y: number; flip: boolean; blade: THREE.BufferGeometry }) {
  return (
    <group position={[0, y, 0]} rotation={[0, flip ? Math.PI / 2 : 0, 0]}>
      <mesh material={dark}>
        <cylinderGeometry args={[0.018, 0.018, 0.016, 16]} />
      </mesh>
      {[0, Math.PI].map((a) => (
        <mesh key={a} geometry={blade} rotation={[flip ? -0.08 : 0.08, a, 0]} material={porcelain} />
      ))}
    </group>
  );
}

function Ingenuity(props: ObjectProps) {
  // Un peu plus grand que les autres : le petit hélicoptère doit se lire de loin.
  return (
    <group scale={1.15} position={[0, FLOOR * -0.15, 0]}>
      <IngenuityBody {...props} />
    </group>
  );
}

function IngenuityBody({ still }: ObjectProps) {
  const top = useRef<THREE.Group>(null);
  const bottom = useRef<THREE.Group>(null);
  const blade = useBladeGeometry();
  useFrame((_, dt) => {
    if (still) return;
    const d = Math.min(dt, 0.1);
    // Deux rotors qui tournent en sens contraires.
    if (top.current) top.current.rotation.y += 12 * d;
    if (bottom.current) bottom.current.rotation.y -= 12 * d;
  });
  // Les dimensions (fuselage de ~14 cm, comme une boîte à mouchoirs).
  const bodyY = FLOOR + 0.17;
  const legs: [number, number][] = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  return (
    <group>
      {/* Quelques cailloux martiens autour des pieds. */}
      {[
        [0.18, 0.12, 0.022],
        [-0.2, -0.08, 0.016],
        [0.05, 0.22, 0.012],
      ].map(([x, z, r], i) => (
        <mesh key={i} position={[x, FLOOR + 0.008 + r * 0.4, z]} scale={[1, 0.6, 1]} material={bronzeMatte}>
          <icosahedronGeometry args={[r, 0]} />
        </mesh>
      ))}
      {/* Le fuselage, enveloppé d'isolant doré. */}
      <mesh position={[0, bodyY, 0]} material={bronzeMetal}>
        <boxGeometry args={[0.14, 0.12, 0.14]} />
      </mesh>
      {/* Quatre pieds en fibre de carbone, écartés, avec leurs patins posés au sol. */}
      {legs.map(([sx, sz], i) => {
        const from = new THREE.Vector3(sx * 0.06, bodyY - 0.05, sz * 0.06);
        const to = new THREE.Vector3(sx * 0.22, FLOOR + 0.012, sz * 0.22);
        const mid = from.clone().add(to).multiplyScalar(0.5);
        const len = from.distanceTo(to);
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().sub(from).normalize());
        return (
          <group key={i}>
            <mesh position={mid} quaternion={q} material={dark}>
              <cylinderGeometry args={[0.005, 0.005, len, 8]} />
            </mesh>
            <mesh position={[to.x, FLOOR + 0.006, to.z]} material={ink}>
              <cylinderGeometry args={[0.02, 0.022, 0.012, 16]} />
            </mesh>
          </group>
        );
      })}
      {/* Le mât, les deux rotors, et le panneau solaire au sommet. */}
      <mesh position={[0, bodyY + 0.16, 0]} material={dark}>
        <cylinderGeometry args={[0.009, 0.009, 0.24, 10]} />
      </mesh>
      <group ref={bottom}>
        <Rotor y={bodyY + 0.12} flip={false} blade={blade} />
      </group>
      <group ref={top}>
        <Rotor y={bodyY + 0.2} flip blade={blade} />
      </group>
      <group position={[0, bodyY + 0.29, 0]}>
        <mesh material={dark}>
          <boxGeometry args={[0.16, 0.01, 0.09]} />
        </mesh>
        {/* Les cellules du panneau. */}
        {[-0.05, 0, 0.05].map((x) => (
          <mesh key={x} position={[x, 0.006, 0]} material={steel}>
            <boxGeometry args={[0.044, 0.002, 0.08]} />
          </mesh>
        ))}
        {/* Le minuscule morceau de tissu du Flyer 1, sous le panneau. */}
        <mesh position={[0, -0.012, 0.02]} material={porcelain}>
          <boxGeometry args={[0.022, 0.004, 0.022]} />
        </mesh>
      </group>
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
