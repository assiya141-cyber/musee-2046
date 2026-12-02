# PROMPT — Museum 2046 redesign (give this to Claude Code inside the team's repository)

> How to use: copy `DESIGN.md` into the root of the team's repository first. Then paste **one phase at a time** into a fresh Claude Code session opened in that repository. Each phase ends with checks; do not start the next phase until they pass and the site is redeployed.
>
> Paste the "Context for every phase" block, then the phase you are running.

---

## Context for every phase (paste this first, every time)

You are working on **Museum 2046**, our entry for La Nuit de l'Info 2026. The subject asks for *"votre musée des réussites de l'Humanité"* covering **2006 to 2046**: the visitor has come back from 2046, their memories of the future are already fading, and the museum must be **open and accessible to everyone**.

The site is already live (Next.js, deployed on Vercel at https://musee-2046-xi.vercel.app) with:
- routes `/[lang]` (home) and `/[lang]/collections` (a 3D rotunda with five display windows), languages `fr` (default), `ar`, `en`;
- a dark teal + gold identity, Cormorant Garamond, gold line illustrations;
- five halls: IA, Espace et découvertes, Médecine et technologie, Environnement et énergie, Inventions du futur.

**`DESIGN.md` at the repository root is the source of truth.** Every value in it is load-bearing: use it exactly. Anything it does not mention stays as it is today.

Rules:
1. **Read before you write.** Start by reading `DESIGN.md`, `package.json`, the `app/` tree, the i18n setup and the 3D rotunda component. Summarise in 5 lines how the project is organised before changing anything.
2. **Keep what works.** Do not rename routes, do not remove a language, do not change the identity (colours, Cormorant, gold illustrations). Do not upgrade or swap major dependencies.
3. **Every new string goes through the existing i18n system**, in fr, ar and en. Arabic gets `dir="rtl"`.
4. **Every visual feature has an accessible equivalent** (keyboard, screen reader, `prefers-reduced-motion`), as described in DESIGN.md §10.
5. Put design tokens in one place (CSS variables in the global stylesheet, mirrored in the Tailwind config if Tailwind is used) and use them everywhere instead of hard-coded colours.
6. When the phase is done: run `npm run build` and fix every error, run the site locally, check the phase's acceptance list yourself in the browser, then report what you changed (files), what you verified, and anything you could not do.
7. Do not commit or push unless I ask.

---

## Phase 1 — Foundations: tokens, typography, loading screen

1. Add every token from DESIGN.md §2.1 and §2.2 (`--abyss … --focus`, `.glass`) and replace the existing hard-coded colours with them. Visible colours must not change except where DESIGN.md says so.
2. Typography (§3): add **Inter** 400/500/600 through `next/font` for all paragraphs, lists, buttons and cards. Cormorant Garamond stays for display, titles and small-caps overlines only. For Arabic, use **Amiri** for titles and **IBM Plex Sans Arabic** for text. Apply the type scale from §3 exactly. Minimum text size 14px; paragraphs `max-width: 62ch`.
3. Focus ring: every interactive element shows `box-shadow: var(--focus)` on `:focus-visible`.
4. Loading screen for `/collections` (§9): full-screen `--abyss`, the gold columns logo drawn stroke by stroke (`stroke-dashoffset`, 1.6s), the load percentage in Cormorant 600, and a rotating line from the story (fr/ar/en). It fades out (.5s) when the 3D scene and its textures are ready. It never shows an empty scene again.

**Acceptance:** build passes · every paragraph uses Inter · contrast ≥ 4.5:1 for all text · Tab shows a visible ring on every control · `/collections` never shows an empty black scene.

---

## Phase 2 — Content model: 30 pieces from 2006 to 2046

1. Create `content/pieces.ts` (typed) with this shape:
   ```ts
   type Piece = {
     id: string; hall: 'ai'|'space'|'medicine'|'environment'|'future';
     year: number;                 // 2006–2046
     kind: 'archive' | 'futur';    // archive ≤ 2026, futur > 2026
     title: Record<'fr'|'ar'|'en', string>;
     place: Record<'fr'|'ar'|'en', string>;
     text: Record<'fr'|'ar'|'en', string>;        // 3–5 sentences
     why: Record<'fr'|'ar'|'en', string>;         // one sentence: why it matters
     future2046?: Record<'fr'|'ar'|'en', string>; // archive pieces only: what it became in 2046 (Time Lens)
     image?: string; source?: { label: string; url: string };  // source required for archive pieces
   };
   ```
2. Six pieces per hall: **three archive** (real achievements 2006–2026, real years, a real public source each) and **three futur** (imagined 2027–2046). Across the futur pieces, include some that answer a crisis (the subject says humanity went through terrible events and found an intelligent way to live). If a `content/` file already exists from the team, use it instead and only fill the gaps. Mark every fact you are not sure about with `// TODO verify` rather than inventing it.
3. Export helpers: `piecesByHall`, `eraOf(year)` returning `'aube'|'jour'|'crepuscule'|'aurore'` using DESIGN.md §2.3 ranges.

**Acceptance:** 30 pieces, 15 archive + 15 futur · every archive piece has a source · fr/ar/en present for every text field · build passes.

---

## Phase 3 — The timeline and the living sky

1. Build the **Timeline** component exactly as DESIGN.md §5: glass bar `width min(880px, 90vw)`, `height 76px`, `bottom 24px`, 41 ticks, a longer tick and label every 5 years, a gold 14px handle with `--glow`, the year above it in Cormorant 600 22px, the dashed `AUJOURD'HUI` marker at 2026, era names under the bar.
   - Mouse/touch drag; `←/→` one year; `PageUp/PageDown` five years; `role="slider"`, `aria-valuemin=2006`, `aria-valuemax=2046`, `aria-valuetext="2024, époque Jour"` (translated).
   - State lives in one store (Zustand or React context), shared by every scene.
2. In the rotunda, the **sky seen through the dome follows the selected year** (§2.3): blend `sky-top` and `sky-horizon` linearly between eras (lerp .08 per frame), change the city's window colour and density, add stars from Crépuscule on and aurora ribbons in Aurore. No colour jumps.
3. Show the current year in display-l above the gold circle on the rotunda floor.
4. `prefers-reduced-motion`: the sky changes with a .4s fade instead of a continuous blend.

**Acceptance:** dragging from 2006 to 2046 shows four clearly different skies with no jump · the slider works with the keyboard and announces the year to a screen reader · 60fps on a normal laptop.

---

## Phase 4 — Entering a hall and the pieces

1. Clicking (or pressing Enter on) a display window in the rotunda: the camera flies through it (1.2s, `cubic-bezier(.65,0,.2,1)`), a gold fade, then route to `/[lang]/salle/[id]`. **It must never send the visitor back to the home page.** Hover on a window: gold `--glow` frame, camera leans 4° towards it.
2. `/[lang]/salle/[id]` (§4.3): a 3D gallery corridor. Left wall = archive pieces (2006–2026), right wall = futur pieces (2027–2046), in year order. The camera moves forward with scroll and with the timeline. Each piece is a gold-framed vitrine with a brass plate (year + title); one hero piece per hall is a 3D object on a plinth inside a glass dome, rotating at .15 rad/s.
3. Piece card (§7.2): `.glass` panel, `width 440px`, slides in from the right (left in Arabic) `translateX(32px) → 0` over `.5s cubic-bezier(.2,.7,.2,1)`. Contents in this order: overline (year · field · place), title, image 16:9, text, "Pourquoi c'est important", buttons `Écouter` / `Voir en 2046` / close, source link. `role="dialog"`, Esc closes and returns focus to the piece.
4. `Écouter` reads the card with the Web Speech API in the page language.
5. Every piece has a keyboard-focusable DOM twin with an `aria-label`, so the whole hall can be visited with Tab.

**Acceptance:** each of the five windows opens its own hall · 6 pieces per hall in year order, past left and future right · the card opens, reads aloud, closes with Esc · the whole hall works without a mouse.

---

## Phase 5 — The story: fading memories, the Time Lens, the intro

1. **Fading memories** (§6): futur pieces start at opacity .35, `blur(2px) grayscale(.6)` with a moving gold noise. Opening one restores it with a gold-white scan line, top to bottom, 1.05s `cubic-bezier(.7,0,.25,1)`, glow `0 0 22px 6px rgba(233,201,143,.55)`. Archive pieces carry an `ARCHIVE` tag; futur pieces carry a dashed `SOUVENIR DU FUTUR` tag.
2. **Counter** `Souvenirs restaurés · n / 15` in the header on every page, saved in `localStorage`, with a .35s pulse to scale 1.35 when it grows. At 15/15, the rotunda plays the finale: full Aurore sky, slow falling gold particles, and the message « Vous vous souvenez de tout. À vous de construire 2046. » (fr/ar/en).
3. **Time Lens** (§6): a draggable 160px glass disc with a 1.5px gold rim inside a hall. Over an archive piece, it shows that piece's `future2046` version inside the disc, with real refraction (.3) and chromatic aberration (.01). Fallback: the `Voir en 2046` button on the card does the same thing with the scan line; low-end devices and reduced-motion get only the button.
4. **Intro on the home page** (§4.1): 6 seconds on `--abyss`, a Cormorant year counter racing down from 2046 to 2026 with a light gold glitch, then « Vous revenez de 2046. Vos souvenirs s'effacent déjà… ». A visible `Passer` button and any key skip it. It plays once per visitor (localStorage) and never with reduced-motion. Then the existing hero, with "2046" fading 1 → .4 → 1 every 4s and two buttons: `Entrer dans le musée` (solid gold) and `Visite guidée` (gold outline).

**Acceptance:** the story is understandable in the first 10 seconds · restoring a memory updates the counter everywhere · the lens shows the 2046 version and has a button fallback · the intro can be skipped and never blocks a keyboard or screen-reader user.

---

## Phase 6 — Accessible version, guided tour, polish

1. `/[lang]/simple` (§10): the full content (halls, 30 pieces, years, sources) as plain semantic HTML with the same identity on `--night`. Linked as `Version accessible` in the header. Redirect there automatically when WebGL is unavailable.
2. `/[lang]/visite`: the camera visits the rotunda, then each hall piece by piece; each stop opens the card and (if sound is on) reads it. Controls: play/pause, previous, next; `G` starts it from anywhere.
3. `A+` text-size control (115% / 130%), saved in localStorage.
4. Performance (§9): automatic quality levels with drei's `PerformanceMonitor` (High → Medium without reflections/bloom → Low at dpr 1 without postprocessing). Images as WebP/AVIF ≤ 1600px, lazy outside the first view.
5. Final pass against DESIGN.md §11 ("what we don't do") and §12 (success criteria). Fix anything that fails.

**Acceptance:** every item of DESIGN.md §12 is checked and reported one by one · Lighthouse accessibility ≥ 95 on home, collections and `/simple` · build passes and the site is redeployed.
