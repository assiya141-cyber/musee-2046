"use client";

import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";

import { light, materials } from "@/components/museum/scene/common";

import type { ItemId } from "../../i18n/types";
import { Dust, Quality, Ribbon } from "./ambiance";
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

/* ── Matériaux (couleurs de DESIGN1.md) ────────────────────────────────── */

/** Le faisceau du projecteur : visible, mais doux. */
const beamMat = new THREE.MeshBasicMaterial({
  color: "#c99a5b",
  transparent: true,
  opacity: 0.045,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});

/** Le sol : sombre sous les objets, il se fond dans la page vers les bords. */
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
    varying vec2 vPos;
    void main() {
      float r = length(vPos);
      gl_FragColor = vec4(uColor, 0.9 * (1.0 - smoothstep(2.5, 7.5, r)));
    }
  `,
};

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
        <ringGeometry args={[1.3, 1.32, 96]} />
      </mesh>
    </group>
  );
}

/**
 * Le dessus du socle : sombre et mat, avec un léger reflet (la lumière est pour la pièce,
 * pas pour le socle).
 */
const plinthTop = new THREE.MeshStandardMaterial({ color: "#1d1d1f", metalness: 0.35, roughness: 0.55 });

/** Le socle de la pièce principale : un fût champagne, une marche, un dessus sombre cerclé de bronze. */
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
      <mesh position={[0, H + 0.002, 0]} material={plinthTop}>
        <cylinderGeometry args={[R + 0.05, R + 0.05, 0.004, 64]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, H + 0.005, 0]} material={m.champagne}>
        <ringGeometry args={[R + 0.035, R + 0.06, 96]} />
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
      <spotLight position={[0, top, 0.4]} target={target} color="#f5e6cf" intensity={70} distance={10} decay={1.4} angle={0.28} penumbra={0.8} />
      <mesh position={[0, top / 2, 0.2]} material={beamMat}>
        <cylinderGeometry args={[0.12, 1.05, top, 48, 1, true]} />
      </mesh>
    </group>
  );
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
      <fog attach="fog" args={["#000000", 7.5, 14]} />
      <hemisphereLight args={["#1d1d1f", "#000000", 0.45]} />
      <ambientLight intensity={0.1} />
      {/* Une faible lumière chaude pour deviner les objets de l'arc. */}
      <pointLight position={[0, 3.5, -3.5]} color={light("#c99a5b", 1.3)} intensity={4} distance={9} decay={1.6} />

      <Floor />
      <MainPlinth />
      <SmallPlinths />
      <Beam />
      <Ribbon still={still} phase={0} y={3.7} z={-3.4} opacity={0.3} color="#c99a5b" />
      <Ribbon still={still} phase={2.1} y={3.4} z={-3.6} opacity={0.15} color="#c99a5b" />
      <Dust still={still} />

      {ids.map((id) => (
        <Piece key={id} id={id} slot={slotOf(id)} still={still} onPick={onPick} />
      ))}
    </>
  );
}
