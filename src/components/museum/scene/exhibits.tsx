"use client";

import { useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { hallPhotos } from "@/components/collections/assets";
import type { HallId } from "@/i18n/types";

import { registerPieces } from "../room-inside";
import { frameOf, PICTURE_DEPTH, ROOM_DEPTH, roomLean, SILL, type Bay } from "../room-frame";
import { trackTexture } from "../room-progress";
import { bayTransform, light, materials } from "./common";

/**
 * The six exhibition rooms behind the display openings. Each is a lit
 * room about 6.5 m deep: the hall's picture as a large backlit panel that
 * fills the back of the room (every picture cropped the same way, never
 * stretched), and a few 3D pieces in front of it that give depth as the
 * eye moves across, kept clear of the picture's middle (ph.png):
 *
 * - AI: floating holographic screens over a lit floor grid.
 * - Space & Discoveries: a spacecraft hanging from the ceiling, display cases.
 * - Medicine & Technology: a glowing double helix on a round plinth.
 * - Environment & Energy: rows of solar panels, small wind turbines.
 * - Future Inventions: a giant light bulb on a plinth, brass gears.
 * - Humanity & Society: an open book of light on a lectern, a ring of
 *   figures of all ages joined hand in hand around it, and a gilded
 *   heritage arch behind; a warm rose-amber light, the only warm-rose room.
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
  humanity: "#ff9f8a",
};

const room = {
  wall: new THREE.MeshStandardMaterial({ color: "#111111", metalness: 0.3, roughness: 0.6 }),
  floor: new THREE.MeshStandardMaterial({ color: "#0a0a0a", metalness: 0.5, roughness: 0.2 }),
  front: new THREE.MeshBasicMaterial({ color: "#050505" }),
  glassCase: new THREE.MeshStandardMaterial({ color: "#cfe2ff", metalness: 0.2, roughness: 0.05, transparent: true, opacity: 0.16, depthWrite: false }),
  white: new THREE.MeshStandardMaterial({ color: "#dfe4ee", metalness: 0.6, roughness: 0.3 }),
};

/** Shape of every picture panel (width / height): all six are cropped to it. */
const PICTURE_ASPECT = 4 / 3;

/** The hall's picture, cropped to the panel like CSS "cover": centred, never stretched. */
function usePhoto(id: HallId) {
  const invalidate = useThree((s) => s.invalidate);
  const maxAnisotropy = useThree((s) => s.gl.capabilities.getMaxAnisotropy());
  return useMemo(() => {
    const loaded = trackTexture();
    const texture = new THREE.TextureLoader().load(
      hallPhotos[id].src.src,
      (t) => {
        const image = t.image as { width: number; height: number };
        const aspect = image.width / image.height;
        if (aspect > PICTURE_ASPECT) {
          t.repeat.set(PICTURE_ASPECT / aspect, 1);
          t.offset.set((1 - t.repeat.x) / 2, 0);
        } else {
          t.repeat.set(1, aspect / PICTURE_ASPECT);
          t.offset.set(0, (1 - t.repeat.y) / 2);
        }
        t.needsUpdate = true;
        loaded();
        invalidate();
      },
      undefined,
      loaded,
    );
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = Math.min(8, maxAnisotropy);
    return texture;
  }, [id, invalidate, maxAnisotropy]);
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
    // The picture: a large panel across the back of the room, in a fine gold frame.
    const pw = width - 0.3;
    const ph = Math.min(pw / PICTURE_ASPECT, height - 0.5);
    const py = y0 + height * 0.5;
    const pz = -PICTURE_DEPTH;
    const rimW = 0.035;
    const picture = new THREE.PlaneGeometry(pw, ph).translate(0, py, pz);
    const rim = new THREE.Shape();
    rim.moveTo(-pw / 2 - rimW, py - ph / 2 - rimW);
    rim.lineTo(pw / 2 + rimW, py - ph / 2 - rimW);
    rim.lineTo(pw / 2 + rimW, py + ph / 2 + rimW);
    rim.lineTo(-pw / 2 - rimW, py + ph / 2 + rimW);
    const rimHole = new THREE.Path();
    rimHole.moveTo(-pw / 2, py - ph / 2);
    rimHole.lineTo(pw / 2, py - ph / 2);
    rimHole.lineTo(pw / 2, py + ph / 2);
    rimHole.lineTo(-pw / 2, py + ph / 2);
    rim.holes.push(rimHole);
    const rimGeo = new THREE.ShapeGeometry(rim).translate(0, 0, pz - 0.01);
    // The room leans towards the visitor (roomLean): u += k·w, the opening (w = 0) stays put.
    const lean = new THREE.Matrix4().set(1, 0, roomLean(bay), 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1);
    const leaned = <T extends THREE.BufferGeometry>(g: T) => g.applyMatrix4(lean);
    return {
      front,
      walls: leaned(mergeGeometries(walls)),
      floor: leaned(floor),
      lights: leaned(mergeGeometries(lights.map((g) => g.toNonIndexed()))),
      picture: leaned(picture),
      rim: leaned(rimGeo),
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
      {/* The pieces move with the room's lean, at their typical depth (not sheared). */}
      <group position={[roomLean(bay) * -3.2, 0, 0]} ref={(group) => registerPieces(bay.id, group)}>
        <Pieces id={bay.id} width={width} tint={tint} />
      </group>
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
    case "humanity":
      return <HumanityPieces />;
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
    const at = new THREE.Vector3(-1.0, SILL + 3.55, -3.0);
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
  const geo = useMemo(() => {
    // Two short rows of solar panels on slim posts, low at the left, tilted to the sky.
    const panels: THREE.BufferGeometry[] = [];
    const edges: THREE.BufferGeometry[] = [];
    const posts: THREE.BufferGeometry[] = [];
    for (const [u0, w, count] of [
      [-2.1, -2.4, 3],
      [-1.9, -3.5, 3],
    ] as const) {
      for (let k = 0; k < count; k++) {
        const u = u0 + k * 0.62;
        const v = SILL + 0.55;
        panels.push(new THREE.BoxGeometry(0.56, 0.02, 0.4).rotateX(-0.55).translate(u, v, w));
        edges.push(new THREE.BoxGeometry(0.58, 0.012, 0.42).rotateX(-0.55).translate(u, v - 0.012, w));
        posts.push(new THREE.CylinderGeometry(0.018, 0.018, 0.5, 6).translate(u, SILL + 0.25, w));
      }
    }
    // Small wind turbines behind, at the right.
    const parts: THREE.BufferGeometry[] = [];
    for (const [u, w, h] of [
      [1.6, -4.4, 2.6],
      [2.3, -3.5, 2.0],
    ] as const) {
      parts.push(new THREE.CylinderGeometry(0.025, 0.045, h, 8).translate(u, SILL + h / 2, w));
      parts.push(new THREE.BoxGeometry(0.12, 0.08, 0.2).translate(u, SILL + h, w + 0.05));
      for (let k = 0; k < 3; k++) {
        const blade = new THREE.BoxGeometry(0.05, 0.75, 0.01).translate(0, 0.38, 0).rotateZ((k * Math.PI * 2) / 3 + 0.3);
        parts.push(blade.translate(u, SILL + h, w + 0.16));
      }
    }
    const merge = (list: THREE.BufferGeometry[]) => mergeGeometries(list.map((g) => g.toNonIndexed()));
    return { panels: merge(panels), edges: merge(edges), posts: merge(posts), turbines: merge(parts) };
  }, []);
  const m = materials();
  return (
    <group>
      <mesh geometry={geo.panels}>
        <meshStandardMaterial color="#1b3566" metalness={0.7} roughness={0.25} emissive="#0d1e3d" />
      </mesh>
      <mesh geometry={geo.edges} material={m.champagne} />
      <mesh geometry={geo.posts} material={m.steel} />
      <mesh geometry={geo.turbines} material={room.white} />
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

/** A small standing figure (feet at the origin), as one merged silhouette. */
function figureAt(x: number, z: number, height: number, turn: number) {
  const parts = [
    new THREE.SphereGeometry(0.075, 12, 10).translate(0, 0.92, 0),
    new THREE.CapsuleGeometry(0.1, 0.24, 4, 10).scale(1, 1, 0.65).translate(0, 0.64, 0),
    new THREE.CapsuleGeometry(0.045, 0.4, 3, 8).translate(-0.05, 0.24, 0),
    new THREE.CapsuleGeometry(0.045, 0.4, 3, 8).translate(0.05, 0.24, 0),
  ];
  const g = mergeGeometries(parts.map((p) => p.toNonIndexed()));
  g.scale(height, height, height);
  g.rotateY(turn);
  g.translate(x, SILL, z);
  return g;
}

function HumanityPieces() {
  const geo = useMemo(() => {
    const at = new THREE.Vector3(0, SILL, -3.0);
    // The lectern and the open book on it, its two pages tilted up like wings.
    const lectern = mergeGeometries([
      new THREE.CylinderGeometry(0.16, 0.3, 0.95, 24).translate(at.x, SILL + 0.475, at.z),
      new THREE.BoxGeometry(0.9, 0.06, 0.6).rotateX(-0.25).translate(at.x, SILL + 1.0, at.z),
    ].map((g) => g.toNonIndexed()));
    const page = (side: number) => new THREE.BoxGeometry(0.42, 0.012, 0.56).translate((side * 0.42) / 2, 0, 0).rotateZ(side * 0.28).rotateX(-0.25);
    const pages = mergeGeometries([page(-1), page(1)]).translate(at.x, SILL + 1.06, at.z);

    // A ring of figures of all ages around it, hand in hand (an arm line between neighbours).
    const ring: [number, number][] = [
      [200, 1.62], [235, 1.05], [270, 1.74], [305, 1.58], [340, 1.1], [20, 1.68],
    ];
    const radius = 1.35;
    const people: THREE.BufferGeometry[] = [];
    const hands: number[] = [];
    const place = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      return [at.x + Math.cos(a) * radius, at.z + Math.sin(a) * radius * 0.8] as const;
    };
    ring.forEach(([deg, h], i) => {
      const [x, z] = place(deg);
      people.push(figureAt(x, z, h, Math.atan2(at.x - x, at.z - z)));
      if (i > 0) {
        const [px, pz] = place(ring[i - 1][0]);
        const ph = ring[i - 1][1];
        hands.push(px, SILL + ph * 0.58, pz, x, SILL + h * 0.58, z);
      }
    });
    const arms = new THREE.BufferGeometry();
    arms.setAttribute("position", new THREE.Float32BufferAttribute(hands, 3));

    // A heritage arch behind: two columns and a round arch, gilded.
    const archAt = -4.7;
    const span = 1.5;
    const colH = 3.0;
    const arch = mergeGeometries([
      new THREE.CylinderGeometry(0.14, 0.16, colH, 16).translate(-span, SILL + colH / 2, archAt),
      new THREE.CylinderGeometry(0.14, 0.16, colH, 16).translate(span, SILL + colH / 2, archAt),
      new THREE.BoxGeometry(0.46, 0.16, 0.46).translate(-span, SILL + 0.08, archAt),
      new THREE.BoxGeometry(0.46, 0.16, 0.46).translate(span, SILL + 0.08, archAt),
      new THREE.TorusGeometry(span, 0.13, 10, 48, Math.PI).translate(0, SILL + colH, archAt),
    ].map((g) => g.toNonIndexed()));
    // A soft disc of light on the floor under the ring.
    const pool = new THREE.CircleGeometry(1.7, 48).scale(1, 0.8, 1).rotateX(-Math.PI / 2).translate(at.x, SILL + 0.004, at.z);
    return { lectern, pages, people: mergeGeometries(people), arms, arch, pool };
  }, []);
  const m = materials();
  return (
    <group>
      <mesh geometry={geo.pool}>
        <meshBasicMaterial color={light("#ff9f8a", 0.35)} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <mesh geometry={geo.arch} material={m.champagne} />
      <mesh geometry={geo.lectern} material={m.champagne} />
      <mesh geometry={geo.pages}>
        <meshBasicMaterial color={light("#ffe6c4", 2.4)} />
      </mesh>
      <mesh geometry={geo.people} material={m.person} />
      <lineSegments geometry={geo.arms}>
        <lineBasicMaterial color="#1a1418" />
      </lineSegments>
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
