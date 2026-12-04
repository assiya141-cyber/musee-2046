"use client";

import { Canvas, useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useRef, useState } from "react";
import { MathUtils, type Group, type Mesh } from "three";

/*
 * The vault door in 3D (the défi's bonus): three concentric rings, one per
 * lock, drawn like AMAN's orbit rings. A locked ring drifts with its notch
 * out of line; an open ring turns green and lines its notch up at the top.
 * When the server opens the vault, the door swings on its hinge and the
 * memories glow inside.
 *
 * The rings are also the way into the mission: a click on a ring opens
 * its lock. The canvas stays aria-hidden: the status list beside it says the
 * same thing in text, and its buttons do the same with a keyboard.
 */

export type VaultPalette = { door: string; rim: string; ring: string; accent: string; inside: string };

type Props = {
  solved: readonly boolean[];
  open: boolean;
  still: boolean;
  palette: VaultPalette;
  active: boolean;
  onReady?: () => void;
  /** A ring was clicked: go to lock `index`. */
  onPick?: (index: number) => void;
};

const DOOR_R = 1.7;
const RADII = [0.62, 1.0, 1.38];
const SPEEDS = [0.32, -0.21, 0.14];
/** Where each notch starts (radians): out of line with the top. */
const STARTS = [2.2, -2.4, 3.9];
const TOP = Math.PI / 2;
const OPEN_ANGLE = -1.75;

/** The equivalent of `target` closest to `current`, so a ring never spins the long way round. */
function nearest(current: number, target: number) {
  return target + Math.round((current - target) / (Math.PI * 2)) * Math.PI * 2;
}

/** Half the gap between two rings: the invisible band that catches a click on a ring. */
const HIT = 0.17;

function Ring({
  index,
  solved,
  still,
  palette,
  hovered,
  onHover,
  onPick,
}: {
  index: number;
  solved: boolean;
  still: boolean;
  palette: VaultPalette;
  hovered: boolean;
  onHover: (index: number | null) => void;
  onPick?: (index: number) => void;
}) {
  const group = useRef<Group>(null);

  useFrame((_, delta) => {
    const g = group.current;
    if (!g || still) return;
    if (solved) g.rotation.z = MathUtils.damp(g.rotation.z, nearest(g.rotation.z, TOP), 3.5, delta);
    else g.rotation.z += SPEEDS[index] * delta;
  });

  const color = solved || hovered ? palette.accent : palette.ring;
  const glow = solved ? 0.55 : hovered ? 0.3 : 0;
  return (
    <group ref={group} rotation={[0, 0, still ? (solved ? TOP : STARTS[index]) : STARTS[index]]}>
      <mesh scale={hovered ? 1.04 : 1}>
        <torusGeometry args={[RADII[index], hovered ? 0.05 : 0.032, 16, 180]} />
        <meshStandardMaterial color={color} emissive={glow ? palette.accent : "#000000"} emissiveIntensity={glow} roughness={0.4} metalness={0.5} />
      </mesh>
      {onPick && (
        <mesh
          onClick={(e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            onPick(index);
          }}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            onHover(index);
          }}
          onPointerOut={() => onHover(null)}
        >
          <torusGeometry args={[RADII[index], HIT, 8, 96]} />
          <meshBasicMaterial transparent opacity={0} depthWrite={false} />
        </mesh>
      )}
      {/* The notch */}
      <mesh position={[RADII[index], 0, 0.05]}>
        <boxGeometry args={[0.2, 0.08, 0.08]} />
        <meshStandardMaterial color={color} emissive={glow ? palette.accent : "#000000"} emissiveIntensity={glow ? glow + 0.25 : 0} roughness={0.35} metalness={0.4} />
      </mesh>
    </group>
  );
}

function Door({ solved, open, still, palette, onPick }: Omit<Props, "active" | "onReady">) {
  const hinge = useRef<Group>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  // Once the vault is open, the rings are no longer a way in.
  const pick = open ? undefined : onPick;

  function hover(index: number | null) {
    setHovered(index);
    document.body.style.cursor = index === null ? "" : "pointer";
  }
  // Never leave the page with a pointer cursor (the door can unmount under the mouse).
  useEffect(() => () => void (document.body.style.cursor = ""), []);

  useFrame((_, delta) => {
    const h = hinge.current;
    if (!h || still) return;
    h.rotation.y = MathUtils.damp(h.rotation.y, open ? OPEN_ANGLE : 0, 2.2, delta);
  });

  return (
    // The hinge is the door's left edge.
    <group ref={hinge} position={[-DOOR_R, 0, 0]} rotation={[0, still && open ? OPEN_ANGLE : 0, 0]}>
      <group position={[DOOR_R, 0, 0.13]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[DOOR_R, DOOR_R, 0.24, 96]} />
          <meshStandardMaterial color={palette.door} roughness={0.6} metalness={0.25} />
        </mesh>
        <mesh position={[0, 0, 0.125]}>
          <torusGeometry args={[DOOR_R - 0.06, 0.018, 12, 160]} />
          <meshStandardMaterial color={palette.rim} roughness={0.5} metalness={0.4} />
        </mesh>
        <group position={[0, 0, 0.14]}>
          {RADII.map((_, i) => (
            <Ring key={i} index={i} solved={solved[i]} still={still} palette={palette} hovered={pick !== undefined && hovered === i} onHover={hover} onPick={pick} />
          ))}
          {/* The core: lights up when the three rings are lined up. */}
          <mesh>
            <circleGeometry args={[0.2, 48]} />
            <meshStandardMaterial
              color={solved.every(Boolean) ? palette.accent : palette.rim}
              emissive={solved.every(Boolean) ? palette.accent : "#000000"}
              emissiveIntensity={solved.every(Boolean) ? 0.9 : 0}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** What waits behind the door: a glowing back wall and three memories. */
function Inside({ open, still, palette }: { open: boolean; still: boolean; palette: VaultPalette }) {
  const memories = useRef<Group>(null);
  useFrame(({ clock }) => {
    const g = memories.current;
    if (!g || still) return;
    g.children.forEach((child, i) => {
      (child as Mesh).position.y = Math.sin(clock.elapsedTime * 1.2 + i * 2.1) * 0.12 + (i - 1) * 0.35;
    });
  });
  return (
    <group position={[0, 0, -0.35]}>
      <mesh>
        <circleGeometry args={[DOOR_R * 0.96, 64]} />
        <meshBasicMaterial color={open ? palette.inside : palette.door} />
      </mesh>
      <group ref={memories} visible={open}>
        {[-0.55, 0, 0.55].map((x, i) => (
          <mesh key={i} position={[x, (i - 1) * 0.35, 0.25]}>
            <icosahedronGeometry args={[0.14, 1]} />
            <meshStandardMaterial color={palette.accent} emissive={palette.accent} emissiveIntensity={1.1} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/** AMAN's orbit line under the object, with its travelling dot. */
function Orbit({ still, palette }: { still: boolean; palette: VaultPalette }) {
  const dot = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (!dot.current || still) return;
    const a = clock.elapsedTime * 0.35;
    dot.current.position.set(Math.cos(a) * 2.45, -2.05, Math.sin(a) * 0.55);
  });
  return (
    <group>
      <mesh position={[0, -2.05, 0]} scale={[1, 0.225, 1]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[2.45, 0.006, 8, 200]} />
        <meshBasicMaterial color={palette.accent} transparent opacity={0.55} />
      </mesh>
      <mesh ref={dot} position={[0, -2.05, 0.55]}>
        <sphereGeometry args={[0.045, 16, 16]} />
        <meshBasicMaterial color={palette.accent} />
      </mesh>
    </group>
  );
}

export function VaultCanvas({ active, onReady, ...scene }: Props) {
  return (
    <Canvas
      aria-hidden
      frameloop={!active ? "never" : scene.still ? "demand" : "always"}
      dpr={[1, 1.75]}
      camera={{ fov: 40, near: 0.1, far: 50, position: [0, 0.35, 7.2] }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={() => onReady?.()}
      className="ce-vault-canvas"
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[2.5, 3.5, 5]} intensity={1.6} />
      <directionalLight position={[-4, -2, 3]} intensity={0.35} />
      {scene.open && <pointLight position={[0, 0, 0.4]} color={scene.palette.accent} intensity={6} distance={5} />}
      <group rotation={[-0.12, 0.32, 0]}>
        <mesh position={[0, 0, -0.02]}>
          <torusGeometry args={[DOOR_R + 0.08, 0.05, 16, 180]} />
          <meshStandardMaterial color={scene.palette.rim} roughness={0.45} metalness={0.5} />
        </mesh>
        <Inside open={scene.open} still={scene.still} palette={scene.palette} />
        <Door solved={scene.solved} open={scene.open} still={scene.still} palette={scene.palette} onPick={scene.onPick} />
      </group>
      <Orbit still={scene.still} palette={scene.palette} />
    </Canvas>
  );
}
