"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

import { FASCIA, FRAME_DEPTH, frameOf, PIER, SILL, WALL_R, WALL_TOP, type Bay } from "../room-frame";
import { bayTransform, DEG, materials } from "./common";

/**
 * The hall's architecture (ph.png): the curved wall with the six framed
 * display openings, the central pier and the pillars between them, the cornice, the first
 * balcony (whose fascia carries the title), the upper galleries that pass
 * over the visitor's sides, and the glass dome on its steel ribs.
 *
 * All static, merged into a handful of meshes.
 */

/** Dome: springs from the balconies' outer edge. */
export const DOME_R = 22;
const DOME_BASE = 11;
const DOME_RISE = 0.7;
/** The upper galleries: only on the visitor's sides and behind (|angle| ≥ this). */
const UPPER_FROM = 68;
const UPPER = { r: 11.6, bottom: 11, top: 11.9 };

/* ── Shapes ───────────────────────────────────────────────────────────── */

/** A rectangle with rounded top corners, as a path (local u, v). */
function archPath(path: THREE.Path, x0: number, x1: number, y0: number, y1: number, r: number) {
  path.moveTo(x0, y0);
  path.lineTo(x1, y0);
  path.lineTo(x1, y1 - r);
  path.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2, false);
  path.lineTo(x0 + r, y1);
  path.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, false);
  path.lineTo(x0, y0);
  return path;
}

function rectPath(path: THREE.Path, x0: number, x1: number, y0: number, y1: number) {
  path.moveTo(x0, y0);
  path.lineTo(x1, y0);
  path.lineTo(x1, y1);
  path.lineTo(x0, y1);
  path.lineTo(x0, y0);
  return path;
}

/** The thick frame of a display: its outline, with the opening and the sign cut out. */
function frameGeometry(bay: Bay) {
  const f = frameOf(bay);
  const outer = archPath(new THREE.Shape(), -f.halfWidth, f.halfWidth, 0, f.top, 0.9) as THREE.Shape;
  outer.holes.push(archPath(new THREE.Path(), -bay.width / 2, bay.width / 2, SILL, SILL + bay.height, 0.7));
  outer.holes.push(rectPath(new THREE.Path(), -bay.width / 2, bay.width / 2, f.signBottom, f.signTop));
  const bevel = 0.035;
  const g = new THREE.ExtrudeGeometry(outer, {
    depth: FRAME_DEPTH - bevel * 2,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 10,
  });
  g.translate(0, 0, bevel);
  return g;
}

/** A thin lit outline just inside an opening (a flat ring on the frame's face). */
function outlineGeometry(x0: number, x1: number, y0: number, y1: number, r: number, width: number) {
  const s = archPath(new THREE.Shape(), x0 - width, x1 + width, y0, y1 + width, r + width) as THREE.Shape;
  s.holes.push(archPath(new THREE.Path(), x0, x1, y0, y1, r));
  return new THREE.ShapeGeometry(s, 10);
}

/* ── Displays ─────────────────────────────────────────────────────────── */

/** One display: frame, lit outlines, the sign's dark glass and the sill. */
function Display({ bay }: { bay: Bay }) {
  const m = materials();
  const { frame, lines, sign } = useMemo(() => {
    const f = frameOf(bay);
    const front = FRAME_DEPTH + 0.004;
    const opening = outlineGeometry(-bay.width / 2, bay.width / 2, SILL, SILL + bay.height, 0.7, 0.035);
    opening.translate(0, 0, front);
    const signLine = outlineGeometry(-bay.width / 2, bay.width / 2, f.signBottom, f.signTop, 0, 0.02);
    signLine.translate(0, 0, front);
    // A lit step along the sill.
    const sill = new THREE.BoxGeometry(bay.width, 0.025, 0.05);
    sill.translate(0, SILL + 0.012, FRAME_DEPTH - 0.02);
    const signPlane = new THREE.PlaneGeometry(bay.width, f.signTop - f.signBottom);
    signPlane.translate(0, (f.signTop + f.signBottom) / 2, FRAME_DEPTH * 0.55);
    return { frame: frameGeometry(bay), lines: mergeGeometries([opening, signLine, sill]), sign: signPlane };
  }, [bay]);
  const { position, rotation } = bayTransform(bay);
  return (
    <group position={position} rotation={rotation}>
      <mesh geometry={frame} material={m.champagne} />
      <mesh geometry={lines} material={m.warmLight} />
      <mesh geometry={sign} material={m.signGlass} />
    </group>
  );
}

/* ── Wall, pillars, cornice ───────────────────────────────────────────── */

/** Angle (degrees) each display's frame covers on each side of its centre. */
function halfSpan(bay: Bay) {
  return Math.asin(frameOf(bay).halfWidth / WALL_R) / DEG;
}

/** A piece of the round wall between two angles (degrees), from y0 to y1. */
function wallPiece(a1: number, a2: number, y0: number, y1: number, r = WALL_R) {
  // three's cylinder: x = r·sin θ, z = r·cos θ; ours: x = r·sin a, z = −r·cos a, so θ = 180° − a.
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, Math.max(2, Math.ceil((a2 - a1) / 2)), 1, true, (180 - a2) * DEG, (a2 - a1) * DEG);
  g.translate(0, (y0 + y1) / 2, 0);
  return g;
}

/** A box placed on the wall at angle `a` (degrees): `u` across, `w` out of the wall, `y` its centre height. */
function onWall(box: THREE.BufferGeometry, a: number, u: number, y: number, w: number) {
  const r = a * DEG;
  const m = new THREE.Matrix4().makeRotationY(-r);
  m.setPosition(WALL_R * Math.sin(r) - w * Math.sin(r) + u * Math.cos(r), y, -WALL_R * Math.cos(r) + w * Math.cos(r) + u * Math.sin(r));
  return box.applyMatrix4(m);
}

function pillarAngles(list: Bay[]) {
  const sorted = [...list].sort((a, b) => a.angle - b.angle);
  const between = sorted.slice(1).map((b, i) => (b.angle + sorted[i].angle) / 2);
  const outer = sorted[sorted.length - 1].angle + halfSpan(sorted[sorted.length - 1]) + 2.4;
  const around: number[] = [];
  for (let a = outer; a <= 180; a += 11.5) around.push(a, -a);
  return { between, around };
}

function Wall({ list }: { list: Bay[] }) {
  const m = materials();
  const { panels, pillars, strips, cornice, corniceLight } = useMemo(() => {
    // The wall: everywhere except behind the display frames; above each frame, up to the cornice.
    const ranges = list.map((b) => [b.angle - halfSpan(b), b.angle + halfSpan(b), frameOf(b).top] as const).sort((a, b) => a[0] - b[0]);
    const pieces: THREE.BufferGeometry[] = [];
    let from = -180;
    for (const [a1, a2, top] of ranges) {
      pieces.push(wallPiece(from, a1, 0, WALL_TOP));
      pieces.push(wallPiece(a1, a2, top, WALL_TOP));
      from = a2;
    }
    pieces.push(wallPiece(from, 180, 0, WALL_TOP));
    // A darker plinth along the foot of the wall.
    pieces.push(wallPiece(-180, 180, 0, 0.32, WALL_R - 0.06));

    // Pillars: between the displays, then around the rest of the hall.
    const { between, around } = pillarAngles(list);
    const body: THREE.BufferGeometry[] = [];
    const lit: THREE.BufferGeometry[] = [];
    const h = WALL_TOP - 0.62;
    for (const a of [...between, ...around]) {
      // The central pier, under the title, is the widest.
      const wide = Math.abs(a) < 0.5 ? PIER - 0.3 : between.includes(a) ? 1.05 : 0.8;
      body.push(onWall(new THREE.BoxGeometry(wide, h, 0.6), a, 0, 0.3 + h / 2, 0.3));
      body.push(onWall(new THREE.BoxGeometry(wide + 0.22, 0.34, 0.72), a, 0, 0.17, 0.36));
      body.push(onWall(new THREE.BoxGeometry(wide + 0.16, 0.24, 0.68), a, 0, WALL_TOP - 0.5, 0.34));
      // Two fluted light lines down each pillar, as in the reference.
      for (const u of [-wide * 0.28, wide * 0.28]) lit.push(onWall(new THREE.BoxGeometry(0.035, h - 1.1, 0.02), a, u, 0.3 + h / 2, 0.61));
    }

    // Cornice: a band standing out along the top of the wall, lit from below.
    const band = wallPiece(-180, 180, WALL_TOP - 0.34, WALL_TOP, WALL_R - 0.5);
    const under = new THREE.RingGeometry(WALL_R - 0.5, WALL_R, 180, 1);
    under.rotateX(Math.PI / 2);
    under.translate(0, WALL_TOP - 0.34, 0);
    const line = new THREE.TorusGeometry(WALL_R - 0.52, 0.022, 4, 240);
    line.rotateX(Math.PI / 2);
    line.translate(0, WALL_TOP - 0.36, 0);
    return {
      panels: mergeGeometries(pieces.map((p) => p.toNonIndexed())),
      pillars: mergeGeometries(body),
      strips: mergeGeometries(lit),
      cornice: mergeGeometries([band.toNonIndexed(), under.toNonIndexed()]),
      corniceLight: line,
    };
  }, [list]);
  return (
    <group>
      <mesh geometry={panels} material={m.wall} />
      <mesh geometry={pillars} material={m.champagne} />
      <mesh geometry={strips} material={m.warmLight} />
      <mesh geometry={cornice} material={m.champagne} />
      <mesh geometry={corniceLight} material={m.warmLight} />
    </group>
  );
}

/* ── Balconies ────────────────────────────────────────────────────────── */

/** A flat ring at height y, between two radii, over the angles [a1, a2] (degrees). */
function slab(rIn: number, rOut: number, y: number, a1 = -180, a2 = 180) {
  // RingGeometry lies in xy; once turned flat (rotateX −90°), its angle t maps to ours as t = 90° − a.
  const g = new THREE.RingGeometry(rIn, rOut, Math.ceil((a2 - a1) / 1.5), 1, (90 - a2) * DEG, (a2 - a1) * DEG);
  g.rotateX(-Math.PI / 2);
  g.translate(0, y, 0);
  return g;
}

function ringLine(r: number, y: number, tube: number, a1 = -180, a2 = 180) {
  const g = new THREE.TorusGeometry(r, tube, 4, Math.ceil((a2 - a1) * 1.4), (a2 - a1) * DEG);
  // Torus arcs start at +x and run towards +y; flat (rotateX 90°), +y becomes +z. Turn it to start at a1.
  g.rotateX(Math.PI / 2);
  g.rotateY((90 - a1) * DEG);
  g.translate(0, y, 0);
  return g;
}

function Balconies() {
  const m = materials();
  const geo = useMemo(() => {
    const { r, bottom, top } = FASCIA;
    // First balcony, all round, on top of the wall.
    const fascia = wallPiece(-180, 180, bottom, top, r);
    const floor1 = slab(r, DOME_R, top);
    const rail1 = wallPiece(-180, 180, top, top + 1.05, r + 0.12);
    const hand1 = ringLine(r + 0.12, top + 1.07, 0.04);

    // Upper galleries on both sides of the visitor and behind them.
    const a1 = UPPER_FROM;
    const a2 = 360 - UPPER_FROM;
    const fascia2 = wallPiece(a1, a2, UPPER.bottom, UPPER.top, UPPER.r);
    const under2 = slab(UPPER.r, DOME_R, UPPER.bottom, a1, a2);
    const floor2 = slab(UPPER.r, DOME_R, UPPER.top, a1, a2);
    const rail2 = wallPiece(a1, a2, UPPER.top, UPPER.top + 1.05, UPPER.r + 0.12);
    // The galleries' two ends, square to the wall.
    const ends = [a1, a2].map((a) => {
      const len = DOME_R - UPPER.r;
      const b = new THREE.BoxGeometry(0.3, UPPER.top - UPPER.bottom, len);
      const rr = a * DEG;
      const mid = UPPER.r + len / 2;
      b.applyMatrix4(new THREE.Matrix4().makeRotationY(-rr).setPosition(mid * Math.sin(rr), (UPPER.top + UPPER.bottom) / 2, -mid * Math.cos(rr)));
      return b;
    });
    // Slim columns carrying the upper galleries, standing on the hall's floor at the visitor's sides.
    const columns: THREE.BufferGeometry[] = [];
    for (const a of [76, 94, 116, -76, -94, -116]) {
      const c = new THREE.CylinderGeometry(0.28, 0.32, UPPER.bottom, 18);
      const rr = a * DEG;
      c.translate((UPPER.r + 0.3) * Math.sin(rr), UPPER.bottom / 2, -(UPPER.r + 0.3) * Math.cos(rr));
      columns.push(c);
    }
    return {
      fronts: mergeGeometries([fascia, fascia2, ...ends].map((g) => g.toNonIndexed())),
      slabs: mergeGeometries([floor1, floor2, under2].map((g) => g.toNonIndexed())),
      rails: mergeGeometries([rail1, rail2].map((g) => g.toNonIndexed())),
      // A band of dark glass on the fascia above the central pier and the middle pair, for the inscribed title.
      plaque: wallPiece(-23, 23, bottom + 0.14, top - 0.14, r - 0.02),
      metal: mergeGeometries([hand1, ringLine(UPPER.r + 0.12, UPPER.top + 1.07, 0.04, a1, a2), ...columns].map((g) => g.toNonIndexed())),
      lines: mergeGeometries(
        [
          ringLine(FASCIA.r - 0.02, FASCIA.bottom + 0.04, 0.022),
          ringLine(FASCIA.r - 0.02, FASCIA.top - 0.05, 0.016),
          ringLine(UPPER.r - 0.02, UPPER.bottom + 0.04, 0.024, a1, a2),
        ].map((g) => g.toNonIndexed()),
      ),
    };
  }, []);
  return (
    <group>
      <mesh geometry={geo.fronts} material={m.champagne} />
      <mesh geometry={geo.slabs} material={m.slab} />
      <mesh geometry={geo.metal} material={m.champagne} />
      <mesh geometry={geo.lines} material={m.warmLight} />
      <mesh geometry={geo.plaque}>
        <meshStandardMaterial color="#04060c" metalness={0.6} roughness={0.15} side={THREE.BackSide} />
      </mesh>
      <mesh geometry={geo.rails} material={m.glass} renderOrder={2} />
    </group>
  );
}

/* ── Dome ─────────────────────────────────────────────────────────────── */

function Dome() {
  const m = materials();
  const { ribs, glass } = useMemo(() => {
    const parts: THREE.BufferGeometry[] = [];
    const meridians = 32;
    const crown = 82 * DEG;
    for (let i = 0; i < meridians; i++) {
      // Half a bay off the axis: no rib crosses the central pier's title or the point of light above it.
      const a = ((i + 0.5) / meridians) * Math.PI * 2;
      const pts: THREE.Vector3[] = [new THREE.Vector3(Math.sin(a) * DOME_R, FASCIA.top, -Math.cos(a) * DOME_R)];
      for (let k = 0; k <= 20; k++) {
        const phi = (k / 20) * crown;
        const r = Math.cos(phi) * DOME_R;
        pts.push(new THREE.Vector3(Math.sin(a) * r, DOME_BASE + Math.sin(phi) * DOME_R * DOME_RISE, -Math.cos(a) * r));
      }
      parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.1, 5, false));
    }
    for (const [phi, tube] of [
      [0, 0.16],
      [0.42, 0.1],
      [0.82, 0.1],
      [1.14, 0.1],
      [crown, 0.3],
    ] as const) {
      const r = Math.cos(phi) * DOME_R;
      const ring = new THREE.TorusGeometry(r, tube, 5, 200);
      ring.rotateX(Math.PI / 2);
      ring.translate(0, DOME_BASE + Math.sin(phi) * DOME_R * DOME_RISE, 0);
      parts.push(ring);
    }
    const cap = new THREE.SphereGeometry(DOME_R, 64, 20, 0, Math.PI * 2, (90 - 82) * DEG, 82 * DEG);
    cap.scale(1, DOME_RISE, 1);
    cap.translate(0, DOME_BASE, 0);
    const drum = new THREE.CylinderGeometry(DOME_R, DOME_R, DOME_BASE - FASCIA.top, 96, 1, true);
    drum.translate(0, (DOME_BASE + FASCIA.top) / 2, 0);
    return {
      ribs: mergeGeometries(parts.map((g) => g.toNonIndexed())),
      glass: mergeGeometries([cap.toNonIndexed(), drum.toNonIndexed()]),
    };
  }, []);
  return (
    <group>
      <mesh geometry={glass} renderOrder={1}>
        <meshBasicMaterial color="#9fb8ff" transparent opacity={0.035} side={THREE.BackSide} depthWrite={false} />
      </mesh>
      <mesh geometry={ribs} material={m.steel} />
    </group>
  );
}

/* ── Together ─────────────────────────────────────────────────────────── */

export function Architecture({ list }: { list: Bay[] }) {
  return (
    <group>
      <Wall list={list} />
      {list.map((bay) => (
        <Display key={bay.id} bay={bay} />
      ))}
      <Balconies />
      <Dome />
    </group>
  );
}

export { UPPER, UPPER_FROM, pillarAngles };
