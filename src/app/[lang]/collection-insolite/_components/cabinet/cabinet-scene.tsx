"use client";

import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type ComponentRef } from "react";
import * as THREE from "three";

import { easeCamera } from "@/components/hall/ease";
import { light, materials } from "@/components/museum/scene/common";

import type { ItemId } from "../../i18n/types";
import { CURIOSITIES } from "./curiosities";
import { angleOf, CABINET, entryPose, focusPose, fovFor, overviewDistance, overviewPose, viewShift, vitrineBase, type Pose } from "./layout";

/**
 * Le cabinet des curiosités en 3D : une pièce ronde et sombre, sept socles
 * en métal champagne sous des vitrines de verre, chacun éclairé par un
 * projecteur doré.
 *
 * - À l'arrivée, la caméra entre lentement dans la pièce jusqu'à la vue
 *   d'ensemble (les sept vitrines en entier).
 * - Le visiteur tourne autour avec la souris ou le doigt (pas de zoom à la
 *   molette : la page doit continuer à défiler).
 * - Choisir un objet (ici ou avec les boutons de la section) fait voler la
 *   caméra devant sa vitrine, avec la même courbe que l'entrée des salles
 *   (`easeCamera`).
 * - Mouvement réduit (`still`) : pas d'entrée, pas de rotation automatique,
 *   pas d'amortissement, objets immobiles ; la caméra se place directement.
 */

export type CabinetObject = { id: ItemId; num: string };

const FLIGHT_MS = 1200;
const ENTRY_MS = 4200;

/* ── Matériaux propres au cabinet (couleurs de DESIGN.md) ─────────────── */

const floorMat = new THREE.MeshStandardMaterial({ color: "#0a1a1d", metalness: 0.35, roughness: 0.32 });
const wallMat = new THREE.MeshStandardMaterial({ color: "#12292b", metalness: 0.15, roughness: 0.75, side: THREE.BackSide });
/** Le cône de lumière du projecteur : à peine perceptible. */
const beamMat = new THREE.MeshBasicMaterial({
  color: "#f0d3a0",
  transparent: true,
  opacity: 0.014,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
  side: THREE.DoubleSide,
});
/** Le verre des vitrines : très clair, une seule face, pour bien voir l'objet. */
const glassMat = new THREE.MeshBasicMaterial({ color: "#d7e6f2", transparent: true, opacity: 0.045, depthWrite: false });

/** Le numéro doré d'un socle (« 01 »), dessiné sur une petite toile. */
function useNumberMaterial(num: string) {
  const mat = useMemo(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 128;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    const draw = () => {
      const ctx = canvas.getContext("2d")!;
      const family = getComputedStyle(document.documentElement).getPropertyValue("--font-cormorant").trim() || "Georgia";
      ctx.clearRect(0, 0, 256, 128);
      ctx.font = `500 96px ${family}, Georgia, serif`;
      ctx.fillStyle = "#c99a5b";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(num, 128, 68);
      texture.needsUpdate = true;
    };
    draw();
    void document.fonts.ready.then(draw);
    return new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false, toneMapped: false });
  }, [num]);
  useEffect(
    () => () => {
      mat.map?.dispose();
      mat.dispose();
    },
    [mat],
  );
  return mat;
}

/* ── La pièce ─────────────────────────────────────────────────────────── */

function Room() {
  const m = materials();
  const { ROOM, RING, WALL_HEIGHT } = CABINET;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floorMat}>
        <circleGeometry args={[ROOM, 96]} />
      </mesh>
      {/* Le filet doré au sol, autour des vitrines. */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]} material={m.champagne}>
        <ringGeometry args={[RING + 0.85, RING + 0.89, 128]} />
      </mesh>
      <mesh position={[0, WALL_HEIGHT / 2, 0]} material={wallMat}>
        <cylinderGeometry args={[ROOM, ROOM, WALL_HEIGHT, 96, 1, true]} />
      </mesh>
      {/* Une ligne de lumière chaude en haut du mur, et une plinthe dorée en bas. */}
      <mesh position={[0, WALL_HEIGHT - 0.4, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.warmSoft}>
        <torusGeometry args={[ROOM - 0.05, 0.03, 6, 160]} />
      </mesh>
      <mesh position={[0, 0.15, 0]} material={m.champagne}>
        <cylinderGeometry args={[ROOM - 0.03, ROOM - 0.03, 0.3, 96, 1, true]} />
      </mesh>
    </group>
  );
}

/* ── Une vitrine ──────────────────────────────────────────────────────── */

function Vitrine({
  obj,
  index,
  count,
  rtl,
  selected,
  still,
  onPick,
}: {
  obj: CabinetObject;
  index: number;
  count: number;
  rtl: boolean;
  selected: boolean;
  still: boolean;
  onPick: (id: ItemId) => void;
}) {
  const m = materials();
  const { PLINTH_R, PLINTH_H, OBJECT_Y, GLASS_R, GLASS_H } = CABINET;
  const number = useNumberMaterial(obj.num);
  const Curiosity = CURIOSITIES[obj.id];
  // Le projecteur vise l'objet : sa cible est un point de la vitrine.
  const target = useMemo(() => new THREE.Object3D(), []);
  const spotY = 4.4;
  const spotZ = 0.6;

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    // Un glissement pour tourner n'est pas un clic.
    if (e.delta > 6) return;
    onPick(obj.id);
  };

  return (
    // Le repère local de la vitrine : +z regarde vers l'extérieur du cercle.
    <group position={vitrineBase(index, count, rtl)} rotation={[0, angleOf(index, count, rtl), 0]}>
      <group
        onClick={onClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => (document.body.style.cursor = "")}
      >
        {/* Socle en métal champagne, avec un filet de lumière à son sommet. */}
        <mesh position={[0, PLINTH_H / 2, 0]} material={m.champagne}>
          <cylinderGeometry args={[PLINTH_R, PLINTH_R + 0.05, PLINTH_H, 48]} />
        </mesh>
        <mesh position={[0, PLINTH_H + 0.006, 0]} material={m.warmLight}>
          <cylinderGeometry args={[PLINTH_R + 0.01, PLINTH_R + 0.01, 0.012, 48]} />
        </mesh>
        {/* L'objet. */}
        <group position={[0, OBJECT_Y, 0]}>
          <Curiosity still={still} />
        </group>
        {/* La vitrine : un cylindre et un dôme de verre, un anneau doré à leur pied. */}
        <mesh position={[0, PLINTH_H + GLASS_H / 2 + 0.01, 0]} material={glassMat}>
          <cylinderGeometry args={[GLASS_R, GLASS_R, GLASS_H, 40, 1, true]} />
        </mesh>
        <mesh position={[0, PLINTH_H + GLASS_H + 0.01, 0]} material={glassMat}>
          <sphereGeometry args={[GLASS_R, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <mesh position={[0, PLINTH_H + 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.champagne}>
          <torusGeometry args={[GLASS_R, 0.015, 8, 48]} />
        </mesh>
      </group>
      {/* Le numéro, sur la face avant du socle. */}
      <mesh position={[0, PLINTH_H * 0.72, PLINTH_R + 0.03]} material={number}>
        <planeGeometry args={[0.32, 0.16]} />
      </mesh>
      {/* Le projecteur doré et son cône de lumière, à peine visible. */}
      <primitive object={target} position={[0, OBJECT_Y, 0]} />
      <spotLight
        position={[0, spotY, spotZ]}
        target={target}
        color="#f0d3a0"
        intensity={selected ? 30 : 20}
        distance={7}
        decay={1.5}
        angle={0.34}
        penumbra={0.75}
      />
      <mesh position={[0, (spotY + PLINTH_H) / 2, spotZ / 2]} rotation={[Math.atan2(spotZ, spotY - PLINTH_H), 0, 0]} material={beamMat}>
        <cylinderGeometry args={[0.04, 0.6, spotY - PLINTH_H, 32, 1, true]} />
      </mesh>
    </group>
  );
}

/* ── Le cadrage : champ de vision et décalage selon l'écran ───────────── */

/** Le titre occupe une partie de l'écran : l'image se décale vers l'espace libre. */
function Framing({ rtl }: { rtl: boolean }) {
  const last = useRef("");
  useFrame((state) => {
    const cam = state.camera as THREE.PerspectiveCamera;
    const { width: w, height: h } = state.size;
    const aspect = w / Math.max(1, h);
    const fov = fovFor(aspect);
    const shift = viewShift(aspect, rtl);
    const key = `${w}x${h}:${fov}:${shift.x}:${shift.y}`;
    if (key === last.current) return;
    last.current = key;
    cam.fov = fov;
    cam.aspect = aspect;
    cam.setViewOffset(w, h, shift.x * w, shift.y * h, w, h);
    cam.updateProjectionMatrix();
    state.invalidate();
  }, -2);
  return null;
}

/* ── La caméra : entrée, rotation à la main, vol vers une vitrine ─────── */

type Controls = ComponentRef<typeof OrbitControls>;
type Flight = { fromP: THREE.Vector3; fromT: THREE.Vector3; toP: THREE.Vector3; toT: THREE.Vector3; start: number; ms: number };

function CameraRig({ selectedIndex, count, rtl, still }: { selectedIndex: number; count: number; rtl: boolean; still: boolean }) {
  // Les contrôles par défaut (OrbitControls `makeDefault`), lus dans l'état de la scène.
  const get = useThree((s) => s.get);
  const ready = useThree((s) => s.controls) != null;
  // Le format de l'écran, arrondi (un redimensionnement recadre la vue).
  const aspect = useThree((s) => Math.round((s.size.width / Math.max(1, s.size.height)) * 20) / 20);
  const flight = useRef<Flight | null>(null);
  const entered = useRef(false);

  useEffect(() => {
    const { camera, invalidate } = get();
    const c = get().controls as Controls | null;
    if (!c) return;
    const pose: Pose = selectedIndex >= 0 ? focusPose(selectedIndex, count, rtl, aspect) : overviewPose(aspect);
    const toP = new THREE.Vector3(...pose.position);
    const toT = new THREE.Vector3(...pose.target);

    if (still) {
      // Mouvement réduit : la caméra se place directement.
      entered.current = true;
      flight.current = null;
      camera.position.copy(toP);
      c.target.copy(toT);
      c.update();
      invalidate();
      return;
    }
    if (!entered.current) {
      // L'arrivée : la caméra part du seuil de la pièce et entre lentement.
      entered.current = true;
      const start = entryPose(aspect, rtl);
      camera.position.set(...start.position);
      c.target.set(...start.target);
      flight.current = { fromP: camera.position.clone(), fromT: c.target.clone(), toP, toT, start: performance.now(), ms: ENTRY_MS };
      return;
    }
    flight.current = { fromP: camera.position.clone(), fromT: c.target.clone(), toP, toT, start: performance.now(), ms: FLIGHT_MS };
  }, [selectedIndex, count, rtl, still, aspect, get, ready]);

  useFrame((state) => {
    const c = state.controls as Controls | null;
    if (!c) return;
    const f = flight.current;
    // La rotation lente n'a lieu qu'en vue d'ensemble, hors vol, sans mouvement réduit.
    c.autoRotate = !still && selectedIndex < 0 && !f;
    if (!f) {
      c.enabled = true;
      return;
    }
    c.enabled = false;
    const t = Math.min(1, (performance.now() - f.start) / f.ms);
    const e = easeCamera(t);
    state.camera.position.lerpVectors(f.fromP, f.toP, e);
    c.target.lerpVectors(f.fromT, f.toT, e);
    c.update();
    if (t >= 1) flight.current = null;
  });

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

/** La brume suit la distance de la caméra : les vitrines restent nettes, le mur se perd dans la nuit. */
function Fog() {
  const aspect = useThree((s) => Math.round((s.size.width / Math.max(1, s.size.height)) * 10) / 10);
  const d = overviewDistance(aspect);
  return <fog attach="fog" args={["#050e10", d + 3, d + 20]} />;
}

export function CabinetScene({
  objects,
  selected,
  onPick,
  rtl,
  still,
}: {
  objects: CabinetObject[];
  selected: ItemId | null;
  onPick: (id: ItemId) => void;
  rtl: boolean;
  still: boolean;
}) {
  const selectedIndex = objects.findIndex((o) => o.id === selected);
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  return (
    <>
      <Quality />
      <Framing rtl={rtl} />
      <color attach="background" args={["#050e10"]} />
      <Fog />
      <hemisphereLight args={["#1d3b3d", "#050e10", 0.7]} />
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 5, 0]} color={light("#ffd6a0", 1)} intensity={6} distance={12} decay={1.5} />

      <Room />
      {objects.map((obj, i) => (
        <Vitrine
          key={obj.id}
          obj={obj}
          index={i}
          count={objects.length}
          rtl={rtl}
          selected={i === selectedIndex}
          still={still}
          onPick={onPick}
        />
      ))}

      <OrbitControls
        makeDefault
        enableZoom={false}
        enablePan={false}
        enableDamping={!still}
        autoRotateSpeed={rtl ? 0.35 : -0.35}
        minPolarAngle={0.55}
        maxPolarAngle={1.52}
      />
      <CameraRig selectedIndex={selectedIndex} count={objects.length} rtl={rtl} still={still} />
    </>
  );
}
