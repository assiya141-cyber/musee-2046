import type { Object3D } from "three";

/**
 * The room the visitor stands in (its page), or none (the main hall).
 *
 * Each room's pieces (the spacecraft, the screens, the helix…) are set out
 * to be seen from the hall, through the opening; from inside they would
 * stand in front of the visitor. So the room being visited hides its own
 * pieces, and shows them again once the visitor is back in the hall: the
 * hall itself never changes.
 */
const pieces = new Map<string, Object3D>();
let inside: string | null = null;

/** exhibits.tsx: a room's pieces, as they are built (null: taken down). */
export function registerPieces(id: string, group: Object3D | null) {
  if (group) {
    pieces.set(id, group);
    group.visible = id !== inside;
  } else pieces.delete(id);
}

/** room-runtime.ts: the visitor enters a room (its id) or comes back to the hall (null). */
export function showInside(id: string | null) {
  inside = id;
  for (const [key, group] of pieces) group.visible = key !== id;
}
