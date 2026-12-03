"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { light, materials, seeded } from "@/components/museum/scene/common";

import type { ItemId } from "../../i18n/types";
import { CURIOSITIES } from "./curiosities";
import { CAMERA, fovFor, MAIN, placeOf, SLOTS, SMALL } from "./layout";

/**
 * Le cabinet des curiosités en 3D (haut de la page).
 *
 * Au centre, sur un socle élégant, la pièce principale tourne lentement
 * dans un faisceau de lumière dorée, devant un fin ruban doré qui ondule ;
 * quelques grains de poussière brillent dans l'air. Les six autres objets,
 * plus petits, attendent en arc derrière, dans la pénombre.
 *
 * Choisir un petit objet (clic ici, ou bouton de la page) l'avance sur le
 * socle principal ; l'ancienne pièce recule à sa place. La caméra ne bouge pas.
 *
 * Mouvement réduit (`still`) : rien ne tourne, le ruban et la poussière sont
 * figés, les objets changent de place sans glisser.
 */

/* ── Matériaux (couleurs de DESIGN.md) ────────────────────────────────── */

/** Le faisceau du projecteur : visible, mais doux. */
const beamMat = new THREE.MeshBasicMaterial({
  color: "#f0d3a0",
  transparent: true,
  opacity: 0.045,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});

/** Le sol : sombre sous les objets, il se fond dans la page vers les bords. */
const floorShader = {
  uniforms: { uColor: { value: new THREE.Color("#050e10") } },
  vertexShader: /* glsl */ `
    varying vec2 vPos;
    void main() {
      vPos = position.xy;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    varying vec2 vPos;
    void main() {
      float r = length(vPos);
      gl_FragColor = vec4(uColor, 0.9 * (1.0 - smoothstep(2.5, 7.5, r)));
    }
  `,
};

/** Un fin ruban doré qui ondule (figé avec le mouvement réduit). */
const ribbonShader = {
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uPhase;
    varying float vAlpha;
    void main() {
      vec3 p = position;
      float x = p.x;
      p.y += sin(x * 0.7 + uTime * 0.35 + uPhase) * 0.32 + sin(x * 1.7 - uTime * 0.22 + uPhase) * 0.1;
      p.z += cos(x * 0.5 + uTime * 0.2 + uPhase) * 0.45;
      // Le ruban s'éteint à ses deux bouts.
      vAlpha = smoothstep(0.0, 0.3, uv.x) * smoothstep(1.0, 0.7, uv.x);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    uniform float uOpacity;
    varying float vAlpha;
    void main() {
      gl_FragColor = vec4(uColor, vAlpha * uOpacity);
    }
  `,
};

/** La poussière lumineuse : de petits grains qui montent lentement. */
const dustShader = {
  vertexShader: /* glsl */ `
    uniform float uTime;
    uniform float uPixel;
    attribute float aSeed;
    varying float vGlow;
    void main() {
      vec3 p = position;
      p.y = mod(p.y + uTime * (0.04 + aSeed * 0.05), 4.2);
      p.x += sin(uTime * 0.25 + aSeed * 6.28) * 0.12;
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      gl_PointSize = (1.5 + aSeed * 2.0) * uPixel * (6.0 / -mv.z);
      // Les grains naissent et s'éteignent en douceur, en bas et en haut.
      vGlow = smoothstep(0.0, 0.6, p.y) * smoothstep(4.2, 3.2, p.y) * (0.6 + 0.4 * sin(uTime * 0.8 + aSeed * 20.0));
      gl_Position = projectionMatrix * mv;
    }
  `,
  fragmentShader: /* glsl */ `
    uniform vec3 uColor;
    varying float vGlow;
    void main() {
      float d = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vGlow * 0.55);
    }
  `,
};

/** Change une valeur d'un matériau, image par image (jamais pendant le rendu React). */
function setUniform(mat: THREE.ShaderMaterial, name: string, value: number) {
  mat.uniforms[name].value = value;
}

/* ── Le décor ─────────────────────────────────────────────────────────── */

function Floor() {
  const m = materials();
  const mat = useMemo(() => new THREE.ShaderMaterial({ ...floorShader, transparent: true, depthWrite: false }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, -1]} material={mat}>
        <circleGeometry args={[8, 64]} />
      </mesh>
      {/* Un fin cercle doré autour du socle principal. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 0]} material={m.champagne}>
        <ringGeometry args={[1.05, 1.08, 96]} />
      </mesh>
    </group>
  );
}

/** Le socle de la pièce principale : un fût champagne, une marche, un filet de lumière. */
function MainPlinth() {
  const m = materials();
  const { PLINTH_R: R, PLINTH_H: H } = MAIN;
  return (
    <group>
      <mesh position={[0, 0.05, 0]} material={m.champagne}>
        <cylinderGeometry args={[R + 0.16, R + 0.2, 0.1, 64]} />
      </mesh>
      <mesh position={[0, H / 2, 0]} material={m.champagne}>
        <cylinderGeometry args={[R - 0.04, R, H, 64]} />
      </mesh>
      <mesh position={[0, H - 0.025, 0]} material={m.champagne}>
        <cylinderGeometry args={[R + 0.06, R + 0.06, 0.05, 64]} />
      </mesh>
      <mesh position={[0, H + 0.003, 0]} material={m.warmLight}>
        <cylinderGeometry args={[R + 0.05, R + 0.05, 0.006, 64]} />
      </mesh>
    </group>
  );
}

function SmallPlinths() {
  const m = materials();
  return (
    <>
      {SLOTS.slice(1).map((p, i) => (
        <mesh key={i} position={[p[0], SMALL.PLINTH_H / 2, p[2]]} material={m.champagne}>
          <cylinderGeometry args={[SMALL.PLINTH_R, SMALL.PLINTH_R + 0.04, SMALL.PLINTH_H, 40]} />
        </mesh>
      ))}
    </>
  );
}

/** Le projecteur au-dessus de la pièce principale, et son faisceau. */
function Beam() {
  const target = useMemo(() => new THREE.Object3D(), []);
  const top = 6.5;
  return (
    <group>
      <primitive object={target} position={[0, 1.4, 0]} />
      <spotLight position={[0, top, 0.4]} target={target} color="#f0d3a0" intensity={70} distance={10} decay={1.4} angle={0.28} penumbra={0.8} />
      <mesh position={[0, top / 2, 0.2]} material={beamMat}>
        <cylinderGeometry args={[0.12, 1.05, top, 48, 1, true]} />
      </mesh>
    </group>
  );
}

function Ribbon({ still, phase, y, opacity, color }: { still: boolean; phase: number; y: number; opacity: number; color: string }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...ribbonShader,
        uniforms: {
          uTime: { value: 0 },
          uPhase: { value: phase },
          uOpacity: { value: opacity },
          uColor: { value: new THREE.Color(color) },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [phase, opacity, color],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((state) => {
    if (!still) setUniform(mat, "uTime", state.clock.elapsedTime);
  });
  return (
    <mesh position={[0, y, -1.7]} rotation={[0, 0, 0.08]} material={mat}>
      <planeGeometry args={[9, 0.035, 220, 1]} />
    </mesh>
  );
}

function Dust({ still }: { still: boolean }) {
  const dpr = useThree((s) => s.viewport.dpr);
  const geometry = useMemo(() => {
    const rand = seeded(2046);
    const n = 180;
    const pos = new Float32Array(n * 3);
    const seed = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (rand() - 0.5) * 6;
      pos[i * 3 + 1] = rand() * 4.2;
      pos[i * 3 + 2] = -3 + rand() * 4.5;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, []);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        ...dustShader,
        uniforms: { uTime: { value: 0 }, uPixel: { value: 1 }, uColor: { value: new THREE.Color("#f0d3a0") } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      mat.dispose();
    },
    [geometry, mat],
  );
  useFrame((state) => {
    setUniform(mat, "uPixel", dpr);
    if (!still) setUniform(mat, "uTime", state.clock.elapsedTime);
  });
  return <points geometry={geometry} material={mat} frustumCulled={false} />;
}

/* ── Les objets et leurs places ───────────────────────────────────────── */

const _target = new THREE.Vector3();

/** Un objet de la collection, qui glisse vers sa place (principale ou dans l'arc). */
function Piece({ id, slot, still, onPick }: { id: ItemId; slot: number; still: boolean; onPick: (id: ItemId) => void }) {
  const group = useRef<THREE.Group>(null);
  const spin = useRef<THREE.Group>(null);
  const Curiosity = CURIOSITIES[id];
  const main = slot === 0;
  // La place d'arrivée, et la place de départ (pour poser l'objet sans glisser au premier rendu).
  const [first] = useState(() => placeOf(slot));

  useFrame((_, dt) => {
    const g = group.current;
    const s = spin.current;
    if (!g || !s) return;
    const place = placeOf(slot);
    _target.set(...place.position);
    const k = still ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 2.6);
    g.position.lerp(_target, k);
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, place.scale, k));
    if (main && !still) s.rotation.y += 0.22 * Math.min(dt, 0.1);
    else if (!main) s.rotation.y = THREE.MathUtils.lerp(s.rotation.y, Math.round(s.rotation.y / (Math.PI * 2)) * Math.PI * 2, k);
  });

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (!main) onPick(id);
  };

  return (
    <group ref={group} position={first.position} scale={first.scale}>
      <group
        ref={spin}
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (!main) document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        <Curiosity still={still || !main} />
      </group>
    </group>
  );
}

/* ── La caméra, la finesse ────────────────────────────────────────────── */

/** La caméra est fixe ; son champ de vision s'adapte à la forme de la toile. */
function Framing() {
  const last = useRef("");
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const aspect = state.size.width / Math.max(1, state.size.height);
    const fov = fovFor(aspect);
    const key = `${aspect.toFixed(3)}:${fov.toFixed(2)}`;
    if (key === last.current) return;
    last.current = key;
    cam.fov = fov;
    cam.position.set(...CAMERA.position);
    cam.lookAt(...CAMERA.target);
    cam.updateProjectionMatrix();
    state.invalidate();
  }, -2);
  return null;
}

/** Baisse la finesse de l'image si l'appareil peine (téléphones modestes). */
function Quality() {
  const setDpr = useThree((s) => s.setDpr);
  return (
    <PerformanceMonitor
      flipflops={3}
      onDecline={() => setDpr(1)}
      onIncline={() => setDpr(Math.min(window.devicePixelRatio || 1, 1.5))}
      onFallback={() => setDpr(1)}
    />
  );
}

export function CabinetScene({ order, onPick, still }: { order: ItemId[]; onPick: (id: ItemId) => void; still: boolean }) {
  useEffect(() => () => void (document.body.style.cursor = ""), []);
  // Avec le mouvement réduit, la scène ne se redessine que sur demande : un échange de places en est une.
  const invalidate = useThree((st) => st.invalidate);
  useEffect(() => invalidate(), [order, invalidate]);
  // Chaque objet garde sa clé : seul son numéro de place change.
  const slotOf = (id: ItemId) => order.indexOf(id);
  const ids = useMemo(() => [...order].sort(), [order]);

  return (
    <>
      <Quality />
      <Framing />
      <fog attach="fog" args={["#0a1a1d", 7.5, 14]} />
      <hemisphereLight args={["#1d3b3d", "#050e10", 0.45]} />
      <ambientLight intensity={0.1} />
      {/* Une faible lumière chaude pour deviner les objets de l'arc. */}
      <pointLight position={[0, 3.5, -3.5]} color={light("#ffd6a0", 1)} intensity={4} distance={9} decay={1.6} />

      <Floor />
      <MainPlinth />
      <SmallPlinths />
      <Beam />
      <Ribbon still={still} phase={0} y={2.2} opacity={0.55} color="#f0d3a0" />
      <Ribbon still={still} phase={2.1} y={1.85} opacity={0.28} color="#c99a5b" />
      <Dust still={still} />

      {ids.map((id) => (
        <Piece key={id} id={id} slot={slotOf(id)} still={still} onPick={onPick} />
      ))}
    </>
  );
}
