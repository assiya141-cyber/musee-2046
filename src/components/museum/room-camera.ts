import { onBay, ROOM_DEPTH, type Bay } from "./room-frame";

/**
 * The rotunda's camera moves (reference/DESIGN.md §4.2, §4.3), shared by
 * the 3D scene (its own React root) and the page's overlay (the display
 * links, laid onto the architecture with the same camera maths):
 *
 * - Lean: pointing at (or focusing) a display turns the view 4° towards it;
 *   the middle one, straight ahead, draws the visitor half a metre closer.
 * - Fly: entering a display, the camera flies through its opening into the
 *   room behind (1.2s, --ease-camera); the page then fades to gold and
 *   opens the hall.
 *
 * The scene's rig eases the lean and runs the flight, and writes the pose
 * it drew here every frame, so the overlay follows it exactly.
 */

export type Pose = {
  /** Turn (radians, + to the left as in three.js), and how far forward (m, + towards the displays). */
  yaw: number;
  forward: number;
  /** The flight: 0 → 1 (eased), or null. */
  fly: number | null;
};

const LEAN = (4 * Math.PI) / 180;

type Flight = { bay: Bay; start: number; done: () => void };

let target = { yaw: 0, forward: 0 };
let flight: Flight | null = null;
let pose: Pose = { yaw: 0, forward: 0, fly: null };
const listeners = new Set<() => void>();
let kick: () => void = () => {};

/** The scene registers how to ask for a frame (it draws on demand). */
export function setRoomKick(fn: () => void) {
  kick = fn;
}

export function leanTowards(bay: Bay | null) {
  if (flight) return;
  if (!bay) target = { yaw: 0, forward: 0 };
  else if (bay.angle === 0) target = { yaw: 0, forward: 0.5 };
  else target = { yaw: -Math.sign(bay.angle) * LEAN, forward: 0 };
  kick();
}

/** Flies into a display; `done` runs when the camera is through it. */
export function flyInto(bay: Bay, done: () => void) {
  flight = { bay, start: performance.now(), done };
  kick();
}

export function resetRoomCamera() {
  target = { yaw: 0, forward: 0 };
  flight = null;
  pose = { yaw: 0, forward: 0, fly: null };
  for (const l of listeners) l();
}

export function roomTarget() {
  return target;
}

export function roomFlight() {
  return flight;
}

export function finishFlight() {
  const f = flight;
  flight = null;
  f?.done();
}

/** Written by the scene's rig once per frame it draws. */
export function publishPose(next: Pose) {
  if (next.yaw === pose.yaw && next.forward === pose.forward && next.fly === pose.fly) return;
  pose = next;
  for (const l of listeners) l();
}

export function getPose() {
  return pose;
}

const restPose: Pose = { yaw: 0, forward: 0, fly: null };
export function getRestPose() {
  return restPose;
}

export function subscribePose(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

/** Where the flight ends: well inside the room behind the display, at eye height. */
export function flightEnd(bay: Bay, eye: number) {
  const [x, , z] = onBay(bay, 0, eye, -ROOM_DEPTH * 0.6);
  return { x, z, yaw: (-bay.angle * Math.PI) / 180 };
}
