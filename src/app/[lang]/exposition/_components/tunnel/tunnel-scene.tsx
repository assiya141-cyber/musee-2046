"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

import { Dust, Quality, Ribbon, setUniform } from "@/app/[lang]/collection-insolite/_components/cabinet/ambiance";
import { light, materials } from "@/components/museum/scene/common";

import { columnOf, CORRIDOR, fovFor, MID_Z, PORTAL, PORTAL_Z, STILL_VIEW, viewAt, YEAR_COUNT, type View } from "./layout";

/**
 * Le tunnel du temps en 3D (haut de la page de l'Exposition éphémère).
 *
 * Un couloir sombre bordé de 19 colonnes de lumière, une par édition de
 * 2007 à 2025 : c'est un graphique. La hauteur de chaque colonne est
 * proportionnelle au nombre de participants (échelle linéaire depuis zéro).
 * Couleurs de DESIGN1 : Steel pour les débuts (2007–2013), Bronze Light pour
 * la Nuit plus humaniste (2014–2025), comme les deux époques de la frise ;
 * Porcelain pour le haut des colonnes et le portail. Au bout : le portail 2026.
 *
 * La page écrit dans `bridge.current.s` où en est le visiteur (0 → 1) ; la scène le
 * lit à chaque image (aucun nouveau rendu React pendant le défilement).
 * `index` : l'année choisie (sa colonne s'illumine).
 *
 * Mouvement réduit (`still`) : vue fixe d'ensemble, rien ne bouge seul.
 */

export type TunnelBridge = { s: number };

/** Steel (DESIGN1 §2.2) : les débuts. */
const EARLY = new THREE.Color("#86868b");
/** Bronze Light (DESIGN1 §2.4) : la lumière des pièces, pour la Nuit plus humaniste. */
const BRONZE_LIGHT = new THREE.Color("#c99a5b");
/** Les années « plus humanistes » commencent en 2014 (8e colonne). */
const HUMANIST_FROM = 2014 - 2007;

/* ── Les colonnes de lumière ──────────────────────────────────────────── */

/**
 * Une colonne de lumière : plus vive en haut et au cœur, plus douce sur les
 * bords ; elle s'efface au loin (pas de brouillard sur ces matériaux).
 */
const columnShader = {
  vertexShader: /* glsl */ `
    attribute vec3 aColor;
    attribute float aLight;
    varying float vV;
    varying float vLight;
    varying vec3 vColor;
    varying float vFacing;
    varying float vDist;
    void main() {
      vV = uv.y;
      vLight = aLight;
      vColor = aColor;
      vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
      vec3 n = normalize(mat3(modelMatrix * instanceMatrix) * normal);
      vec3 toCam = cameraPosition - world.xyz;
      vDist = length(toCam);
      vFacing = abs(dot(n, toCam / vDist));
      gl_Position = projectionMatrix * viewMatrix * world;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uHalo;
    varying float vV;
    varying float vLight;
    varying vec3 vColor;
    varying float vFacing;
    varying float vDist;
    void main() {
      float far = 1.0 - smoothstep(34.0, 62.0, vDist);
      float a;
      if (uHalo > 0.5) {
        a = pow(vFacing, 2.0) * (0.06 + 0.26 * vLight);
      } else {
        a = (0.35 + 0.65 * vLight) * mix(0.6, 1.0, vV) * (0.5 + 0.5 * vFacing);
      }
      // Le cœur de la colonne tire vers Porcelain, surtout en haut et quand elle est choisie.
      vec3 c = mix(vColor, vec3(0.96, 0.96, 0.97), 0.2 + 0.45 * vLight * vV);
      gl_FragColor = vec4(c * (1.1 + 0.9 * vLight), a * far);
    }
  `,
};

function columnMaterial(halo: boolean) {
  return new THREE.ShaderMaterial({
    ...columnShader,
    uniforms: { uHalo: { value: halo ? 1 : 0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
}

/**
 * Rapproche l'éclat de chaque colonne de sa cible (image par image, jamais
 * pendant le rendu React). Renvoie vrai si quelque chose a bougé.
 */
function stepGlow(glow: THREE.InstancedBufferAttribute, index: number, k: number) {
  const arr = glow.array as Float32Array;
  let moving = false;
  for (let i = 0; i < YEAR_COUNT; i++) {
    const target = index < 0 || index >= PORTAL ? 0.5 : i === index ? 1 : 0.22;
    const next = arr[i] + (target - arr[i]) * k;
    if (Math.abs(next - arr[i]) > 1e-4) moving = true;
    arr[i] = next;
  }
  glow.needsUpdate = true;
  return moving;
}

const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

function Columns({ heights, rtl, index, still }: { heights: number[]; rtl: boolean; index: number; still: boolean }) {
  const m = materials();
  const core = useRef<THREE.InstancedMesh>(null);
  const halo = useRef<THREE.InstancedMesh>(null);
  const caps = useRef<THREE.InstancedMesh>(null);
  const plinths = useRef<THREE.InstancedMesh>(null);
  const lamp = useRef<THREE.PointLight>(null);

  // Les formes : un cylindre de 1 m dont la base est à y = 0 (l'échelle y donne la hauteur).
  const geo = useMemo(() => {
    const coreG = new THREE.CylinderGeometry(0.09, 0.09, 1, 20, 1, true).translate(0, 0.5, 0);
    const haloG = new THREE.CylinderGeometry(0.3, 0.3, 1, 24, 1, true).translate(0, 0.5, 0);
    const capG = new THREE.CylinderGeometry(0.12, 0.12, 0.02, 24);
    const plinthG = new THREE.CylinderGeometry(0.3, 0.34, CORRIDOR.PLINTH_H, 32).translate(0, CORRIDOR.PLINTH_H / 2, 0);
    // Couleur (époque) et éclat de chaque colonne, partagés par le cœur et le halo.
    const color = new THREE.InstancedBufferAttribute(new Float32Array(YEAR_COUNT * 3), 3);
    const glow = new THREE.InstancedBufferAttribute(new Float32Array(YEAR_COUNT).fill(0.5), 1);
    for (let i = 0; i < YEAR_COUNT; i++) (i < HUMANIST_FROM ? EARLY : BRONZE_LIGHT).toArray(color.array, i * 3);
    for (const g of [coreG, haloG]) {
      g.setAttribute("aColor", color);
      g.setAttribute("aLight", glow);
    }
    return { coreG, haloG, capG, plinthG, glow };
  }, []);
  const mats = useMemo(() => ({ core: columnMaterial(false), halo: columnMaterial(true), cap: new THREE.MeshBasicMaterial({ color: "#f5f5f7", transparent: true, opacity: 0.7 }) }), []);
  useEffect(
    () => () => {
      for (const g of [geo.coreG, geo.haloG, geo.capG, geo.plinthG]) g.dispose();
      for (const mat of Object.values(mats)) mat.dispose();
    },
    [geo, mats],
  );

  // Place les 19 colonnes (une fois, ou si la langue change de sens).
  useEffect(() => {
    heights.forEach((h, i) => {
      const c = columnOf(i, 1, 1, rtl);
      const base = CORRIDOR.PLINTH_H;
      _m.compose(_p.set(c.x, base, c.z), _q, _s.set(1, Math.max(0.01, h), 1));
      core.current?.setMatrixAt(i, _m);
      halo.current?.setMatrixAt(i, _m);
      _m.compose(_p.set(c.x, base + h, c.z), _q, _s.set(1, 1, 1));
      caps.current?.setMatrixAt(i, _m);
      _m.compose(_p.set(c.x, 0, c.z), _q, _s.set(1, 1, 1));
      plinths.current?.setMatrixAt(i, _m);
    });
    for (const mesh of [core.current, halo.current, caps.current, plinths.current]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
  }, [heights, rtl]);

  // L'éclat : la colonne de l'année choisie s'allume ; à l'entrée et au portail, toutes brillent à moitié.
  useFrame((state, dt) => {
    const k = still ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 5);
    const moving = stepGlow(geo.glow, index, k);
    // Une lumière chaude suit la colonne choisie (pour le reflet sur les socles).
    const l = lamp.current;
    if (l) {
      const i = Math.min(Math.max(index, 0), YEAR_COUNT - 1);
      const c = columnOf(i, 1, 1, rtl);
      _p.set(c.x * 0.7, 0.8 + (heights[i] ?? 1) * 0.5, c.z + 0.8);
      l.position.lerp(_p, k);
      l.intensity = THREE.MathUtils.lerp(l.intensity, index >= 0 && index < PORTAL ? 5 : 0, k);
    }
    if (still && moving) state.invalidate();
  });

  return (
    <group>
      <instancedMesh ref={plinths} args={[geo.plinthG, m.champagne, YEAR_COUNT]} />
      <instancedMesh ref={core} args={[geo.coreG, mats.core, YEAR_COUNT]} frustumCulled={false} />
      <instancedMesh ref={halo} args={[geo.haloG, mats.halo, YEAR_COUNT]} frustumCulled={false} />
      <instancedMesh ref={caps} args={[geo.capG, mats.cap, YEAR_COUNT]} />
      <pointLight ref={lamp} color={light("#c99a5b", 1.3)} intensity={0} distance={5} decay={1.6} />
    </group>
  );
}

/* ── Le décor ─────────────────────────────────────────────────────────── */

/** Le sol : sombre au centre, il se fond dans la page sur les côtés et au loin. */
const floorShader = {
  uniforms: { uColor: { value: new THREE.Color("#000000") } },
  vertexShader: /* glsl */ `
    varying vec2 vPos;
    void main() {
      vPos = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uHalfLength;
    varying vec2 vPos;
    void main() {
      float side = 1.0 - smoothstep(2.6, 6.0, abs(vPos.x));
      float ends = 1.0 - smoothstep(uHalfLength - 6.0, uHalfLength, abs(vPos.y));
      gl_FragColor = vec4(uColor, 0.9 * side * ends);
    }
  `,
};

const LENGTH = CORRIDOR.FIRST_Z - PORTAL_Z + 16;

function Floor() {
  const line = useMemo(() => new THREE.MeshBasicMaterial({ color: "#6e6e73", transparent: true, opacity: 0.6, depthWrite: false }), []);
  useEffect(() => () => line.dispose(), [line]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...floorShader,
        uniforms: { ...floorShader.uniforms, uHalfLength: { value: LENGTH / 2 } },
        transparent: true,
        depthWrite: false,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, MID_Z]} material={mat}>
        <planeGeometry args={[14, LENGTH]} />
      </mesh>
      {/* Deux filets dorés au sol, qui filent vers le portail. */}
      {[-1, 1].map((side) => (
        <mesh key={side} rotation={[-Math.PI / 2, 0, 0]} position={[side * 2.3, 0.003, MID_Z + 3]} material={line}>
          <planeGeometry args={[0.012, LENGTH - 10]} />
        </mesh>
      ))}
    </group>
  );
}

/** Le voile de lumière du portail : doré au centre, transparent au bord. */
const veilShader = {
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform float uTime;
    varying vec2 vUv;
    void main() {
      float r = length(vUv - 0.5) * 2.0;
      float pulse = 0.9 + 0.1 * sin(uTime * 0.8);
      float a = (1.0 - smoothstep(0.0, 1.0, r)) * 0.42 * pulse + smoothstep(0.82, 0.97, r) * (1.0 - smoothstep(0.97, 1.0, r)) * 0.3;
      gl_FragColor = vec4(vec3(0.79, 0.6, 0.36), a);
    }
  `,
};

const PORTAL_R = 2.2;
const PORTAL_Y = 2.45;

/** Le portail 2026 : un anneau doré, un voile de lumière, un second anneau qui tourne lentement. */
function Portal({ still }: { still: boolean }) {
  const m = materials();
  const outer = useRef<THREE.Mesh>(null);
  const veil = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...veilShader,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const ring = useMemo(() => new THREE.MeshBasicMaterial({ color: "#f5f5f7" }), []);
  const thin = useMemo(() => new THREE.MeshBasicMaterial({ color: "#c99a5b", transparent: true, opacity: 0.7 }), []);
  useEffect(
    () => () => {
      veil.dispose();
      ring.dispose();
      thin.dispose();
    },
    [veil, ring, thin],
  );
  useFrame((state, dt) => {
    if (still) return;
    setUniform(veil, "uTime", state.clock.elapsedTime);
    if (outer.current) outer.current.rotation.z += 0.08 * Math.min(dt, 0.1);
  });
  return (
    <group position={[0, 0, PORTAL_Z]}>
      <mesh position={[0, PORTAL_Y, 0]} material={ring}>
        <torusGeometry args={[PORTAL_R, 0.045, 16, 128]} />
      </mesh>
      <mesh ref={outer} position={[0, PORTAL_Y, -0.05]} material={thin}>
        <torusGeometry args={[PORTAL_R + 0.28, 0.012, 8, 128]} />
      </mesh>
      <mesh position={[0, PORTAL_Y, -0.02]} material={veil}>
        <planeGeometry args={[PORTAL_R * 2, PORTAL_R * 2]} />
      </mesh>
      {/* La marche sous le portail. */}
      <mesh position={[0, 0.06, 0]} material={m.champagne}>
        <boxGeometry args={[PORTAL_R * 2 + 0.6, 0.12, 0.7]} />
      </mesh>
      <pointLight position={[0, PORTAL_Y, 1.5]} color={light("#c99a5b", 1.3)} intensity={8} distance={9} decay={1.5} />
    </group>
  );
}

/* ── La caméra ────────────────────────────────────────────────────────── */

const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();

/** La caméra suit la position de la page (amortie) ; vue fixe en mouvement réduit. */
function Rig({ bridge, still, rtl, heights }: { bridge: RefObject<TunnelBridge>; still: boolean; rtl: boolean; heights: number[] }) {
  const cur = useRef<{ pos: THREE.Vector3; look: THREE.Vector3 } | null>(null);
  const lastFov = useRef(0);
  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / Math.max(1, state.size.height);
    const fov = fovFor(aspect);
    if (fov !== lastFov.current) {
      lastFov.current = fov;
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
    const v: View = still ? STILL_VIEW : viewAt(bridge.current.s, rtl, heights);
    _pos.set(...v.pos);
    _look.set(...v.look);
    if (!cur.current || still) {
      cur.current = { pos: _pos.clone(), look: _look.clone() };
    } else {
      const k = 1 - Math.exp(-Math.min(dt, 0.1) * 4);
      cur.current.pos.lerp(_pos, k);
      cur.current.look.lerp(_look, k);
    }
    cam.position.copy(cur.current.pos);
    cam.lookAt(cur.current.look);
  }, -2);
  return null;
}

/** La poussière accompagne la caméra le long du couloir. */
function TravellingDust({ still }: { still: boolean }) {
  const group = useRef<THREE.Group>(null);
  const small = useThree((s) => s.size.width < 640);
  useFrame((state) => {
    if (group.current) group.current.position.z = state.camera.position.z - 2;
  });
  return (
    <group ref={group}>
      <Dust still={still} count={small ? 100 : 180} width={5} depth={6} zStart={-4} />
    </group>
  );
}

export function TunnelScene({
  bridge,
  heights,
  index,
  rtl,
  still,
}: {
  bridge: RefObject<TunnelBridge>;
  heights: number[];
  index: number;
  rtl: boolean;
  still: boolean;
}) {
  // Avec le mouvement réduit, la scène ne se redessine que sur demande : un choix d'année en est une.
  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => invalidate(), [index, invalidate]);

  return (
    <>
      <Quality />
      <Rig bridge={bridge} still={still} rtl={rtl} heights={heights} />
      <hemisphereLight args={["#1d1d1f", "#000000", 0.5]} />
      <ambientLight intensity={0.12} />

      <Floor />
      <Columns heights={heights} rtl={rtl} index={index} still={still} />
      <Portal still={still} />

      {/* Le ruban doré, en travers du couloir, qui flotte devant le portail (comme dans le cabinet). */}
      <Ribbon still={still} phase={0} y={PORTAL_Y + 1.9} z={PORTAL_Z + 1.2} opacity={0.55} color="#c99a5b" length={10} />
      <Ribbon still={still} phase={2.1} y={PORTAL_Y + 1.5} z={PORTAL_Z + 1} opacity={0.28} color="#c99a5b" length={10} />
      <TravellingDust still={still} />
      {/* Plus de poussière devant le portail. */}
      <group position={[0, 0, PORTAL_Z + 2]}>
        <Dust still={still} count={120} width={5} depth={4} zStart={-2} />
      </group>
    </>
  );
}
