import { circleIn, type ScreenCircle } from "@/components/globe/globe-motion";
import { hallIds, type HallId } from "@/i18n/types";

/**
 * The 2046 hall's plan and its camera, in plain maths (no three.js), shared
 * by the 3D scene and the page: the page pins the hall signs (real links) and
 * the title onto the 3D architecture with it, and places the journey's
 * landing point.
 *
 * World: metres, y up, the centre of the round hall at the origin. The far
 * half of the hall's wall carries the six exhibition displays, in three
 * mirrored pairs around a central pier on -z; the visitor stands on +z,
 * facing the pier (ph.png, widened to six halls).
 */

/* ── Plan ─────────────────────────────────────────────────────────────── */

/** Radius of the wall's face. */
export const WALL_R = 16;
/** Height of the wall (the first balcony sits on it). */
export const WALL_TOP = 7.5;
/** Floor of the display openings (a low sill) and of the rooms behind. */
export const SILL = 0.3;
/** Band of the thick frame around each opening and its sign. */
export const FRAME = 0.42;
/** How far a frame stands out from the wall, towards the hall. */
export const FRAME_DEPTH = 0.45;
/** The sign above each opening: height and gap to the opening. */
export const SIGN_H = 1.2;
export const SIGN_GAP = 0.2;
/** Depth of the exhibition room behind each opening. */
export const ROOM_DEPTH = 6.5;
/** Where each room's picture hangs: this far behind the opening, in front of the back wall. */
export const PICTURE_DEPTH = 5.2;
/** The fascia of the first balcony, above the wall, where the title is inscribed. */
export const FASCIA = { r: 15.55, bottom: 7.55, top: 8.6 } as const;

export type Bay = {
  id: HallId;
  /** 0–5 in the halls' order. */
  index: number;
  /** Angle from the hall's axis (degrees, + towards +x). */
  angle: number;
  /** Opening size. */
  width: number;
  height: number;
};

/**
 * The composition: three pairs of displays, mirrored about a central pier
 * that carries the title, the largest pair in the middle. Openings, from
 * the middle out (m): the frames around them add FRAME on each side.
 */
const PAIRS = [
  { width: 4.6, height: 4.9 },
  { width: 3.9, height: 4.4 },
  { width: 3.3, height: 4.0 },
] as const;
/** The central pier's width, and the gap a pillar takes between two frames, along the wall (m). */
export const PIER = 1.8;
const GAP = 1.2;

/** Angle of each pair from the axis (degrees): laid out along the wall from the pier outwards. */
const PAIR_ANGLES = (() => {
  let along = PIER / 2;
  return PAIRS.map((pair) => {
    const half = pair.width / 2 + FRAME;
    const centre = along + half;
    along = centre + half + GAP;
    return (centre / WALL_R) * (180 / Math.PI);
  });
})();

/**
 * The six displays. Halls run 1 → 6 in reading order: left to right in
 * French and English, right to left in Arabic. Halls 3 and 4 are the
 * middle pair, either side of the pier.
 */
export function bays(rtl: boolean): Bay[] {
  const n = hallIds.length;
  return hallIds.map((id, index) => {
    // Distance from the middle in pairs (0 for halls 3 and 4), and the side.
    const side = index < n / 2 ? -1 : 1;
    const pair = side < 0 ? n / 2 - 1 - index : index - n / 2;
    return {
      id,
      index,
      angle: (rtl ? -side : side) * PAIR_ANGLES[pair],
      ...PAIRS[pair],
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

/**
 * How much a display's room leans towards the visitor: its back slides
 * sideways by this much per metre of depth (local u per −w), so that from
 * where the visitor arrives the room's back wall and picture face them
 * through the opening, as in a vitrine built for one viewpoint. Nothing for
 * the middle pair, most for the outer pair (whose openings face the hall's
 * centre, not the visitor). Static: from the desktop arrival place.
 */
export function roomLean(bay: Bay) {
  const eyeZ = 9.5;
  const a = (bay.angle * Math.PI) / 180;
  const [x, , z] = onBay(bay, 0, 0, 0);
  const dx = x;
  const dz = z - eyeZ;
  const u = dx * Math.cos(a) + dz * Math.sin(a);
  const w = -dx * Math.sin(a) + dz * Math.cos(a);
  return (u / w) * 0.85;
}

/* ── Camera ───────────────────────────────────────────────────────────── */

/** The visitor's eye height. */
export const EYE = 1.65;
/** Where the horizon falls on screen (fraction of the height from the top), as in the reference; lower on portrait screens, which have less floor to show. */
const HORIZON = 0.61;
const HORIZON_PORTRAIT = 0.67;
const deg = Math.PI / 180;

export type RoomCamera = {
  /** Position of the eye. */
  x: number;
  y: number;
  z: number;
  /** Turn to the left (radians; 0 faces −z, the central pier), then tilt up. */
  yaw: number;
  pitch: number;
  /** Vertical field of view (degrees). */
  fov: number;
  aspect: number;
};

/** The outer corners of the outermost displays, the ones the view must hold. */
function outerCorners() {
  return bays(false)
    .filter((b) => b.index === 0 || b.index === hallIds.length - 1)
    .flatMap((b) => {
      const f = frameOf(b);
      return [onBay(b, -f.halfWidth, 0, FRAME_DEPTH), onBay(b, f.halfWidth, 0, FRAME_DEPTH)];
    });
}

/** Half the horizontal angle the six displays take from a viewpoint at `z` (radians), with a margin. */
function spanFrom(z: number) {
  const margin = 2.5 * deg;
  return Math.max(...outerCorners().map(([x, , cz]) => Math.atan2(Math.abs(x), z - cz))) + margin;
}

/**
 * The visitor's arrival view for a screen of this size: where they stand
 * and look when they enter, and where "re-centre" brings them back.
 *
 * Wide screens: from 9.5 m in front of the centre (far enough that the
 * outer pair is not stretched by a wide lens), an angle just large enough
 * to hold all six displays (about 90° across at 16:9). Narrower screens
 * step back instead of widening further (no more than 66° high). Portrait
 * phones: closer, facing the pier, the middle pair either side of it.
 */
export function roomCamera(width: number, height: number): RoomCamera {
  const aspect = width / Math.max(height, 1);
  let z = 9.5;
  let fov: number;
  if (aspect < 1) {
    z = 0.5;
    fov = 70;
  } else {
    const maxFov = 66;
    const minFov = 46;
    let half = spanFrom(z);
    fov = (2 * Math.atan(Math.tan(half) / aspect)) / deg;
    while (fov > maxFov && z < 12.5) {
      z += 0.25;
      half = spanFrom(z);
      fov = (2 * Math.atan(Math.tan(half) / aspect)) / deg;
    }
    fov = Math.min(Math.max(fov, minFov), maxFov);
  }
  const tanHalf = Math.tan((fov / 2) * deg);
  const pitch = Math.atan(2 * tanHalf * ((aspect < 1 ? HORIZON_PORTRAIT : HORIZON) - 0.5));
  return { x: 0, y: EYE, z, yaw: 0, pitch, fov, aspect };
}

/** A world point on screen (client px), or null behind the visitor. */
export function project(cam: RoomCamera, width: number, height: number, [px, py, pz]: Vec3) {
  const dx = px - cam.x;
  const dy = py - cam.y;
  const dz = pz - cam.z;
  // Into the camera's frame: undo the turn (about y), then the tilt (about x),
  // as three.js does for a camera rotated in "YXZ" order.
  const cy = Math.cos(cam.yaw);
  const sy = Math.sin(cam.yaw);
  const x1 = dx * cy - dz * sy;
  const z1 = dx * sy + dz * cy;
  const cp = Math.cos(cam.pitch);
  const sp = Math.sin(cam.pitch);
  const y = cp * dy + sp * z1;
  const z = -sp * dy + cp * z1;
  if (z > -0.05) return null;
  const tanHalf = Math.tan((cam.fov / 2) * deg);
  return {
    x: width / 2 + (x1 / -z / (tanHalf * cam.aspect)) * (width / 2),
    y: height / 2 - (y / -z / tanHalf) * (height / 2),
  };
}

/* ── Looking around (Stage B) ─────────────────────────────────────────── */

/** The turn (yaw) that faces a display's centre from the visitor's place. */
export function yawToward(cam: RoomCamera, bay: Bay) {
  const [x, , z] = onBay(bay, 0, 0, FRAME_DEPTH);
  return Math.atan2(-(x - cam.x), -(z - cam.z));
}

/** How far round the wall the visitor may see: past the outer displays, into the galleries' ends, not to the hall's plain back. */
const SEEN_TO = 78;

/**
 * How far the visitor may turn from the arrival view (radians). Left and
 * right: until the screen's edge reaches SEEN_TO degrees round the wall,
 * and in any case far enough to bring an outer display well into the view
 * (on a phone, whose view is narrow, that is what decides). Down to the
 * floor's rings, up into the dome.
 */
export function lookLimits(cam: RoomCamera) {
  const half = Math.atan(Math.tan((cam.fov / 2) * deg) * cam.aspect);
  const a = SEEN_TO * deg;
  const edge = Math.atan2(WALL_R * Math.sin(a) - cam.x, cam.z + WALL_R * Math.cos(a));
  const outer = Math.abs(yawToward(cam, bays(false)[0]));
  return { yaw: Math.max(edge - half, outer - half * 0.5, 0), down: -7 * deg, up: 10 * deg };
}

/**
 * The camera when entering a display's hall: turned to face it, walked up
 * to just in front of its opening, level, the room filling the view.
 */
export function entryCamera(cam: RoomCamera, bay: Bay): RoomCamera {
  const [x, , z] = onBay(bay, 0, 0, FRAME_DEPTH + 1.6);
  return { ...cam, x, z, y: EYE, yaw: -(bay.angle * deg), pitch: 1.5 * deg, fov: Math.min(cam.fov, 62) };
}

/* ── Inside a hall's room ─────────────────────────────────────────────── */

/** How far into its room the visitor stands, behind the opening (m). */
const INSIDE = 1.2;

/**
 * The camera inside a display's room (its page): through the opening and a
 * little way in, facing the room's picture (the room leans, roomLean, so
 * its back is not straight behind the opening), the picture filling the
 * view's width where the screen allows. The hall's other rooms are out of
 * sight behind the walls.
 */
export function interiorCamera(cam: RoomCamera, bay: Bay, options: { pitch?: number; fov?: number } = {}): RoomCamera {
  const lean = roomLean(bay);
  const [x, , z] = onBay(bay, lean * -INSIDE, 0, -INSIDE);
  const pictureY = SILL + (bay.height + 1.0) / 2;
  const [px, , pz] = onBay(bay, lean * -PICTURE_DEPTH, 0, -PICTURE_DEPTH);
  const y = 1.75;
  const distance = Math.hypot(px - x, pz - z);
  // The picture spans the room's width less a margin (exhibits.tsx): hold it across, with a little room.
  const halfAcross = Math.atan((bay.width + 1.1) / 2 / distance) + 2 * deg;
  const fov = Math.min(Math.max((2 * Math.atan(Math.tan(halfAcross) / cam.aspect)) / deg, 40), 72);
  return {
    ...cam,
    x,
    y,
    z,
    yaw: Math.atan2(-(px - x), -(pz - z)),
    pitch: options.pitch ?? Math.atan2(pictureY - y, distance),
    fov: options.fov ?? fov,
  };
}

/** Inside a room: a look to the side walls and a little up and down, not out of the room. */
export function roomLookLimits(cam: RoomCamera) {
  // On a narrow (portrait) screen the picture is wider than the view: turn far enough to see its edges.
  const yaw = cam.aspect < 1 ? 26 * deg : 16 * deg;
  return { yaw, down: -8 * deg, up: 8 * deg };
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

/** The title's band on the balcony fascia above the central pier, over the middle pair. */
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
 * the central pier and the title, seen through the dome (fractions of the
 * screen; unchanged by the sixth hall, so the journey's hand-over is too). A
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

/* ── The steles of a room (Hall 1: "Les souvenirs à rallumer") ─────────── */

/** A room with steles looks only a little up (at them and the picture behind), not up at the picture's middle. */
export const STELE_PITCH = 4 * deg;

/** A stele's glass pane (m): half its width, its bottom and top above the room's floor (SILL); its emblem's centre above it. */
export const STELE = { halfWidth: 0.32, bottom: 0.8, top: 1.8, emblemY: 2.06 } as const;

/**
 * On a narrow (portrait) screen the four steles cannot be read at once:
 * the view narrows to about one stele's width, and the visitor turns from
 * one to the next (vertical field of view, degrees).
 */
export function narrowSteleFov(aspect: number) {
  const halfAcross = Math.atan(0.5 / 3.2);
  return (2 * Math.atan(Math.tan(halfAcross) / aspect)) / deg;
}

/**
 * Where each stele stands, seen from the visitor's place inside the room:
 * its direction (degrees, + to the right of straight ahead) and distance
 * (m). Four depths, near and far in turn, not a line; spaced so that
 * their panes do not cover one another from there.
 */
const STELE_SPOTS = [
  { angle: -19, distance: 2.95 },
  { angle: -6.5, distance: 3.45 },
  { angle: 7, distance: 3.0 },
  { angle: 19.5, distance: 3.5 },
] as const;

export type SteleSpot = {
  /** Foot of the stele, on the floor. */
  foot: Vec3;
  /** Turn (rad) that faces the stele's front (+z) to the visitor. */
  yaw: number;
  /** The pane's corners (top-left, top-right, bottom-right, bottom-left), for its HTML face. */
  corners: [Vec3, Vec3, Vec3, Vec3];
  /** Distance from the visitor (nearer panes are laid over farther ones). */
  distance: number;
  /** How far to turn from straight ahead to face it (rad, + to the left: a view's yaw). */
  turn: number;
};

/** The four steles of a room, in reading order (mirrored in Arabic: the first on the right). */
export function steleSpots(bay: Bay, rtl: boolean): SteleSpot[] {
  const lean = roomLean(bay);
  const [ex, , ez] = onBay(bay, lean * -INSIDE, 0, -INSIDE);
  const [px, , pz] = onBay(bay, lean * -PICTURE_DEPTH, 0, -PICTURE_DEPTH);
  const ahead = Math.atan2(-(px - ex), -(pz - ez));
  return STELE_SPOTS.map(({ angle, distance }) => {
    const yaw = ahead - (rtl ? -angle : angle) * deg;
    const x = ex - Math.sin(yaw) * distance;
    const z = ez - Math.cos(yaw) * distance;
    // Facing the visitor: the front (+z) turned towards the eye.
    const face = Math.atan2(ex - x, ez - z);
    // The visitor's right, looking at the stele.
    const rx = Math.cos(face);
    const rz = -Math.sin(face);
    const { halfWidth: h, bottom, top } = STELE;
    return {
      foot: [x, SILL, z],
      yaw: face,
      distance,
      turn: yaw - ahead,
      corners: [
        [x - rx * h, SILL + top, z - rz * h],
        [x + rx * h, SILL + top, z + rz * h],
        [x + rx * h, SILL + bottom, z + rz * h],
        [x - rx * h, SILL + bottom, z - rz * h],
      ],
    };
  });
}
