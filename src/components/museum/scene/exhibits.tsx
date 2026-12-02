"use client";

import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { hallPhotos } from "@/components/collections/assets";
import type { HallId } from "@/i18n/types";

import { frameOf, ROOM_DEPTH, SILL, type Bay } from "../room-frame";
import { trackTexture } from "../room-progress";
import { bayTransform, light, materials, seeded } from "./common";

/**
 * The five exhibition rooms behind the display openings. Each is a lit
 * room about 6.5 m deep: the hall's picture as a large backlit panel on
 * the back wall, and a few 3D pieces in front of it that give depth as the
 * eye moves across (ph.png):
 *
 * - AI: floating holographic screens over a lit floor grid.
 * - Space & Discoveries: a spacecraft hanging from the ceiling, display cases.
 * - Medicine & Technology: a glowing double helix on a round plinth.
 * - Environment & Energy: a tree in a planted bed, small wind turbines.
 * - Future Inventions: a giant light bulb on a plinth, brass gears.
 *
 * Local units of a display: u across, v up from the hall's floor, w out of
 * the wall (the room is at negative w).
 */

/** Each room's light. */
const TINT: Record<HallId, string> = {
  ai: "#5b93ff",
  space: "#7a86ff",
  medicine: "#55d6ff",
  environment: "#a8e07e",
  "future-inventions": "#ffc477",
};

const room = {
  wall: new THREE.MeshStandardMaterial({ color: "#121a2b", metalness: 0.3, roughness: 0.6 }),
  floor: new THREE.MeshStandardMaterial({ color: "#0b111e", metalness: 0.5, roughness: 0.2 }),
  front: new THREE.MeshBasicMaterial({ color: "#05070c" }),
  glassCase: new THREE.MeshStandardMaterial({ color: "#cfe2ff", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false }),
  white: new THREE.MeshStandardMaterial({ color: "#dfe4ee", metalness: 0.6, roughness: 0.3 }),
};

function usePhoto(id: HallId) {
  const invalidate = useThree((s) => s.invalidate);
  return useMemo(() => {
    const loaded = trackTexture();
    const texture = new THREE.TextureLoader().load(
      hallPhotos[id].src.src,
      () => {
        loaded();
        invalidate();
      },
      undefined,
      loaded,
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }, [id, invalidate]);
}

/* ── The room ─────────────────────────────────────────────────────────── */

function Room({ bay }: { bay: Bay }) {
  const photo = usePhoto(bay.id);
  const tint = TINT[bay.id];
  const width = bay.width + 1.4;
  const height = bay.height + 1.0;
  const y0 = SILL;
  const d = ROOM_DEPTH;

  const shell = useMemo(() => {
    const f = frameOf(bay);
    // The wall face behind the frame, with the opening: closes the room around the frame.
    const s = new THREE.Shape();
    s.moveTo(-f.halfWidth - 0.4, 0);
    s.lineTo(f.halfWidth + 0.4, 0);
    s.lineTo(f.halfWidth + 0.4, f.top + 0.4);
    s.lineTo(-f.halfWidth - 0.4, f.top + 0.4);
    s.lineTo(-f.halfWidth - 0.4, 0);
    const hole = new THREE.Path();
    hole.moveTo(-bay.width / 2, SILL);
    hole.lineTo(bay.width / 2, SILL);
    hole.lineTo(bay.width / 2, SILL + bay.height);
    hole.lineTo(-bay.width / 2, SILL + bay.height);
    hole.lineTo(-bay.width / 2, SILL);
    s.holes.push(hole);
    const front = new THREE.ShapeGeometry(s);
    front.translate(0, 0, -0.002);

    const walls = [
      new THREE.PlaneGeometry(d, height).rotateY(Math.PI / 2).translate(-width / 2, y0 + height / 2, -d / 2),
      new THREE.PlaneGeometry(d, height).rotateY(-Math.PI / 2).translate(width / 2, y0 + height / 2, -d / 2),
      new THREE.PlaneGeometry(width, height).translate(0, y0 + height / 2, -d),
      new THREE.PlaneGeometry(width, d).rotateX(Math.PI / 2).translate(0, y0 + height, -d / 2),
    ];
    const floor = new THREE.PlaneGeometry(width, d).rotateX(-Math.PI / 2).translate(0, y0, -d / 2);
    // Light: a ceiling panel, and slim upright strips in the back corners.
    const lights = [
      new THREE.PlaneGeometry(width - 1.2, d - 1.6).rotateX(Math.PI / 2).translate(0, y0 + height - 0.01, -d / 2),
      new THREE.BoxGeometry(0.06, height - 0.4, 0.06).translate(-width / 2 + 0.1, y0 + height / 2, -d + 0.1),
      new THREE.BoxGeometry(0.06, height - 0.4, 0.06).translate(width / 2 - 0.1, y0 + height / 2, -d + 0.1),
    ];
    // The picture: a large panel on the back wall, in a thin warm frame.
    const pw = bay.width + 0.5;
    const ph = pw / 1.36;
    const py = y0 + height * 0.5;
    const picture = new THREE.PlaneGeometry(pw, ph).translate(0, py, -d + 0.06);
    const rim = new THREE.Shape();
    rim.moveTo(-pw / 2 - 0.05, py - ph / 2 - 0.05);
    rim.lineTo(pw / 2 + 0.05, py - ph / 2 - 0.05);
    rim.lineTo(pw / 2 + 0.05, py + ph / 2 + 0.05);
    rim.lineTo(-pw / 2 - 0.05, py + ph / 2 + 0.05);
    const rimHole = new THREE.Path();
    rimHole.moveTo(-pw / 2, py - ph / 2);
    rimHole.lineTo(pw / 2, py - ph / 2);
    rimHole.lineTo(pw / 2, py + ph / 2);
    rimHole.lineTo(-pw / 2, py + ph / 2);
    rim.holes.push(rimHole);
    const rimGeo = new THREE.ShapeGeometry(rim).translate(0, 0, -d + 0.05);
    return {
      front,
      walls: mergeGeometries(walls),
      floor,
      lights: mergeGeometries(lights.map((g) => g.toNonIndexed())),
      picture,
      rim: rimGeo,
    };
  }, [bay, width, height, y0, d]);

  const lightMat = useMemo(() => new THREE.MeshBasicMaterial({ color: light(tint, 1.35).lerp(light("#ffe2bd", 1.35), 0.45) }), [tint]);
  const { position, rotation } = bayTransform(bay);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={shell.front} material={room.front} />
      <mesh geometry={shell.walls} material={room.wall} />
      <mesh geometry={shell.floor} material={room.floor} />
      <mesh geometry={shell.lights} material={lightMat} />
      <mesh geometry={shell.picture}>
        <meshBasicMaterial map={photo} color={light("#ffffff", 0.92)} />
      </mesh>
      <mesh geometry={shell.rim} material={materials().warmSoft} />
      <Pieces id={bay.id} width={width} tint={tint} />
    </group>
  );
}

/* ── The pieces in each room ──────────────────────────────────────────── */

function Pieces({ id, width, tint }: { id: HallId; width: number; tint: string }) {
  switch (id) {
    case "ai":
      return <AiPieces width={width} tint={tint} />;
    case "space":
      return <SpacePieces tint={tint} />;
    case "medicine":
      return <MedicinePieces />;
    case "environment":
      return <EnvironmentPieces />;
    case "future-inventions":
      return <InventionPieces />;
  }
}

/** A plinth with a glowing top and, optionally, a glass case on it. */
function plinth(u: number, w: number, size: number, height: number) {
  return new THREE.BoxGeometry(size, height, size).translate(u, SILL + height / 2, w);
}

function AiPieces({ width, tint }: { width: number; tint: string }) {
  const geo = useMemo(() => {
    // A lit grid in the floor.
    const pts: number[] = [];
    for (let u = -width / 2 + 0.5; u <= width / 2 - 0.4; u += 0.6) pts.push(u, SILL + 0.005, -0.3, u, SILL + 0.005, -ROOM_DEPTH + 0.2);
    for (let w = -0.4; w >= -ROOM_DEPTH + 0.2; w -= 0.6) pts.push(-width / 2 + 0.3, SILL + 0.005, w, width / 2 - 0.3, SILL + 0.005, w);
    const grid = new THREE.BufferGeometry();
    grid.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    // Floating screens at different depths.
    const screens = mergeGeometries([
      new THREE.BoxGeometry(1.35, 0.8, 0.03).rotateY(0.4).translate(-1.35, SILL + 2.4, -3.0),
      new THREE.BoxGeometry(1.1, 0.68, 0.03).rotateY(-0.35).translate(1.45, SILL + 2.7, -3.6),
      new THREE.BoxGeometry(0.8, 0.5, 0.03).rotateY(0.15).translate(0.5, SILL + 1.55, -2.2),
      new THREE.BoxGeometry(0.7, 0.45, 0.03).rotateY(-0.2).translate(-0.6, SILL + 1.2, -4.4),
    ]);
    return { grid, screens, stand: plinth(1.3, -2.2, 0.7, 0.95) };
  }, [width]);
  return (
    <group>
      <lineSegments geometry={geo.grid}>
        <lineBasicMaterial color={light(tint, 0.9)} transparent opacity={0.55} />
      </lineSegments>
      <mesh geometry={geo.screens}>
        <meshBasicMaterial color={light("#7fc8ff", 1.3)} transparent opacity={0.32} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.stand} material={materials().champagne} />
    </group>
  );
}

function SpacePieces({ tint }: { tint: string }) {
  const geo = useMemo(() => {
    const at = new THREE.Vector3(0.3, SILL + 3.0, -3.3);
    const body = new THREE.CapsuleGeometry(0.3, 1.3, 6, 16).rotateZ(Math.PI / 2);
    const dish = new THREE.ConeGeometry(0.45, 0.35, 24, 1, true).rotateZ(Math.PI / 2).translate(-1.05, 0, 0);
    const craft = mergeGeometries([body.toNonIndexed(), dish.toNonIndexed()]).rotateY(0.5).translate(at.x, at.y, at.z);
    const panels = mergeGeometries([
      new THREE.BoxGeometry(1.5, 0.03, 0.62).translate(0, 0, 0.95),
      new THREE.BoxGeometry(1.5, 0.03, 0.62).translate(0, 0, -0.95),
    ]).rotateY(0.5).translate(at.x, at.y, at.z);
    const cables = mergeGeometries([
      new THREE.CylinderGeometry(0.008, 0.008, 2.2).translate(at.x - 0.4, at.y + 1.1, at.z + 0.2),
      new THREE.CylinderGeometry(0.008, 0.008, 2.2).translate(at.x + 0.5, at.y + 1.1, at.z - 0.3),
    ]);
    const stands = mergeGeometries([plinth(-1.6, -2.3, 0.85, 0.85), plinth(1.7, -2.8, 0.85, 0.85)]);
    const cases = mergeGeometries([
      new THREE.BoxGeometry(0.75, 0.6, 0.75).translate(-1.6, SILL + 1.15, -2.3),
      new THREE.BoxGeometry(0.75, 0.6, 0.75).translate(1.7, SILL + 1.15, -2.8),
    ]);
    const tops = mergeGeometries([
      new THREE.BoxGeometry(0.7, 0.02, 0.7).translate(-1.6, SILL + 0.86, -2.3),
      new THREE.BoxGeometry(0.7, 0.02, 0.7).translate(1.7, SILL + 0.86, -2.8),
    ]);
    return { craft, panels, cables, stands, cases, tops };
  }, []);
  const m = materials();
  return (
    <group>
      <mesh geometry={geo.craft} material={room.white} />
      <mesh geometry={geo.panels}>
        <meshBasicMaterial color={light("#4f6dff", 0.9)} />
      </mesh>
      <mesh geometry={geo.cables} material={m.steel} />
      <mesh geometry={geo.stands} material={m.champagne} />
      <mesh geometry={geo.tops}>
        <meshBasicMaterial color={light(tint, 1.6)} />
      </mesh>
      <mesh geometry={geo.cases} material={room.glassCase} renderOrder={3} />
    </group>
  );
}

function MedicinePieces() {
  const geo = useMemo(() => {
    const base = new THREE.Vector3(0, SILL + 0.4, -3.1);
    const turns = 2.6;
    const height = 2.9;
    const radius = 0.48;
    const strand = (phase: number) => {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 120; k++) {
        const t = k / 120;
        const a = t * turns * Math.PI * 2 + phase;
        pts.push(new THREE.Vector3(base.x + Math.cos(a) * radius, base.y + t * height, base.z + Math.sin(a) * radius));
      }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.035, 6, false);
    };
    const rungs: THREE.BufferGeometry[] = [];
    for (let k = 1; k < 28; k++) {
      const t = k / 28;
      const a = t * turns * Math.PI * 2;
      const p1 = new THREE.Vector3(base.x + Math.cos(a) * radius, base.y + t * height, base.z + Math.sin(a) * radius);
      const p2 = new THREE.Vector3(base.x - Math.cos(a) * radius, base.y + t * height, base.z - Math.sin(a) * radius);
      const len = p1.distanceTo(p2);
      const r = new THREE.CylinderGeometry(0.014, 0.014, len, 5).rotateZ(Math.PI / 2).rotateY(-a);
      r.translate((p1.x + p2.x) / 2, (p1.y + p2.y) / 2, (p1.z + p2.z) / 2);
      rungs.push(r);
    }
    const pedestal = new THREE.CylinderGeometry(0.95, 1.05, 0.36, 48).translate(base.x, SILL + 0.18, base.z);
    const ring = new THREE.TorusGeometry(0.97, 0.02, 4, 96).rotateX(Math.PI / 2).translate(base.x, SILL + 0.37, base.z);
    return {
      strands: mergeGeometries([strand(0), strand(Math.PI)]),
      rungs: mergeGeometries(rungs),
      pedestal,
      ring,
      cases: mergeGeometries([plinth(-1.75, -2.2, 0.6, 1.0), plinth(1.8, -2.5, 0.6, 1.0)]),
    };
  }, []);
  const m = materials();
  return (
    <group>
      <mesh geometry={geo.strands}>
        <meshBasicMaterial color={light("#7fe6ff", 2.2)} />
      </mesh>
      <mesh geometry={geo.rungs}>
        <meshBasicMaterial color={light("#b8f0ff", 1.3)} />
      </mesh>
      <mesh geometry={geo.pedestal} material={m.champagne} />
      <mesh geometry={geo.ring} material={m.warmLight} />
      <mesh geometry={geo.cases} material={room.white} />
    </group>
  );
}

function EnvironmentPieces() {
  const { leaves, wood, turbines } = useMemo(() => {
    const random = seeded(7);
    const at = new THREE.Vector3(-0.7, SILL, -3.3);
    const count = 70;
    const leafGeo = new THREE.IcosahedronGeometry(1, 1);
    const leaves = new THREE.InstancedMesh(leafGeo, new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.8, metalness: 0 }), count);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2;
      const r = Math.sqrt(random()) * 1.25;
      const h = (random() - 0.3) * 0.9;
      const s = 0.22 + random() * 0.2;
      m.compose(new THREE.Vector3(at.x + Math.cos(a) * r, at.y + 2.75 + h, at.z + Math.sin(a) * r * 0.8), q.setFromEuler(new THREE.Euler(random() * 3, random() * 3, 0)), new THREE.Vector3(s, s * 0.75, s));
      leaves.setMatrixAt(i, m);
      leaves.setColorAt(i, new THREE.Color().setHSL(0.27 + random() * 0.06, 0.55, 0.18 + random() * 0.12 + Math.max(0, -h) * 0.1));
    }
    const wood = mergeGeometries([
      new THREE.CylinderGeometry(0.1, 0.2, 2.5, 8).translate(at.x, at.y + 1.25, at.z),
      new THREE.CylinderGeometry(0.06, 0.09, 1.0, 6).rotateZ(0.8).translate(at.x - 0.35, at.y + 2.2, at.z),
      new THREE.CylinderGeometry(0.06, 0.09, 1.0, 6).rotateZ(-0.7).translate(at.x + 0.35, at.y + 2.3, at.z + 0.1),
    ]);
    // Small wind turbines behind, at the right.
    const parts: THREE.BufferGeometry[] = [];
    for (const [u, w, h] of [
      [1.5, -4.6, 2.6],
      [2.2, -3.6, 2.0],
    ] as const) {
      parts.push(new THREE.CylinderGeometry(0.025, 0.045, h, 8).translate(u, SILL + h / 2, w));
      parts.push(new THREE.BoxGeometry(0.12, 0.08, 0.2).translate(u, SILL + h, w + 0.05));
      for (let k = 0; k < 3; k++) {
        const blade = new THREE.BoxGeometry(0.05, 0.75, 0.01).translate(0, 0.38, 0).rotateZ((k * Math.PI * 2) / 3 + 0.3);
        parts.push(blade.translate(u, SILL + h, w + 0.16));
      }
    }
    const bed = new THREE.CylinderGeometry(1.15, 1.2, 0.42, 40).translate(at.x, SILL + 0.21, at.z);
    return { leaves, wood: mergeGeometries([wood, bed.toNonIndexed()].map((g) => g.toNonIndexed())), turbines: mergeGeometries(parts.map((g) => g.toNonIndexed())) };
  }, []);
  return (
    <group>
      <primitive object={leaves} />
      <mesh geometry={wood}>
        <meshStandardMaterial color="#4a3a2a" roughness={0.8} />
      </mesh>
      <mesh geometry={turbines} material={room.white} />
    </group>
  );
}

/** A flat gear outline. */
function gear(radius: number, teeth: number, depth: number) {
  const s = new THREE.Shape();
  const inner = radius * 0.84;
  for (let k = 0; k < teeth; k++) {
    const a0 = (k / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const pts = [
      [inner, a0],
      [radius, a0 + step * 0.18],
      [radius, a0 + step * 0.5],
      [inner, a0 + step * 0.68],
    ];
    pts.forEach(([r, a], i) => (k === 0 && i === 0 ? s.moveTo(Math.cos(a) * r, Math.sin(a) * r) : s.lineTo(Math.cos(a) * r, Math.sin(a) * r)));
  }
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.22, 0, Math.PI * 2, true);
  s.holes.push(hole);
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 16 });
}

function InventionPieces() {
  const geo = useMemo(() => {
    const at = new THREE.Vector3(0, SILL, -3.0);
    const stand = new THREE.BoxGeometry(1.2, 0.75, 1.2).translate(at.x, at.y + 0.375, at.z);
    const screw = new THREE.CylinderGeometry(0.22, 0.18, 0.4, 24).translate(at.x, at.y + 0.95, at.z);
    const gears = mergeGeometries([
      gear(0.95, 16, 0.12).translate(1.65, SILL + 1.9, -4.5),
      gear(0.6, 12, 0.12).translate(0.85, SILL + 1.1, -4.4),
      gear(0.7, 14, 0.12).translate(-1.75, SILL + 1.5, -4.6),
    ]);
    return { stand, screw, gears, at };
  }, []);
  const m = materials();
  return (
    <group>
      <mesh geometry={geo.stand} material={m.champagne} />
      <mesh geometry={geo.screw} material={m.champagne} />
      <mesh geometry={geo.gears}>
        <meshStandardMaterial color="#c9973f" metalness={0.95} roughness={0.32} />
      </mesh>
      {/* The bulb: clear glass with a glowing filament. */}
      <mesh position={[geo.at.x, geo.at.y + 1.75, geo.at.z]} renderOrder={3}>
        <sphereGeometry args={[0.62, 32, 24]} />
        <meshStandardMaterial color="#fff4e0" metalness={0.1} roughness={0.05} transparent opacity={0.2} depthWrite={false} />
      </mesh>
      <mesh position={[geo.at.x, geo.at.y + 1.7, geo.at.z]}>
        <torusKnotGeometry args={[0.18, 0.018, 96, 6, 2, 5]} />
        <meshBasicMaterial color={light("#ffcf80", 3)} />
      </mesh>
    </group>
  );
}

export function Exhibits({ list }: { list: Bay[] }) {
  return (
    <group>
      {list.map((bay) => (
        <Room key={bay.id} bay={bay} />
      ))}
    </group>
  );
}
