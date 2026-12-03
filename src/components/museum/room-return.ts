import type { HallId } from "@/i18n/types";

/**
 * Leaving a hall's room for the main hall: the room walks the visitor back
 * out to its opening, then the main hall takes over and walks them back to
 * their place (museum-room.tsx). This note, kept for the tab, says which
 * room they come out of. Read once, then cleared.
 */
const KEY = "museum-return-from";

export function noteReturn(id: HallId) {
  try {
    window.sessionStorage.setItem(KEY, id);
  } catch {
    // Storage blocked: the hall simply opens at the visitor's usual place.
  }
}

export function takeReturn(): string | null {
  try {
    const id = window.sessionStorage.getItem(KEY);
    window.sessionStorage.removeItem(KEY);
    return id;
  } catch {
    return null;
  }
}
