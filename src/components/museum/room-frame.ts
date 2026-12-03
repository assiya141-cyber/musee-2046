import { circleIn, type ScreenCircle } from "@/components/globe/globe-motion";
import { hallIds, type HallId } from "@/i18n/types";

/**
 * The 2046 hall's plan and its camera, in plain maths (no three.js), shared
 * by the 3D scene and the page: the page pins the hall signs (real links) and
 * the title onto the 3D architecture with it, and places the journey's
 * landing point.
 *
 * World: metres, y up, the centre of the round hall at the origin. The far
 * half of the hall's wall carries the five exhibition displays, centred on
 * -z; the visitor stands on +z, facing them (ph.png).
 */

/* ── Plan ─────────────────────────────────────────────────────────────── */

/** Radius of the wall's face. */
export const WALL_R = 16;
/** Height of the wall (the first balcony sits on it). */
export const WALL_TOP = 7.5;
/** Angle between two displays along the wall (degrees). */
export const STEP = 23;
/** Floor of the display openings (a low sill) and of the rooms behind. */
export const SILL = 0.3;
/** Band of the thick frame around each opening and its sign. */
export const FRAME = 0.42;
/** How far a frame stands out from the wall, towards the hall. */
export const FRAME_DEPTH = 0.45;
/** The sign above each opening: height and gap to the opening. */
export const SIGN_H = 0.95;
export const SIGN_GAP = 0.2;
/** Depth of the exhibition room behind each opening. */
export const ROOM_DEPTH = 6.5;
/** The fascia of the first balcony, above the wall, where the title is inscribed. */
export const FASCIA = { r: 15.55, bottom: 7.55, top: 8.6 } as const;

export type Bay = {
  id: HallId;
  /** 0–4 in the halls' order. */
  index: number;
  /** Angle from the hall's axis (degrees, + towards +x). */
  angle: number;
  /** Opening size (the middle one a little larger). */
  width: number;
  height: number;
};

/**
 * The five displays. Halls run 1 → 5 in reading order: left to right in
 * French and English, right to left in Arabic.
 */
export function bays(rtl: boolean): Bay[] {
  return hallIds.map((id, index) => {
    const middle = index === 2;
    return {
      id,
      index,
      angle: (rtl ? -1 : 1) * (index - 2) * STEP,
      width: middle ? 5.4 : 4.2,
      height: middle ? 5.1 : 4.3,
    };
  });
}

/** Outer size of a display's frame, from the floor (local units: u across, v up). */
export function frameOf(bay: Bay) {
  const signBottom = SILL + bay.height + SIGN_GAP;
  const signTop = signBottom + SIGN_H;
  return {
    halfWidth: bay.width / 2 + FRAME,
    top: signTop + FRAME * 0.8,
    signBottom,
    signTop,
  };
}

export type Vec3 = [number, number, number];

/**
 * A point of a display in world space: `u` across the display (to the right
 * when facing it), `v` up from the floor, `w` out of the wall towards the
 * hall's centre. The display's face is a plane tangent to the wall.
 */
export function onBay(bay: Bay, u: number, v: number, w: number): Vec3 {
  const a = (bay.angle * Math.PI) / 180;
  const sin = Math.sin(a);
  const cos = Math.cos(a);
  const r = WALL_R - w;
  return [r * sin + u * cos, v, -r * cos + u * sin];
}

/* ── Camera ───────────────────────────────────────────────────────────── */

/** The visitor's eye height. */
export const EYE = 1.65;
/** Where the horizon falls on screen (fraction of the height from the top), as in the reference; lower on portrait screens, which have less floor to show. */
const HORIZON = 0.61;
const HORIZON_PORTRAIT = 0.67;
const deg = Math.PI / 180;

export type RoomCamera = {
  /** Position (0, EYE, z), looking towards -z, tilted up by `pitch` (radians). */
  z: number;
  pitch: number;
  /** Vertical field of view (degrees). */
  fov: number;
  aspect: number;
  /** The lean towards a display (room-camera.ts): a turn (radians, + to the left). */
  yaw?: number;
};

/** The outer corners of the outermost displays, the ones the view must hold. */
function outerCorners() {
  return bays(false)
    .filter((b) => Math.abs(b.index - 2) === 2)
    .flatMap((b) => {
      const f = frameOf(b);
      return [onBay(b, -f.halfWidth, 0, FRAME_DEPTH), onBay(b, f.halfWidth, 0, FRAME_DEPTH)];
    });
}

/** Half the horizontal angle the five displays take from a viewpoint at `z` (radians), with a margin. */
function spanFrom(z: number) {
  const margin = 2.5 * deg;
  return Math.max(...outerCorners().map(([x, , cz]) => Math.atan2(Math.abs(x), z - cz))) + margin;
}

/**
 * The visitor's view for a screen of this size (Stage A: fixed).
 *
 * Wide screens: from 7 m in front of the centre, an angle just large
 * enough to hold all five displays (about 83° across at 16:9). Narrower
 * screens step back instead of widening further (no more than 66° high),
 * so nothing stretches. Portrait phones: closer, facing the middle display,
 * with its neighbours at the edges.
 */
export function roomCamera(width: number, height: number): RoomCamera {
  const aspect = width / Math.max(height, 1);
  let z = 7;
  let fov: number;
  if (aspect < 1) {
    z = 0.5;
    fov = 70;
  } else {
    const maxFov = 66;
    const minFov = 46;
    let half = spanFrom(z);
    fov = (2 * Math.atan(Math.tan(half) / aspect)) / deg;
    while (fov > maxFov && z < 12) {
      z += 0.25;
      half = spanFrom(z);
      fov = (2 * Math.atan(Math.tan(half) / aspect)) / deg;
    }
    fov = Math.min(Math.max(fov, minFov), maxFov);
  }
  const tanHalf = Math.tan((fov / 2) * deg);
  const pitch = Math.atan(2 * tanHalf * ((aspect < 1 ? HORIZON_PORTRAIT : HORIZON) - 0.5));
  return { z, pitch, fov, aspect };
}

/** A world point on screen (client px), or null behind the visitor. */
export function project(cam: RoomCamera, width: number, height: number, [px, py, pz]: Vec3) {
  // The turn first (three.js order YXZ), then the tilt.
  const yaw = cam.yaw ?? 0;
  const dx0 = px;
  const dz0 = pz - cam.z;
  const dx = dx0 * Math.cos(yaw) - dz0 * Math.sin(yaw);
  const dz = dx0 * Math.sin(yaw) + dz0 * Math.cos(yaw);
  const dy = py - EYE;
  const cos = Math.cos(cam.pitch);
  const sin = Math.sin(cam.pitch);
  const y = cos * dy + sin * dz;
  const z = -sin * dy + cos * dz;
  if (z > -0.05) return null;
  const tanHalf = Math.tan((cam.fov / 2) * deg);
  return {
    x: width / 2 + (dx / -z / (tanHalf * cam.aspect)) * (width / 2),
    y: height / 2 - (y / -z / tanHalf) * (height / 2),
  };
}

/* ── Things pinned onto the architecture ──────────────────────────────── */

type Point = { x: number; y: number };

/**
 * CSS `matrix3d` that lays an element of `w` × `h` px (transform-origin
 * 0 0) onto the screen quad p0 (top-left), p1 (top-right), p2 (bottom-right),
 * p3 (bottom-left): the projective map of the unit square, scaled.
 */
export function quadMatrix(w: number, h: number, [p0, p1, p2, p3]: [Point, Point, Point, Point]) {
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  const den = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / den;
  const k = (dx1 * dy3 - dx3 * dy1) / den;
  const a = p1.x - p0.x + g * p1.x;
  const b = p3.x - p0.x + k * p3.x;
  const d = p1.y - p0.y + g * p1.y;
  const e = p3.y - p0.y + k * p3.y;
  const m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, p0.x, p0.y, 0, 1];
  return `matrix3d(${m.map((n) => +n.toFixed(7)).join(",")})`;
}

export type Pinned = {
  /** Element size (px), about its size on screen so text stays crisp. */
  width: number;
  height: number;
  transform: string;
};

/** Pins an element onto a world rectangle given by its corners (top-left, top-right, bottom-right, bottom-left). */
export function pin(cam: RoomCamera, w: number, h: number, corners: [Vec3, Vec3, Vec3, Vec3], aspect: number): Pinned | null {
  const pts = corners.map((c) => project(cam, w, h, c));
  if (pts.some((p) => !p)) return null;
  const [p0, p1, p2, p3] = pts as [Point, Point, Point, Point];
  const width = Math.max(40, Math.hypot(p1.x - p0.x, p1.y - p0.y), Math.hypot(p2.x - p3.x, p2.y - p3.y));
  const height = width / aspect;
  return { width, height, transform: quadMatrix(width, height, [p0, p1, p2, p3]) };
}

/**
 * Each display's link covers its whole frame (sign and opening): a world
 * rectangle on the frame's face, plus where the sign sits in it (fractions).
 */
export function bayLinkArea(bay: Bay) {
  const f = frameOf(bay);
  const w = FRAME_DEPTH + 0.01;
  const corners: [Vec3, Vec3, Vec3, Vec3] = [
    onBay(bay, -f.halfWidth, f.top, w),
    onBay(bay, f.halfWidth, f.top, w),
    onBay(bay, f.halfWidth, 0, w),
    onBay(bay, -f.halfWidth, 0, w),
  ];
  const fullW = f.halfWidth * 2;
  return {
    corners,
    aspect: fullW / f.top,
    sign: {
      left: (f.halfWidth - bay.width / 2) / fullW,
      width: bay.width / fullW,
      top: (f.top - f.signTop) / f.top,
      height: SIGN_H / f.top,
    },
  };
}

/** The title's band on the balcony fascia above the middle display. */
export function titleArea() {
  const half = 6;
  const { r, bottom, top } = FASCIA;
  const z = -(r - 0.02);
  const corners: [Vec3, Vec3, Vec3, Vec3] = [
    [-half, top, z],
    [half, top, z],
    [half, bottom, z],
    [-half, bottom, z],
  ];
  return { corners, aspect: (half * 2) / (top - bottom) };
}

/* ── The journey's landing point ──────────────────────────────────────── */

/**
 * Where the travelling Earth ends: a point of light in the night sky above
 * the middle display, seen through the dome (fractions of the screen). A
 * star of the scene sits exactly there (skyStarDirection).
 */
function skyAt(aspect: number) {
  // Clear of the header: lower on phones, where the menu takes a second row.
  return { x: 0.5, y: aspect < 1 ? 0.2 : 0.13 };
}

export function landingCircle(width: number, height: number): Omit<ScreenCircle, "at"> {
  const at = skyAt(width / Math.max(height, 1));
  return { x: width * at.x, y: height * at.y, r: Math.max(2.5, height * 0.0035) };
}

/** The direction (unit vector, world) from the visitor's eye towards the landing point. */
export function skyStarDirection(cam: RoomCamera): Vec3 {
  const tanHalf = Math.tan((cam.fov / 2) * deg);
  const at = skyAt(cam.aspect);
  const xc = (at.x * 2 - 1) * tanHalf * cam.aspect;
  const yc = (1 - at.y * 2) * tanHalf;
  const zc = -1;
  const cos = Math.cos(cam.pitch);
  const sin = Math.sin(cam.pitch);
  const v: Vec3 = [xc, cos * yc - sin * zc, sin * yc + cos * zc];
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
}

/**
 * The journey lands its Earth on `[data-globe-slot="dome"]`, reading the
 * box as it reads a globe canvas (circleIn): this is the box whose circle is
 * the landing point.
 */
export function slotBoxFor(circle: Omit<ScreenCircle, "at">) {
  const unit = circleIn({ left: 0, top: 0, width: 1, height: 1 });
  const size = circle.r / unit.r;
  return { left: circle.x - unit.x * size, top: circle.y - unit.y * size, width: size, height: size };
}
