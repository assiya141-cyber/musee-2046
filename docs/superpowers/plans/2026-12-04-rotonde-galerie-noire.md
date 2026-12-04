# Rotonde « galerie noire » Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the rotunda (`/[lang]/collections`) the homepage's look (black, bronze light, porcelain text), make every hall readable at a glance on desktop and phone, and remove every overlap, without touching its mechanics.

**Architecture:** The 3D scene keeps its geometry. Its look changes through the shared materials (`scene/common.ts`), the lights, the sky constants and the display pictures, which become the homepage emblems drawn into a canvas texture. On top of the scene, the HTML layer gets upright hall labels positioned in the existing `place()` loop, a calmer NOVA bubble, a cleaned-up bottom of the screen, and a strip of the six halls on phones.

**Tech Stack:** Next.js 16 (App Router), React 19, three 0.186, @react-three/fiber 9, @react-three/drei 10, Tailwind 4, plain CSS in `src/app/globals.css`.

**Spec:** `docs/superpowers/specs/2026-12-04-rotonde-galerie-noire-design.md`

## Global Constraints

- No new dependency (package.json untouched).
- Colours and fonts: DESIGN1 only (Gallery Black `#000`, Charcoal `#111`, Ink `#1d1d1f`, Porcelain `#f5f5f7`, Steel `#86868b`, Graphite `#6e6e73` borders only, Bronze Light `#c99a5b` for light on objects only and never for text, Signal Orange `#ff791b` for the future only, Sky Link `#2997ff` for links and focus). Inter / IBM Plex Sans Arabic.
- FR, AR (RTL, logical properties only) and EN; keyboard; screen readers; `prefers-reduced-motion`.
- Mechanics unchanged: look-around (drag, arrows), walking into a hall, walk back out, the journey landing, the guided tour (`/[lang]/visite`), the finale.
- Files of Oum Elmouminine and omar_developper are modified, not rewritten; every such file is listed in the commit message.
- Every commit ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Arabic (RTL):** the halls are mirrored (`bays(rtl)`); labels and the phone strip must follow the same order and sit on their own displays. Checked by running the layout check on `/ar/collections`.
2. **First visit vs. returning visit:** NOVA's bubble only opens on the first visit (`alreadyWelcomed()`); the layout check runs in a fresh browser profile, so it always sees the worst case.
3. **Guided tour on the same scene:** `/fr/visite` reuses the rotunda; the tour panel and controls must not collide with the new labels. Checked by a screenshot of `/fr/visite`, step 1.
4. **Weak devices / no WebGL:** the HTML layer (labels, strip, links) must still work when the canvas does not draw; the labels are hidden only when their display is not projected (`data-placed` absent), never by a WebGL error.
5. **Text size A+ (115 %, 130 %):** labels and strip must not clip. Checked by one screenshot with `html { font-size: 130% }`.

## The check used by every task

`/tmp/claude-1000/s/294042477244/scratchpad/rotonde_check.py` (Python Playwright with the system Chromium; tonight's tool, not committed). Usage:

```bash
python3 /tmp/claude-1000/s/294042477244/scratchpad/rotonde_check.py <lang> <desktop|mobile> [--shot FILE]
```

It opens `http://localhost:3000/<lang>/collections` in a fresh profile, waits for the hall, and prints one line per assertion (`PASS`/`FAIL`) and a final `ALL PASS` or `FAILED n`:

- `six-names`: on desktop, six `.hall-label` elements are visible, inside the viewport, upright (computed `transform` has no 3D matrix), at least 15px font size, Inter or IBM Plex Sans Arabic; on mobile, six links in `.hall-strip`.
- `no-overlap`: no visible hall label, strip item, corner button, the look hint, `.nova-bubble` or `.timeline` intersects another of them.
- `in-view`: the timeline's era labels and every corner button end inside the viewport.
- `no-serif`: no visible element in `main` computes to a Cormorant font.
- `no-console-errors`: no `console.error` or page error while loading.

---

### Task 1: The layout check, failing on today's page

**Files:**
- Create: `/tmp/claude-1000/s/294042477244/scratchpad/rotonde_check.py`

**Interfaces:**
- Produces: the command above; exit code 0 only on `ALL PASS`.

- [ ] **Step 1:** Write the script with the five assertions above (Playwright `sync_api`, `executable_path="/usr/bin/chromium"`, SwiftShader GL flags, viewport 1440×900 or 390×844 with `is_mobile`/`has_touch`, wait `networkidle` + 6 s).
- [ ] **Step 2:** Run it on `fr desktop` and `fr mobile`. Expected: `FAILED` (no `.hall-label`, no `.hall-strip`, NOVA bubble overlapping).
- [ ] **Step 3:** Save "before" screenshots (`--shot`) for fr/ar/en × desktop/mobile in the scratchpad.

### Task 2: The hall in black and bronze (materials, lights, floor)

**Files:**
- Modify: `src/components/museum/scene/common.ts` (the `make()` palette)
- Modify: `src/components/museum/room-scene.tsx` (lights, `Reflections` light formers)
- Modify: `src/components/museum/scene/architecture.tsx` (title plaque material only)
- Modify: `src/components/museum/scene/floor-people.tsx` (marble tint and the inlaid rings' material only)

**Interfaces:**
- Consumes: nothing new. Produces: nothing new (same exports, same names).

- [ ] **Step 1:** In `make()`: `champagne` becomes a dark bronze metal (base around `#4a3a29`, metalness 0.9, roughness ~0.35); `wall` near-black graphite (~`#121212`); `slab` ~`#161616`; `warmLight` from `light("#ffd6a0", 2.6)` to a bronze light (`light("#c99a5b", ~1.9)`); `warmSoft` likewise softer (`light("#c99a5b", ~1.1)`); `steel` (dome ribs) a dark graphite metal; `glass` and `person` unchanged.
- [ ] **Step 2:** In `RoomScene`: background `#000`; hemisphere light dimmer and neutral; one warm key light from one side (DESIGN1 §6.6); in `Reflections`, drop the blue top former to a dim neutral one and keep one warm side former as the main reflection.
- [ ] **Step 3:** Floor: darker marble, inlaid rings use a thin bronze light material instead of gold.
- [ ] **Step 4:** Screenshot `fr desktop`; compare with the homepage stage: black, bronze edges, no bright champagne surfaces. Tune values until it reads that way.
- [ ] **Step 5:** Commit: `Rotonde : architecture en noir et bronze (matières, lumières, sol)` listing the four files as files of Oum and Omar.

### Task 3: A calmer sky over the dome

**Files:**
- Modify: `src/components/museum/era-sky.ts` (the `ANCHORS` values only)
- Modify: `src/components/museum/scene/sky-city.tsx` (tower colour and window brightness constants only)

- [ ] **Step 1:** Keep the four eras and their meaning (Aube warm, Jour blue, Crépuscule red with blackouts, Aurore green), but lower saturation and brightness: window `density` roughly halved, horizons darker, aurora intensity lower; towers read as dark silhouettes.
- [ ] **Step 2:** Screenshots at 2046 (default) and with the timeline dragged to 2031 and 2010; each era still recognisable, none brighter than the displays.
- [ ] **Step 3:** Commit: `Rotonde : ciel et ville plus calmes, mêmes époques`.

### Task 4: The homepage emblems in the displays

**Files:**
- Create: `src/components/museum/scene/emblem-texture.tsx`
- Modify: `src/components/museum/scene/exhibits.tsx` (`usePhoto` → emblem texture; picture material)

The 3D hall can be built before the rotunda page is on screen (room-runtime builds it ahead), so the
emblems must not depend on the page's DOM: the texture module renders `HallVisual` itself.

**Interfaces:**
- Produces: `export function emblemTexture(id: HallId, onReady: () => void): THREE.CanvasTexture` in `emblem-texture.tsx`.

- [ ] **Step 1:** `emblemTexture` returns a black 1600×1200 `CanvasTexture` at once (`SRGBColorSpace`), then, in a `setTimeout(…, 0)` (outside React's render): mounts `<HallVisual id={id} uid={`rotonde-${id}`} />` with `createRoot` + `flushSync` into a hidden container appended to `document.body`; clones the SVG and copies onto every clone node the computed `stroke`, `fill`, `stop-color`, `stop-opacity`, `stroke-opacity`, `fill-opacity`, `opacity` of the live node (this resolves `var(--gold)` and `color-mix()`); unmounts and removes the container; sets `width="1600" height="1200"`; serialises (`XMLSerializer`), loads it as an `Image` from a `Blob` URL, draws it over a `#000` fill with a soft radial bronze glow behind; sets `needsUpdate` and calls `onReady()`. On any failure it keeps the black texture and still calls `onReady()` (the loader must never wait forever).
- [ ] **Step 2:** In `exhibits.tsx`, the picture panel uses the emblem texture instead of `hallPhotos[id]` (keep `trackTexture()` / `invalidate()` exactly as `usePhoto` does); the picture's colour multiplier stays at or under 1 so the emblem glows without blowing out. Room light panels move from each hall's tint to a neutral warm white at lower strength.
- [ ] **Step 3:** Screenshot: six displays, each with its emblem (chip, planet, helix, sun and turbine, bulb, people), no AI picture left. `ls public/images/collections` unchanged (pictures stay on disk; other pages may use them).
- [ ] **Step 4:** Commit: `Rotonde : les emblèmes de l'accueil dans les vitrines`.

### Task 5: Upright, readable hall labels (desktop and tablet)

**Files:**
- Modify: `src/components/museum/museum-room.tsx` (render a label per hall; position it in `place()`)
- Modify: `src/app/globals.css` (`.hall-label`; hide `.hall-display-sign` visually, keep it in the accessibility tree)

**Interfaces:**
- Consumes: `bayLinkArea(bay).corners` (top-left, top-right, bottom-right, bottom-left) and `.sign` fractions; `project(view, w, h, point)`.
- Produces: `.hall-label` elements (one per `<li>`, `aria-hidden`, `pointer-events: none`) with `data-placed` when visible.

- [ ] **Step 1:** Run the check: `six-names` FAILS (no `.hall-label`).
- [ ] **Step 2:** In `place()`, for each display compute the world point at the bottom centre of its opening (bilinear in world space from the four corners at u = 0.5, v just under the sill), project it, and set the label's `transform: translate(x, y) translate(-50%, 0)`; remove `data-placed` when the point does not project or falls outside the stage.
- [ ] **Step 3:** CSS `.hall-label`: Inter 600, 15–17px (`clamp`), Porcelain, on the DESIGN1 glass capsule (`rgba(17,17,17,.72)` veil, 1px `rgba(245,245,247,.12)` rim, 36px radius), arrow icon, max width 15rem, two lines at most; highlighted (porcelain fill, black text) when its link is hovered or focused (`li:has(.hall-display:is(:hover, :focus-visible)) .hall-label`). `.hall-display-sign` becomes visually transparent but stays readable by screen readers.
- [ ] **Step 4:** Run the check on `fr`, `ar`, `en` desktop: `six-names` PASS, `no-overlap` may still fail on NOVA (Task 6).
- [ ] **Step 5:** Commit: `Rotonde : noms des salles droits et lisibles`.

### Task 6: NOVA no longer hides anything

**Files:**
- Modify: `src/components/nova/nova-robot.tsx` (when the welcome opens; closing on the first gesture)
- Modify: `src/app/globals.css` (`.nova-bubble`, `.nova-bubble-close`, `.nova-sound` in DESIGN1)

- [ ] **Step 1:** Check `no-overlap` FAILS today on `fr desktop` (bubble over displays 5–6).
- [ ] **Step 2:** The welcome bubble opens automatically only when the viewport is at least 48rem wide and in landscape; otherwise NOVA only appears (greeting her still opens it). Once open, the first `pointerdown` outside the bubble, any wheel, or any arrow key closes it (Escape already does).
- [ ] **Step 3:** CSS: bubble max width 18rem, placed above NOVA in the inline-end corner, never over the displays' band; DESIGN1 glass, Porcelain text, Steel for secondary text, no gold; focus ring Sky Link.
- [ ] **Step 4:** Check `fr desktop`, `fr mobile`, `ar desktop`: `no-overlap` PASS for NOVA.
- [ ] **Step 5:** Commit: `NOVA : la bulle ne cache plus les salles` (NOVA is Oum's file).

### Task 7: A clean bottom of the screen

**Files:**
- Modify: `src/app/globals.css` (`.floor-year`, `.hall-look`, `.hall-look-hint`, `.hall-corner`, `.timeline-today-label`, `.timeline-eras`, scoped to the rotunda's stage where the rule would otherwise reach the halls)
- Modify: `src/app/[lang]/collections/page.tsx` (corner links: icon plus a label that is visually hidden on phones)

- [ ] **Step 1:** Check `in-view` and `no-overlap` FAIL today (era labels cut at the bottom, "Aujourd'hui" over the timeline's rim).
- [ ] **Step 2:** `.floor-year` hidden in the rotunda (the timeline already shows the year). "Aujourd'hui" sits clear above the timeline capsule; the era names stay inside the viewport; the look hint sits above the timeline without touching the corner buttons; on phones the corner buttons are 44px round icon buttons (label kept for screen readers).
- [ ] **Step 3:** Check all three languages × desktop/mobile: `in-view` PASS, `no-overlap` PASS except the phone strip (Task 8).
- [ ] **Step 4:** Commit: `Rotonde : bas de l'écran sans chevauchement`.

### Task 8: The six halls on a phone

**Files:**
- Modify: `src/components/museum/museum-room.tsx` (a second list inside the same `<nav>`: `<ol className="hall-strip">`)
- Modify: `src/app/globals.css` (`.hall-strip`; below 48rem the pinned links and labels are `display: none`, at 48rem and above the strip is `display: none`, so only one set exists for screen readers and the keyboard)

**Interfaces:**
- Consumes: `halls`, `onNavigate(i, href)`, `onLinkFocus(i)` from `MuseumRoom` (same walk-in and turn-to-face behaviour).

- [ ] **Step 1:** Check `six-names` FAILS on `fr mobile`.
- [ ] **Step 2:** Each strip item: the hall's emblem (`HallVisual`, small), its number and its name, as a `Link` with the same `onNavigate`/`onFocus` handlers; horizontal scroll with snap, starting at the inline start (RTL-aware); a glass capsule above the timeline; 44px minimum touch height.
- [ ] **Step 3:** Check `fr`, `ar`, `en` mobile: ALL PASS. Check desktop again: ALL PASS.
- [ ] **Step 4:** Commit: `Rotonde : bande des six salles sur téléphone`.

### Task 9: Whole-page verification and hand-off

- [ ] **Step 1:** Layout check ALL PASS on fr/ar/en × desktop/mobile.
- [ ] **Step 2:** Screenshots after: the six combinations, plus `/fr/visite` step 1, plus `/fr/collections` with `html { font-size: 130% }`, plus one hall entered and exited (walk in, walk back).
- [ ] **Step 3:** `npm run lint` and `npm run build` pass (stop the dev server first if the build needs the `.next` folder).
- [ ] **Step 4:** Before/after screenshots shown to the team; Pull Request text lists every file of Oum and Omar that changed and why.
