import { lookLimits, type RoomCamera } from "./room-frame";

/**
 * Looking around the hall (Stage B): the visitor stays where they arrived
 * and turns their head. Drag (mouse or finger) or the arrow keys set where
 * they want to look; the view eases there, keeps a little of the drag's
 * momentum when let go, and stops softly at the limits (room-frame.ts,
 * lookLimits). Entering a hall walks the camera up to its display.
 *
 * Plain state and one animation frame loop; it reports every new view to
 * `onView`, which moves the 3D camera and the signs laid onto the hall.
 */

const deg = Math.PI / 180;
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);

type Entry = { from: RoomCamera; to: RoomCamera; start: number; duration: number; done: () => void };
type Limits = ReturnType<typeof lookLimits>;

export class LookController {
  private base: RoomCamera;
  private limits: Limits;
  /** Current and wanted turn from the arrival view (radians). */
  private yaw = 0;
  private pitch = 0;
  private wantYaw = 0;
  private wantPitch = 0;
  /** Momentum after a drag (radians a second). */
  private spinYaw = 0;
  private spinPitch = 0;
  private dragging = false;
  private moves: { t: number; yaw: number; pitch: number }[] = [];
  private entry: Entry | null = null;
  /** The view shown while walking (entering or leaving a room). */
  private walked: RoomCamera | null = null;
  private raf = 0;
  private last = 0;

  constructor(
    base: RoomCamera,
    private onView: (view: RoomCamera, settled: boolean) => void,
    /** Reduced motion: no momentum, no easing, the walk into a hall skipped. */
    private still = false,
    /** How far the view may turn from `base`: round the hall by default; inside a room, less. */
    private limitsFor: (base: RoomCamera) => Limits = lookLimits,
  ) {
    this.base = base;
    this.limits = limitsFor(base);
  }

  /** The current view (while walking: where the walk is). */
  view(): RoomCamera {
    if (this.entry && this.walked) return this.walked;
    return { ...this.base, yaw: this.base.yaw + this.yaw, pitch: this.base.pitch + this.pitch };
  }

  /** How far the view is turned from the arrival view (radians). */
  offset() {
    return { yaw: this.yaw, pitch: this.pitch };
  }

  get entering() {
    return this.entry !== null;
  }

  /** A new arrival view (the screen was resized): keep the turn, within the new limits. */
  setBase(base: RoomCamera) {
    this.base = base;
    this.limits = this.limitsFor(base);
    this.wantYaw = clamp(this.wantYaw, -this.limits.yaw, this.limits.yaw);
    this.wantPitch = clamp(this.wantPitch, this.limits.down, this.limits.up);
    this.yaw = clamp(this.yaw, -this.limits.yaw, this.limits.yaw);
    this.pitch = clamp(this.pitch, this.limits.down, this.limits.up);
    this.onView(this.view(), true);
    this.kick();
  }

  setStill(still: boolean) {
    this.still = still;
  }

  /* ── Dragging ── */

  startDrag() {
    this.dragging = true;
    this.spinYaw = this.spinPitch = 0;
    this.moves = [];
  }

  /**
   * Moves the view with the pointer, in screen pixels: the hall follows the
   * finger (drag right, the view turns left). Up and down is gentler.
   */
  dragBy(dx: number, dy: number, width: number, height: number) {
    const tanHalf = Math.tan((this.base.fov / 2) * deg);
    const across = 2 * Math.atan(tanHalf * this.base.aspect);
    const up = (this.base.fov * deg) * 0.6;
    this.setWanted(this.wantYaw + (dx / width) * across, this.wantPitch + (dy / height) * up);
    const now = performance.now();
    this.moves.push({ t: now, yaw: this.wantYaw, pitch: this.wantPitch });
    while (this.moves.length > 2 && now - this.moves[0].t > 90) this.moves.shift();
    this.kick();
  }

  endDrag() {
    this.dragging = false;
    const now = performance.now();
    const first = this.moves[0];
    const lastMove = this.moves[this.moves.length - 1];
    // Momentum only for a flick: the pointer was still moving when let go.
    if (!this.still && first && lastMove && lastMove.t > first.t && now - lastMove.t < 60) {
      const dt = (lastMove.t - first.t) / 1000;
      this.spinYaw = clamp((lastMove.yaw - first.yaw) / dt, -3, 3);
      this.spinPitch = clamp((lastMove.pitch - first.pitch) / dt, -2, 2);
    }
    this.moves = [];
    this.kick();
  }

  /* ── Turning to a place ── */

  /** Turns to look `yaw` radians from the arrival view (and `pitch` up). */
  turnTo(yaw: number, pitch = 0) {
    this.spinYaw = this.spinPitch = 0;
    this.setWanted(yaw, pitch);
    this.kick();
  }

  turnBy(yaw: number, pitch = 0) {
    this.turnTo(this.wantYaw + yaw, this.wantPitch + pitch);
  }

  /**
   * Walks the camera to `to` (entering a hall), then calls `done`. From the
   * current view, or from `from` (arriving in a room, or back in the hall:
   * the walk goes on where the last page left it).
   */
  enter(to: RoomCamera, duration: number, done: () => void, from?: RoomCamera) {
    this.spinYaw = this.spinPitch = 0;
    this.dragging = false;
    const start = from ?? this.view();
    this.walked = start;
    this.entry = { from: start, to, start: performance.now(), duration, done };
    this.kick();
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /* ── Animation ── */

  private setWanted(yaw: number, pitch: number) {
    this.wantYaw = clamp(yaw, -this.limits.yaw, this.limits.yaw);
    this.wantPitch = clamp(pitch, this.limits.down, this.limits.up);
  }

  private kick() {
    if (this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    const dt = Math.min(Math.max(now - this.last, 0), 50) / 1000;
    this.last = now;

    if (this.entry) {
      const e = this.entry;
      const k = easeInOut(clamp((now - e.start) / e.duration, 0, 1));
      const mix = (a: number, b: number) => a + (b - a) * k;
      this.walked = {
        ...e.to,
        x: mix(e.from.x, e.to.x),
        y: mix(e.from.y, e.to.y),
        z: mix(e.from.z, e.to.z),
        yaw: mix(e.from.yaw, e.to.yaw),
        pitch: mix(e.from.pitch, e.to.pitch),
        fov: mix(e.from.fov, e.to.fov),
      };
      this.onView(this.walked, false);
      if (k < 1) this.raf = requestAnimationFrame(this.tick);
      else {
        this.entry = null;
        this.walked = null;
        e.done();
      }
      return;
    }

    if (!this.dragging && (this.spinYaw || this.spinPitch)) {
      this.setWanted(this.wantYaw + this.spinYaw * dt, this.wantPitch + this.spinPitch * dt);
      const fade = Math.exp(-dt / 0.3);
      this.spinYaw *= fade;
      this.spinPitch *= fade;
      // Stopped at a limit, or slow enough: no more momentum.
      if (Math.abs(this.wantYaw) >= this.limits.yaw - 1e-6 || Math.abs(this.spinYaw) < 0.01) this.spinYaw = 0;
      if (this.wantPitch <= this.limits.down + 1e-6 || this.wantPitch >= this.limits.up - 1e-6 || Math.abs(this.spinPitch) < 0.01) this.spinPitch = 0;
    }

    // Ease towards where the visitor wants to look (at once with reduced motion).
    const follow = this.still ? 1 : 1 - Math.exp(-dt / 0.085);
    this.yaw += (this.wantYaw - this.yaw) * follow;
    this.pitch += (this.wantPitch - this.pitch) * follow;
    const resting =
      !this.dragging &&
      !this.spinYaw &&
      !this.spinPitch &&
      Math.abs(this.wantYaw - this.yaw) < 2e-4 &&
      Math.abs(this.wantPitch - this.pitch) < 2e-4;
    if (resting) {
      this.yaw = this.wantYaw;
      this.pitch = this.wantPitch;
    }
    this.onView(this.view(), resting);
    if (!resting) this.raf = requestAnimationFrame(this.tick);
  };
}
