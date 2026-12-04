/**
 * Where NOVA may stand: never over what the visitor came to see or use.
 *
 * Each page of the museum lays different things over its scene (displays,
 * steles, the timeline, the corner links, a piece's card, the header…).
 * Rather than fixed positions, NOVA measures what is visible right now
 * (OBSTACLES) and takes free room along the end edge of the window, then
 * along the start edge: as the robot if she fits, else as her small round
 * button. Her panel goes in the free room nearest to her that is tall
 * enough (past that room its text scrolls inside).
 *
 * Read only: it measures the page, it changes nothing in it.
 */

/** What NOVA must never cover (what a page does not have is simply skipped). */
const OBSTACLES = [
  // The site's header and its tools bar (not a hall's entrance, which is also a <header>).
  "header:not(.hall-intro)",
  ".d1-local",
  ".tool-panel",
  // The main hall: the six displays, their names, the title above them, and the halls' band on phones.
  ".hall-display[data-placed]",
  ".hall-label",
  ".hall-strip-link",
  ".hall-inscription",
  // Controls in the corners, the look hint, a room's name and controls.
  ".hall-corner",
  ".hall-look-hint",
  ".room-name",
  ".room-controls > *",
  // The timeline, the ambient sound button, the guided tour's panels.
  ".timeline",
  ".ambient",
  ".tour-controls",
  ".tour-panel",
  // A room's steles (hall 1).
  ".stele",
  // A corridor: its pieces, the Time Lens, its entrance and its far end.
  ".piece-twin:not([data-offscreen])",
  ".time-lens",
  ".time-lens-caption",
  ".hall-intro .wrap",
  ".hall-others .wrap",
  ".hall-how-panel",
  // Any dialog (a piece's card…).
  "[role='dialog']",
].join(",");

/**
 * Of those, what is read rather than used (texts, the displays' scenery): when
 * the visitor opens her panel and no room is free, she covers these first,
 * never the controls (timeline, header, buttons, a piece's card…).
 */
const READ = [".hall-intro .wrap", ".hall-others .wrap", ".hall-inscription", ".hall-display[data-placed]", ".hall-label", ".hall-look-hint"].join(",");

export const MARGIN = 8;
const GAP = 10;
/** Below this height a panel is not worth opening by itself. */
export const PANEL_MIN = 200;
/** A panel this tall shows most scenes without scrolling. */
const PANEL_IDEAL = 280;

/** `read`: a text or a scene to look at, not a control (see READ). */
export type Rect = { left: number; top: number; right: number; bottom: number; read?: boolean };
type Size = { w: number; h: number };

export type NovaDock = { x: number; y: number; w: number; h: number; mode: "robot" | "button" };
/** `anchor`: the panel's edge kept at `y` (it grows from there), `room` the height it may take. */
export type NovaPanelSpot = { x: number; y: number; width: number; anchor: "top" | "bottom"; room: number };
export type NovaSpot = { dock: NovaDock; panel: NovaPanelSpot | null };

/**
 * The visible part of the window: without its scrollbar, and without what a
 * page wider than a phone's screen pushes off it (the visual viewport).
 */
export function viewport() {
  const html = document.documentElement;
  const vv = window.visualViewport;
  return {
    w: Math.min(html.clientWidth || window.innerWidth, vv?.width ?? window.innerWidth),
    h: Math.min(html.clientHeight || window.innerHeight, vv?.height ?? window.innerHeight),
  };
}

const overlaps = (a: Rect, b: Rect) => a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom;
const area = (a: Rect, b: Rect) =>
  Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
const rectOf = (d: { x: number; y: number; w: number; h: number }): Rect => ({ left: d.x, top: d.y, right: d.x + d.w, bottom: d.y + d.h });
/** What covering `rects` with `box` costs: a control covered counts far more than a text (the timeline, a button must stay usable). */
const coverCost = (box: Rect, rects: Rect[]) => rects.reduce((sum, r) => sum + area(box, r) * (r.read ? 1 : 50), 0);

/** The visible obstacles, as rectangles of the window (NOVA's own elements excepted). */
export function obstacles(own: Element | null): Rect[] {
  const { w: vw, h: vh } = viewport();
  const out: Rect[] = [];
  for (const el of document.querySelectorAll(OBSTACLES)) {
    if (own?.contains(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || r.left >= vw || r.top >= vh) continue;
    const style = getComputedStyle(el);
    if (style.visibility === "hidden" || Number(style.opacity) < 0.05) continue;
    out.push({ left: r.left, top: r.top, right: r.right, bottom: r.bottom, read: el.matches(READ) });
  }
  return out;
}

/**
 * How many obstacles a rectangle covers or comes within half a margin of
 * (to keep a spot only while it stays clear: things that slide in move her).
 */
export function covers(rect: Rect, rects: Rect[]) {
  const m = MARGIN / 2;
  const near = { left: rect.left - m, top: rect.top - m, right: rect.right + m, bottom: rect.bottom + m };
  const { w, h } = viewport();
  const off = rect.left < 0 || rect.top < 0 || rect.right > w || rect.bottom > h ? 1 : 0;
  return rects.filter((r) => overlaps(near, r)).length + off;
}

/** The free vertical runs of the column [x0, x1], from the top of the window to its bottom. */
function freeRuns(rects: Rect[], x0: number, x1: number): [number, number][] {
  const vh = viewport().h;
  const taken = rects
    .filter((r) => r.right > x0 && r.left < x1)
    .map((r) => [Math.max(0, r.top), Math.min(vh, r.bottom)] as [number, number])
    .sort((a, b) => a[0] - b[0]);
  const runs: [number, number][] = [];
  let y = 0;
  for (const [top, bottom] of taken) {
    if (top > y) runs.push([y, top]);
    y = Math.max(y, bottom);
  }
  if (y < vh) runs.push([y, vh]);
  return runs;
}

/** The best room for the panel near the dock, or null if there is none at all. */
function panelSpot(rects: Rect[], dock: NovaDock, panelWidth: number): NovaPanelSpot | null {
  const vw = viewport().w;
  const width = Math.min(panelWidth, vw - 2 * MARGIN);
  const own = rectOf(dock);
  const all = [...rects, own];
  const center = (own.top + own.bottom) / 2;
  const xs = new Set([vw - MARGIN - width, MARGIN, own.left - GAP - width, own.right + GAP]);

  let best: NovaPanelSpot | null = null;
  let bestScore = Number.NEGATIVE_INFINITY;
  for (const x of xs) {
    if (x < MARGIN - 0.5 || x + width > vw - MARGIN + 0.5) continue;
    for (const [top, bottom] of freeRuns(all, x, x + width)) {
      const room = bottom - top - 2 * MARGIN;
      if (room <= 0) continue;
      // Grow away from her: from the bottom of a room above her or beside her, from the top of a room below her.
      const below = top >= own.bottom - 1;
      const anchor = below ? "top" : "bottom";
      const y = below ? top + MARGIN : Math.min(bottom - MARGIN, Math.max(own.bottom, top + MARGIN + Math.min(room, PANEL_IDEAL)));
      const near = below ? top - own.bottom : Math.max(0, center - bottom, top - center);
      const sideways = Math.max(0, x - own.right, own.left - (x + width));
      const score = Math.min(room, PANEL_IDEAL) * 4 - near - sideways;
      if (score > bestScore) {
        bestScore = score;
        best = { x, y, width, anchor, room: anchor === "bottom" ? y - top - MARGIN : room };
      }
    }
  }
  return best;
}

/**
 * Finds NOVA's spot. `robot` and `button` are her two sizes, `panelWidth`
 * the width her panel would like. `rtl`: her side is the left one.
 */
export function findSpot({
  rects,
  rtl,
  robot,
  button,
  panelWidth,
}: {
  rects: Rect[];
  rtl: boolean;
  robot: Size;
  button: Size;
  panelWidth: number;
}): NovaSpot {
  const { w: vw, h: vh } = viewport();
  // The end edge first (the right one, the left one in Arabic), then the start edge.
  const sides: ("left" | "right")[] = rtl ? ["left", "right"] : ["right", "left"];

  const candidates: NovaSpot[] = [];
  for (const [mode, size] of [
    ["robot", robot],
    ["button", button],
  ] as const) {
    for (const side of sides) {
      const x = side === "right" ? vw - MARGIN - size.w : MARGIN;
      // The lowest free run tall enough: she stands as low as she can.
      const run = freeRuns(rects, x, x + size.w)
        .filter(([top, bottom]) => bottom - top >= size.h + 2 * MARGIN)
        .pop();
      if (!run) continue;
      const dock: NovaDock = { x, y: run[1] - MARGIN - size.h, w: size.w, h: size.h, mode };
      candidates.push({ dock, panel: panelSpot(rects, dock, panelWidth) });
    }
  }
  // The robot if her panel has room next to her, else her button if its panel has; else the robot anyway.
  const roomy = (s: NovaSpot) => (s.panel?.room ?? 0) >= PANEL_MIN;
  const found = candidates.find(roomy) ?? candidates.find((s) => s.dock.mode === "robot") ?? candidates[0];
  if (found) return found;

  // Nowhere free at all (a crowded phone screen): her button where it covers the least, texts before controls.
  let best: { dock: NovaDock; cost: number } | null = null;
  for (const side of sides) {
    const x = side === "right" ? vw - MARGIN - button.w : MARGIN;
    for (let y = vh - MARGIN - button.h; y >= MARGIN; y -= 8) {
      const dock: NovaDock = { x, y, w: button.w, h: button.h, mode: "button" };
      const cost = coverCost(rectOf(dock), rects);
      if (!best || cost < best.cost - 0.5) best = { dock, cost };
    }
  }
  const dock = best!.dock;
  return { dock, panel: panelSpot(rects, dock, panelWidth) };
}

/**
 * When the visitor opens her panel (or it grows) and no free room is tall
 * enough (`need`): over the page, where it covers the least, below the
 * header (`top`), until the visitor closes it or moves on.
 */
export function overSpot(dock: NovaDock, panelWidth: number, top: number, rects: Rect[], need: number): NovaPanelSpot {
  const { w: vw, h: vh } = viewport();
  const width = Math.min(panelWidth, vw - 2 * MARGIN);
  const own = rectOf(dock);
  const height = Math.min(Math.max(need, PANEL_IDEAL), vh - top - MARGIN);
  const options: NovaPanelSpot[] = [];
  for (const x of new Set([vw - MARGIN - width, MARGIN, own.left - GAP - width, own.right + GAP])) {
    if (x < MARGIN - 0.5 || x + width > vw - MARGIN + 0.5) continue;
    // Top under the header, or foot on her (or at the bottom of the window), whichever is in range.
    options.push({ x, y: top, width, anchor: "top", room: vh - MARGIN - top });
    if (own.top - GAP - top >= need) options.push({ x, y: own.top - GAP, width, anchor: "bottom", room: own.top - GAP - top });
    options.push({ x, y: vh - MARGIN, width, anchor: "bottom", room: vh - 2 * MARGIN - top });
  }
  const box = (o: NovaPanelSpot): Rect =>
    o.anchor === "top" ? { left: o.x, top: o.y, right: o.x + width, bottom: o.y + height } : { left: o.x, top: o.y - height, right: o.x + width, bottom: o.y };
  const cost = (o: NovaPanelSpot) => coverCost(box(o), [...rects, own]);
  return options.sort((a, b) => cost(a) - cost(b))[0];
}
