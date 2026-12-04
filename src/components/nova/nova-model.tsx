"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * NOVA, the museum's guide: a small robot, built from simple shapes.
 *
 * A pearl-white body that floats on a ring of light, a round head with a
 * glossy black face and two glowing blue eyes, champagne-gold joints, two
 * articulated arms, and the NOVA emblem (a four-point star) on the chest.
 *
 * What makes her alive is all here, in one frame callback:
 * - she floats (a slow up-and-down, a slight sway) and blinks at random;
 * - her head follows what the visitor points at or focuses (a display, or
 *   the cursor), and otherwise looks now at the visitor, now at the hall;
 * - she presents the display being looked at with her arm, waves when
 *   she arrives or is greeted, and smiles with her eyes;
 * - her mouth moves while she "talks" (the welcome; later, her voice).
 * Under reduced motion none of this moves: she stands still, and only her
 * expression and the direction she looks change.
 */

/** What the page asks of NOVA. Times are performance.now() milliseconds. */
export type NovaCue = {
  /** A point on screen to look at, or null. */
  look: { x: number; y: number } | null;
  /** The look comes from a display (she presents it) rather than the cursor. */
  presenting: boolean;
  /** When the look was last set (a cursor look fades after a while). */
  lookAt: number;
  /** Where NOVA is on screen, to aim her look. */
  rect: DOMRect | null;
  /** -1: the hall is to her left on screen (she stands at the right), +1: the opposite. */
  inward: number;
  appear: number;
  wave: [number, number];
  talk: [number, number];
  happy: [number, number];
  hop: number;
  /** She turns fully toward the visitor and looks them in the eye (the welcome). */
  face: [number, number];
};

const APPEAR_MS = 1100;

const PEARL = "#f3efe8";
/** Her joints: DESIGN1 bronze, the light on the pieces. */
const GOLD = "#c99a5b";
const CYAN = "#7fe6ff";

const smooth = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0 → 1 → 0 over a window, with soft edges (fade in/out over `edge` ms). */
function windowWeight(now: number, [from, to]: [number, number], edge: number) {
  if (now < from || now > to) return 0;
  return smooth(clamp01((now - from) / edge)) * smooth(clamp01((to - now) / edge));
}

function useMaterials() {
  return useMemo(() => {
    const glow = new THREE.Color(CYAN).multiplyScalar(1.5);
    return {
      pearl: new THREE.MeshPhysicalMaterial({
        color: PEARL,
        metalness: 0.25,
        roughness: 0.26,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        iridescence: 0.35,
        iridescenceIOR: 1.3,
        envMapIntensity: 0.55,
      }),
      gold: new THREE.MeshStandardMaterial({ color: GOLD, metalness: 1, roughness: 0.3, envMapIntensity: 0.55 }),
      face: new THREE.MeshPhysicalMaterial({
        color: "#03060c",
        metalness: 0.3,
        roughness: 0.06,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        envMapIntensity: 0.55,
      }),
      light: new THREE.MeshBasicMaterial({ color: glow, toneMapped: false }),
      white: new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false }),
      halo: new THREE.MeshBasicMaterial({
        color: "#46c8ff",
        transparent: true,
        opacity: 0.3,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
      shadow: new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.35, depthWrite: false }),
    };
  }, []);
}

/** Head ellipsoid: a sphere of HEAD_R scaled by HEAD_S. */
const HEAD_R = 0.42;
/** The head's half width, and its top (from its centre). */
const HEAD_W = HEAD_R * 1.22;
const HEAD_TOP = HEAD_R * 0.95;
const HEAD_S = [1.22, 0.95, 1] as const;
/** A point on the front of the head at (x, y), just proud of the surface, and its turn. */
function onFace(x: number, y: number, lift = 0.004) {
  const [a, b, c] = HEAD_S.map((s) => s * HEAD_R);
  const z = c * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2));
  const turn = Math.atan2(x / (a * a), z / (c * c));
  return { position: [x, y, z + lift] as [number, number, number], turn };
}

function useGeometries() {
  return useMemo(() => {
    const body = new THREE.LatheGeometry(
      new THREE.SplineCurve(
        [
          [0.001, -0.82],
          [0.17, -0.79],
          [0.31, -0.66],
          [0.41, -0.45],
          [0.44, -0.25],
          [0.41, -0.06],
          [0.32, 0.07],
          [0.17, 0.13],
          [0.001, 0.15],
        ].map(([x, y]) => new THREE.Vector2(x, y)),
      ).getPoints(48),
      64,
    );
    const star = new THREE.Shape();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + Math.PI / 2;
      const r = i % 2 === 0 ? 0.068 : 0.02;
      if (i === 0) star.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else star.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    return {
      body,
      head: new THREE.SphereGeometry(HEAD_R, 64, 48),
      // The face: the front of the head, a hair larger.
      face: new THREE.SphereGeometry(HEAD_R + 0.004, 64, 32, Math.PI / 2 - 1.0, 2.0, Math.PI / 2 - 0.62, 1.26),
      eye: new THREE.CircleGeometry(0.064, 40),
      eyeHalo: new THREE.CircleGeometry(0.1, 40),
      sparkle: new THREE.CircleGeometry(0.018, 16),
      happyEye: new THREE.TorusGeometry(0.058, 0.017, 10, 28, Math.PI),
      smile: new THREE.TorusGeometry(0.04, 0.01, 8, 24, Math.PI),
      mouth: new THREE.CircleGeometry(0.034, 28),
      ear: new THREE.CylinderGeometry(0.1, 0.1, 0.06, 40),
      earLight: new THREE.CircleGeometry(0.055, 32),
      stalk: new THREE.CylinderGeometry(0.012, 0.014, 0.14, 12),
      tip: new THREE.SphereGeometry(0.035, 20, 16),
      tipHalo: new THREE.SphereGeometry(0.07, 20, 16),
      ring: (radius: number, tube: number) => new THREE.TorusGeometry(radius, tube, 12, 64),
      joint: (r: number) => new THREE.SphereGeometry(r, 24, 18),
      limb: (r: number, length: number) => new THREE.CapsuleGeometry(r, length, 6, 16),
      star: new THREE.ShapeGeometry(star),
      disc: (r: number) => new THREE.CircleGeometry(r, 40),
    };
  }, []);
}

/** Lights the pearl and gold with a soft studio reflection (no file to load). */
function Studio() {
  const gl = useThree((s) => s.gl);
  const env = useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
    return texture;
  }, [gl]);
  useEffect(() => () => env.dispose(), [env]);
  return (
    <>
      <primitive object={env} attach="environment" />
      <ambientLight intensity={0.25} color="#ffe9cc" />
      {/* The hall's warm light from above, a cool rim from behind, a gold bounce from the floor. */}
      <directionalLight position={[-3, 4, 4]} intensity={2.2} color="#ffe2b8" />
      <directionalLight position={[3, 1.5, -3]} intensity={3} color="#5fd3ff" />
      <pointLight position={[0, -1.1, 1.4]} intensity={0.6} color="#c99a5b" />
    </>
  );
}

type Arm = {
  shoulder: THREE.Group | null;
  elbow: THREE.Group | null;
  hand: THREE.Group | null;
};

/** An arm; its three pivots are named (found by name when animating). */
function ArmParts({ side }: { side: -1 | 1 }) {
  const m = useMaterials();
  const g = useGeometries();
  return (
    <group position={[side * 0.42, -0.12, 0]} name={`shoulder${side}`}>
      <mesh geometry={g.joint(0.075)} material={m.gold} />
      <mesh geometry={g.limb(0.052, 0.16)} material={m.pearl} position={[0, -0.14, 0]} />
      <group position={[0, -0.28, 0]} name={`elbow${side}`}>
        <mesh geometry={g.joint(0.05)} material={m.gold} />
        <mesh geometry={g.limb(0.048, 0.14)} material={m.pearl} position={[0, -0.12, 0]} />
        <mesh geometry={g.ring(0.05, 0.012)} material={m.gold} position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <group position={[0, -0.27, 0]} name={`hand${side}`}>
          <mesh geometry={g.joint(0.07)} material={m.pearl} position={[0, -0.03, 0]} scale={[0.9, 1.05, 0.75]} />
          <mesh geometry={g.limb(0.022, 0.05)} material={m.pearl} position={[-side * 0.06, -0.0, 0.02]} rotation={[0, 0, -side * 0.6]} />
        </group>
      </group>
    </group>
  );
}

export function NovaModel({
  cue,
  reduced,
  register,
  studio = true,
}: {
  cue: RefObject<NovaCue>;
  reduced: boolean;
  /** Receives a way to draw one more frame (reduced motion draws on demand). */
  register: (draw: (() => void) | undefined) => void;
  /** Her own lights and reflections; false when she stands in a scene that has its own (a hall's corridor). */
  studio?: boolean;
}) {
  const m = useMaterials();
  const g = useGeometries();
  const { invalidate } = useThree();

  const root = useRef<THREE.Group>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const head = useRef<THREE.Group>(null);
  const eyes = useRef<THREE.Group>(null);
  const openEyes = useRef<THREE.Group[]>([]);
  const happyEyes = useRef<THREE.Group>(null);
  const smile = useRef<THREE.Mesh>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const tip = useRef<THREE.Mesh>(null);
  const thruster = useRef<THREE.Mesh>(null);
  const arms = useRef<Record<number, Arm> | null>(null);

  // Her own little life: blinks, and glances between the visitor and the hall.
  const life = useRef({ blinkAt: 1800, blinks: 1, glanceAt: 4000, glance: 0, presentW: 0 });

  useEffect(() => {
    register(() => invalidate());
    return () => register(undefined);
  }, [register, invalidate]);

  useFrame((state, delta) => {
    const c = cue.current;
    const now = performance.now();
    const t = reduced ? 0 : state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);
    const L = life.current;
    const inward = c.inward;

    // Arrival: she rises into view from below the frame.
    const appear = reduced ? 1 : smooth(clamp01((now - c.appear) / APPEAR_MS));
    const hop = reduced ? 0 : Math.sin(Math.PI * clamp01((now - c.hop) / 600)) * 0.12;
    const float = Math.sin(t * 1.7) * 0.045;
    if (root.current) {
      root.current.position.y = (1 - appear) * -2.8 + float + hop;
      root.current.rotation.z = Math.sin(t * 0.9) * 0.025;
    }
    if (shadow.current) {
      const s = 1 - (float + hop) * 1.6;
      shadow.current.scale.set(s, s, s);
      (shadow.current.material as THREE.MeshBasicMaterial).opacity = 0.35 * appear * s;
    }

    // Where to look: a display or the cursor, else a glance at the visitor or the hall.
    if (now > L.glanceAt) {
      L.glance = L.glance === 0 ? 1 : 0;
      L.glanceAt = now + 3500 + Math.random() * 3500;
    }
    let yaw = L.glance === 1 ? inward * 0.35 : 0;
    let pitch = L.glance === 1 ? -0.12 : 0;
    const cursorFresh = c.presenting || now - c.lookAt < 2500;
    if (c.look && c.rect && cursorFresh) {
      const cx = c.rect.left + c.rect.width / 2;
      const cy = c.rect.top + c.rect.height * 0.3;
      yaw = THREE.MathUtils.clamp(((c.look.x - cx) / window.innerWidth) * 1.4, -0.35, 0.35);
      pitch = THREE.MathUtils.clamp(((c.look.y - cy) / window.innerHeight) * 1.1, -0.28, 0.25);
    }
    // The welcome: she turns to the visitor and looks them in the eye.
    const faceW = reduced ? (now >= c.face[0] && now <= c.face[1] ? 1 : 0) : windowWeight(now, c.face, 450);
    yaw *= 1 - faceW;
    pitch *= 1 - faceW;
    const presenting = c.presenting && c.look ? 1 : 0;
    L.presentW = reduced ? presenting : THREE.MathUtils.damp(L.presentW, presenting, 6, dt);

    const k = reduced ? 1 : 1 - Math.exp(-6 * dt);
    if (head.current) {
      head.current.rotation.y += (yaw - head.current.rotation.y) * k;
      head.current.rotation.x += (pitch - head.current.rotation.x) * k;
      const tilt = -head.current.rotation.y * 0.15 + L.presentW * 0.1 * -Math.sign(yaw || inward);
      head.current.rotation.z += (tilt - head.current.rotation.z) * k;
      // The body turns a little toward the hall, and follows the head.
      if (root.current) root.current.rotation.y = head.current.rotation.y * 0.3 + inward * 0.18 * (1 - faceW);
    }
    if (eyes.current && head.current) {
      eyes.current.position.x = head.current.rotation.y * 0.035;
      eyes.current.position.y = -head.current.rotation.x * 0.04;
    }

    // Blinks, now and then a double one.
    let open = 1;
    if (!reduced) {
      const p = (now - L.blinkAt) / 150;
      if (p > 1) {
        if (L.blinks > 1) {
          L.blinks -= 1;
          L.blinkAt = now + 90;
        } else {
          L.blinks = Math.random() < 0.2 ? 2 : 1;
          L.blinkAt = now + 2200 + Math.random() * 3300;
        }
      } else if (p > 0) open = 1 - Math.sin(Math.PI * p) * 0.92;
    }
    const happy = now >= c.happy[0] && now <= c.happy[1];
    for (const e of openEyes.current) {
      e.visible = !happy;
      e.scale.y = open;
    }
    if (happyEyes.current) happyEyes.current.visible = happy;

    // Talking: the mouth opens and closes; otherwise a small smile.
    const talking = now >= c.talk[0] && now <= c.talk[1];
    if (smile.current) smile.current.visible = !talking;
    if (mouth.current) {
      mouth.current.visible = talking;
      const o = reduced ? 0.6 : 0.2 + 0.8 * Math.abs(Math.sin(now * 0.014) * Math.sin(now * 0.0053 + 1));
      mouth.current.scale.set(1.3, o, 1);
    }

    // Arms: at rest (a slight sway), presenting a display, waving.
    const wave = reduced ? 0 : windowWeight(now, c.wave, 260);
    const talkW = reduced ? 0 : windowWeight(now, c.talk, 200);
    if (!arms.current && root.current) {
      const r = root.current;
      const find = (side: number): Arm => ({
        shoulder: r.getObjectByName(`shoulder${side}`) as THREE.Group,
        elbow: r.getObjectByName(`elbow${side}`) as THREE.Group,
        hand: r.getObjectByName(`hand${side}`) as THREE.Group,
      });
      arms.current = { [-1]: find(-1), 1: find(1) };
    }
    for (const side of [-1, 1] as const) {
      const arm = arms.current?.[side];
      if (!arm?.shoulder || !arm.elbow || !arm.hand) continue;
      const lead = side === inward;
      let raise = side * (0.18 + Math.sin(t * 1.3 + side) * 0.04);
      let bendX = -0.35;
      let bendZ = 0;
      if (lead) {
        raise += (side * 1.05 - raise) * L.presentW;
        bendX += (-0.15 - bendX) * L.presentW;
        raise += (side * 2.6 - raise) * wave;
        bendZ += (side * 0.45 * Math.sin(now * 0.011)) * wave;
        bendX += (-0.1 - bendX) * wave;
      } else {
        // The other hand accompanies her words.
        bendX += (-0.75 + Math.sin(now * 0.006) * 0.15 - bendX) * talkW;
        raise += side * 0.15 * talkW;
      }
      arm.shoulder.rotation.set(0, 0, raise);
      arm.elbow.rotation.set(bendX, 0, bendZ);
      arm.hand.rotation.set(0, side * 0.3 * wave, 0);
    }

    if (tip.current) tip.current.scale.setScalar(1 + Math.sin(t * 3) * 0.12);
    if (thruster.current) (thruster.current.material as THREE.MeshBasicMaterial).opacity = 0.35 + Math.sin(t * 4) * 0.1;
  });

  const eyeAt = (x: number) => onFace(x, 0.045, 0.006);
  const mouthAt = onFace(0, -0.12, 0.006);

  return (
    <>
      {studio ? <Studio /> : null}
      {/* A soft shadow on the floor under her. */}
      <mesh ref={shadow} geometry={g.disc(0.34)} material={m.shadow} position={[0, -1.24, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <group ref={root}>
        {/* The ring of light she floats on. */}
        <mesh geometry={g.ring(0.13, 0.02)} material={m.light} position={[0, -0.99, 0]} rotation={[Math.PI / 2, 0, 0]} />
        <mesh ref={thruster} geometry={g.disc(0.24)} position={[0, -1.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <meshBasicMaterial color="#46c8ff" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} side={THREE.DoubleSide} />
        </mesh>

        {/* Body, gold collar and waist band, the emblem. */}
        <group position={[0, -0.15, 0]}>
          <mesh geometry={g.body} material={m.pearl} scale={[1, 1, 0.92]} />
          <mesh geometry={g.ring(0.2, 0.025)} material={m.gold} position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} />
          <mesh geometry={g.ring(0.345, 0.014)} material={m.gold} position={[0, -0.6, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1, 0.92, 1]} />
          <group position={[0, -0.2, 0.41]} rotation={[-0.08, 0, 0]}>
            <mesh geometry={g.disc(0.13)} material={m.halo} position={[0, 0, -0.002]} />
            <mesh geometry={g.ring(0.092, 0.014)} material={m.gold} />
            <mesh geometry={g.star} material={m.light} position={[0, 0, 0.004]} />
          </group>
        </group>

        <ArmParts side={-1} />
        <ArmParts side={1} />

        {/* Neck, then the head on its pivot. */}
        <mesh geometry={g.limb(0.06, 0.04)} material={m.gold} position={[0, 0.03, 0]} />
        <group ref={head} position={[0, 0.06, 0]}>
          <group position={[0, 0.41, 0]}>
            <mesh geometry={g.head} material={m.pearl} scale={HEAD_S} />
            <mesh geometry={g.face} material={m.face} scale={HEAD_S} />
            {[-1, 1].map((s) => (
              <group key={s} position={[s * (HEAD_W - 0.01), 0, 0]}>
                <mesh geometry={g.ear} material={m.gold} rotation={[0, 0, Math.PI / 2]} />
                <mesh geometry={g.earLight} material={m.light} position={[s * 0.032, 0, 0]} rotation={[0, (s * Math.PI) / 2, 0]} />
              </group>
            ))}
            <mesh geometry={g.stalk} material={m.gold} position={[0, HEAD_TOP + 0.05, 0]} />
            <mesh ref={tip} geometry={g.tip} material={m.light} position={[0, HEAD_TOP + 0.13, 0]} />
            <mesh geometry={g.tipHalo} material={m.halo} position={[0, HEAD_TOP + 0.13, 0]} />

            <group ref={eyes}>
              {[-0.17, 0.17].map((x, i) => {
                const at = eyeAt(x);
                return (
                  <group
                    key={x}
                    position={at.position}
                    rotation={[0, at.turn, 0]}
                    ref={(o) => {
                      if (o) openEyes.current[i] = o;
                    }}
                  >
                    <mesh geometry={g.eyeHalo} material={m.halo} position={[0, 0, -0.002]} scale={[1, 1.25, 1]} />
                    <mesh geometry={g.eye} material={m.light} scale={[1, 1.35, 1]} />
                    <mesh geometry={g.sparkle} material={m.white} position={[0.02, 0.044, 0.001]} />
                  </group>
                );
              })}
              <group ref={happyEyes} visible={false}>
                {[-0.17, 0.17].map((x) => {
                  const at = eyeAt(x);
                  return <mesh key={x} geometry={g.happyEye} material={m.light} position={[at.position[0], at.position[1] - 0.015, at.position[2]]} rotation={[0, at.turn, 0]} />;
                })}
              </group>
            </group>

            <mesh ref={smile} geometry={g.smile} material={m.light} position={mouthAt.position} rotation={[0, 0, Math.PI]} />
            <mesh ref={mouth} geometry={g.mouth} material={m.light} position={mouthAt.position} visible={false} />
          </group>
        </group>
      </group>
    </>
  );
}
