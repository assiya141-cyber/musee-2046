# HERO PROMPT — "Two hands around the Earth" · Museum 2046 homepage

Improve the existing DESIGN1 homepage stage (`src/components/d1/d1-hero.tsx`) of the Musée 2046 project.
Today the stage is too quiet: a small Earth, text and a capsule. It must become the image people remember.

**The idea, in one sentence:** the Earth floats in the dark gallery, held between two hands that almost touch it:
- a **robot hand** reaching down from above: the obscure AI that sent the visitor to 2046 (SUJET.md #10);
- a **human hand** reaching up from below: the people who build the future (SUJET.md #4, #13).

Neither hand touches the planet. The gap between the fingertips and the Earth is the story: what we choose to do with it.

**Rules:**
- Read `AGENTS.md`, `CLAUDE.md`, `SUJET.md` and `DESIGN1.md` first.
- Every number below is load-bearing. Where a value is given, use exactly that value.
- Do not add anything that is not described here.
- No new library and no new colour, font, radius or shadow. Only DESIGN1 tokens.
- Every visible string goes through `src/components/d1/text.ts` in fr / ar / en (`satisfies D1Text`).

---

## 1. Assets: the two hands

Two transparent-background images, generated once and committed to `public/hero/`:

| File | Size | Content |
|---|---|---|
| `public/hero/hand-robot.webp` | 1200×1600, alpha | the robot hand, pointing down |
| `public/hero/hand-human.webp` | 1200×1600, alpha | the human hand, pointing up |

### 1.1 Generation prompts

Use the same generator, seed style and light for both, so they look like one photograph.

**Robot hand:**
```
Photoreal elegant robotic hand reaching straight down from the top of the frame, wrist and forearm entering from above,
index finger slightly extended, other fingers relaxed and open, gentle and careful gesture, not aggressive.
Materials: matte porcelain-white shell plates with thin dark graphite joints, precise seams, no logos, no text.
Lighting: a single warm bronze rim light (#c99a5b) from the left side, deep shadows, museum product photography.
Pure black background (#000000), the arm fading into black at the top edge. Vertical 3:4, 1200x1600, sharp focus.
```

**Human hand:**
```
Photoreal human hand reaching straight up from the bottom of the frame, wrist and forearm entering from below,
index finger slightly extended toward the top, other fingers relaxed and open, gentle and hopeful gesture.
Natural skin, neutral tone, no jewellery, no nail polish, no tattoo.
Lighting: a single warm bronze rim light (#c99a5b) from the left side, deep shadows, museum product photography.
Pure black background (#000000), the arm fading into black at the bottom edge. Vertical 3:4, 1200x1600, sharp focus.
```

Negative for both: `text, logo, watermark, extra fingers, deformed hand, gloves, blue light, neon, sci-fi glow, background objects`.

### 1.2 Preparing the files

1. Check each hand: exactly 5 fingers, natural joints. Regenerate it if not.
2. Remove the black background, so the image keeps a real alpha channel.
3. Export as WebP with alpha, quality 82, at most 220 KB each.
4. Add a 160px vertical alpha fade on the arm side (top of the robot hand, bottom of the human hand), so the arm melts into the black.

**If the background cannot be removed:** keep the pure-black image and use `mix-blend-mode: lighten` on the `<img>`. Black then disappears on the `#000` stage.

---

## 2. Stage layout (`D1Hero`)

The page structure, the header and the sections below the stage stay as they are. Only the stage changes.

### 2.1 Desktop (≥ 1024px)

- **Stage:** `min-height: calc(100svh - 96px)`, max `960px`, `Gallery Black`.
- **Grid:** two columns `minmax(0,0.9fr) minmax(0,1.1fr)`, max-width 1200px.
- **Start column** (bottom-aligned, `padding-bottom: 96px`), in this order:
  1. the eyebrow (`d1-strong`, Steel);
  2. the h1 `Museum 2046` (`d1-hero`, "2046" in Signal Orange);
  3. **new:** a one-line story, `d1-lead`, Steel, max 34ch:
     - fr: « Une IA vous a montré 2046. Vos souvenirs s'effacent déjà : venez les sauver. »
     - en: "An AI showed you 2046. Your memories are already fading: come and save them."
     - ar: « أرتك آلةُ ذكاءٍ اصطناعي عام 2046. ذكرياتك بدأت تتلاشى: تعال لتنقذها. »
  4. the glass capsule (summary + the **one** blue button "Entrer dans le musée");
  5. the trust line (caption, Steel);
  6. the "Visite guidée" outline button.

  The capsule moves from the end column into the start column, so the end column belongs to the Earth and the hands only.
- **End column, the "hands composition":** a box `.d1-hands`, `aspect-ratio: 3/4`, `height: min(88svh, 860px)`, centred. Inside it, stacked absolutely:

| Layer | Position in the box | Size | Notes |
|---|---|---|---|
| bronze light (`d1-stage-light`) | centre (50%, 50%) | 120% of box width | behind everything |
| robot hand `<img>` | `left: 50%`, `top: 0` | width 46% | `translate(-56%, -14%)`; fingertip lands ~8% above the Earth |
| Earth (`GlobeSlot id="home"`) | centre (50%, 52%) | width 72%, square | the existing globe, bigger |
| human hand `<img>` | `left: 50%`, `bottom: 0` | width 46% | `translate(-44%, 12%)`; fingertip lands ~8% below the Earth |
| two floating glass cards (DESIGN1 §6.15) | robot side: `top: 18%; inset-inline-start: -6%`; human side: `bottom: 16%; inset-inline-end: -4%` | 240px | ARCHIVE card next to the human hand, SOUVENIR DU FUTUR card next to the robot hand |

The fingertips point at the Earth's centre line. The two hands are slightly off-axis (−56% / −44%), like a diagonal, not a mirror.

### 2.2 Phone (< 1024px)

- One column, in this order:
  1. eyebrow and h1;
  2. story line;
  3. capsule with the blue button (still on the first screen at 375×812);
  4. the hands composition, at width `min(100vw - 40px, 420px)`, aspect 3/4;
  5. trust line and "Visite guidée".
- The floating cards are hidden (they already are).

### 2.3 Arabic

- The grid follows `dir="rtl"` through logical properties only.
- The hands are **not** mirrored: up and down stay up and down.
- The floating cards use `inset-inline-*`, so they swap sides on their own.

---

## 3. Motion (one motion at a time, DESIGN1 §7)

### 3.1 Arrival (once, after the intro screen)

| t (ms) | What happens | Easing |
|---|---|---|
| 0 | Earth fades in 0 → 1 over 600 | `cubic-bezier(.2,.8,.2,1)` |
| 300 | robot hand slides from `translateY(-18%)`, opacity 0, to its place over 1200 | `cubic-bezier(.65,0,.2,1)` |
| 300 | human hand slides from `translateY(18%)`, opacity 0, to its place over 1200 | the same |
| 1500 | the "spark": a 1px Porcelain vertical line appears in each gap between a fingertip and the Earth, grows from 0 to the full gap over 400, then fades over 600 | `cubic-bezier(.2,.8,.2,1)` |
| 1500 | the bronze light behind the Earth goes from opacity .6 to 1, then back to .8 over 1000 | `ease-in-out` |

### 3.2 Idle

- Each hand floats on its own sine: amplitude 6px, period 7s for the robot and 8s for the human, opposite phases. They never touch the Earth.
- The Earth keeps its current rotation.

### 3.3 Pointer (desktop and fine pointer only)

With `x = clientX/innerWidth − .5` and `y = clientY/innerHeight − .5`:
- robot hand: `translate(x·−14px, y·−10px)`;
- human hand: `translate(x·14px, y·10px)`;
- Earth: `translate(x·6px, y·4px)`.

Apply it with one `requestAnimationFrame` loop that lerps at `0.08` per frame. Stop the loop when the stage is out of view (`IntersectionObserver`).

### 3.4 Focus on the blue button

When the button is hovered or focused, both hands move 10px closer to the Earth over 400ms (`cubic-bezier(.2,.8,.2,1)`), and the bronze light goes to opacity 1. They return on leave. This is the only response to the button.

### 3.5 Implementation

- CSS transforms on the `<img>` wrappers only.
- No layout properties animated.
- No WebGL for the hands: they are images over and under the existing globe canvas.

---

## 4. Accessibility and quality (mandatory)

- **Decorative images:** both hands get `alt=""` and `aria-hidden`. The composition's meaning is spoken once, through a visually hidden sentence inside the stage:
  - fr: « Une main de robot et une main humaine entourent la Terre, sans la toucher. »
  - en: "A robot hand and a human hand surround the Earth, without touching it."
  - ar: « يدُ روبوت ويدُ إنسان تحيطان بالأرض دون أن تلمساها. »

  `GlobeSlot`'s existing `label` stays.
- **`prefers-reduced-motion: reduce`:** no arrival slide, no float, no parallax, no spark. Everything appears in place with a 150ms fade.
- **Weak devices** (the project's quality level 0, or `navigator.hardwareConcurrency <= 4`):
  - no parallax and no float;
  - the hands load at their own 600px-wide version (`hand-*-600.webp`) through `srcSet`.
- **Loading:**
  - the hands use `fetchPriority="high"` and `decoding="async"`, and are not lazy (they are the stage picture, DESIGN1 §8);
  - `width` and `height` are set, so there is no layout shift.
- **Contrast:** text never sits over a hand. The start column and the composition do not overlap at any width from 320px to 1920px.
- **A+ at 130%:** nothing is clipped; the hands composition may shrink, the text may not.
- **The journey:** the existing "Entrer dans le musée" journey (the Earth flying into the 2046 hall) must still work. The hands fade out over 300ms as soon as the journey starts, before the Earth moves.

---

## 5. Acceptance checklist

- [ ] On first screen at 1440×900 the Earth and both hands are fully visible, the fingertips point at the Earth, and neither touches it.
- [ ] The two hands look like one photograph: same light from the left, same bronze tone, no visible black rectangle around them.
- [ ] The arrival plays once, in the order of §3.1, and the idle float never makes a hand touch the Earth.
- [ ] Only one blue button on the screen. No new colour, no shadow, no glass on glass.
- [ ] The new texts exist in FR, AR and EN, Arabic is right to left, and the hands are not mirrored.
- [ ] Reduced motion, weak devices, keyboard (Tab reaches the button; its focus moves the hands), and screen reader (one sentence for the composition) all behave as in §4.
- [ ] At 375×812 the blue button is on the first screen.
- [ ] The Earth-to-hall journey still works.
- [ ] `npm run build` and `npm run lint` pass.
- [ ] Checked in the browser in FR, AR and EN, on phone and desktop, with screenshots.
