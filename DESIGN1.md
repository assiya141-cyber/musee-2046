# DESIGN1.md — The dark gallery · Musée 2046

> **In one sentence:** illuminated pieces suspended in a near-black gallery, with real glass panels floating above them.
>
> **This is the design reference of the whole site.** It replaces `DESIGN.md` (kept for history only).
> Source of truth in code: `src/app/globals.css` (tokens in `@theme`, utilities in `@utility`).
>
> - **Base:** Apple's style (the Apple Watch product page): its colours, type scale, radii and rhythm, improved for accessibility and Arabic.
> - **Glass:** from Halo (liquid glass with real refraction).
> - **Small touches:** from Superhuman (cards floating over the picture, one colour for every link) and Superpower (a reassurance line under the main button).

---

## 1. The five principles

1. **The piece is the star.** The background is almost black; everything on show (a 3D piece, a picture, a number) is lit and isolated. Text serves the piece and never competes with it.
2. **Depth comes from surfaces, not shadows.** No shadows lift cards. Depth comes from the step between surfaces (`#000` → `#111` → `#1d1d1f`) and from large corners (28px).
3. **Colour means something, or it does not appear.** The interface is monochrome (black, grey, porcelain). Blue is for the action, orange for the future, red and green only inside numbers.
4. **Glass is for the floating layer only.** Panels that float above the scene (header, piece card, tour controls, Time Lens, timeline) are Halo glass. Ordinary content sits on an opaque surface.
5. **Accessible to everyone before beautiful.** Every text colour reaches at least 4.5:1, every glass has an opaque fallback, every motion has a still alternative, every 3D scene has a text equivalent.

---

## 2. Colours

### 2.1 Surfaces (deepest to highest)
| Name | Value | Role |
|---|---|---|
| Gallery Black | `#000000` | Hero background, the pieces' stage, black media cards |
| Charcoal Stage | `#111111` | Dark section bands, comparison modules, the opaque header |
| Ink Surface | `#1d1d1f` | Highest opaque surface: the glass fallback, cards inside charcoal bands |
| Control Charcoal | `#333336` | Fill of small controls (capsules, filled secondary buttons) |

### 2.2 Text
| Name | Value | On `#000` | On `#111` | Use |
|---|---|---|---|---|
| Porcelain | `#f5f5f7` | 19.3:1 | 17.3:1 | Main text and headings |
| Steel | `#86868b` | 5.8:1 | 5.2:1 | Secondary text, captions, metadata (4.65:1 on `#1d1d1f`; **never** on `#333336`: only 3.5:1) |
| Graphite | `#6e6e73` | 4.1:1 | — | **Borders and dividers only** (≥ 3:1). Never for text |

> **Improvement on Apple:** Apple uses Graphite for helper text. Not here: 4.1:1 on black is below the 4.5:1 that text needs.

### 2.3 Signal colours (one job each)
| Name | Value | Its only job | Contrast |
|---|---|---|---|
| Apple Blue | `#0071e3` | Fill of the main button ("Enter the museum", "Start the tour") | white on it: 4.7:1 |
| Sky Link | `#2997ff` | Links inside text, and the focus ring | 7:1 on `#000` |
| Signal Orange | `#ff791b` | Text of the "Souvenir du futur" tag and everything 2026–2046 | 6.5:1 on Burnt Wash |
| Burnt Wash | `#311400` | Background of the future tag | — |
| Pulse Red | `#ff3037` | A number inside a metric tile only (e.g. people affected) | 5.7:1 on `#000` |
| Vital Green | `#00d959` | A positive number inside a metric tile only (e.g. energy, lives saved) | 11:1 on `#000` |

> **Improvement on Apple:** Apple's link blue (`#0066cc`) is only 3.8:1 on black. On dark backgrounds we use `#2997ff`, which is also what Apple uses in its dark mode.

### 2.4 Bronze (the colour of the pieces, not of the interface)
| Name | Value | Role |
|---|---|---|
| Bronze Light | `#c99a5b` | Light on the pieces in the 3D scenes, metal frames, the glowing edges of pieces |

Bronze is **never used for text or buttons**. It is light falling on objects, as on the bronze watch in Apple's photography.

### 2.5 Archive and future (a fixed rule)
- **ARCHIVE (2006–2026):** tag with a thin `Graphite` border and `Porcelain` text, no background. Factual and calm.
- **SOUVENIR DU FUTUR (2026–2046):** `Signal Orange` on `Burnt Wash`, which is Apple's "Availability Badge" (a future release). Same meaning, which is why we chose it.
- Colour is never the only signal: the word is always written.

---

## 3. Typography

### 3.1 Families
> **Decided by the team (December 2026):** headings in **Syne**, text in **Manrope**, Arabic in **Tajawal**. Do not change these faces without the team's agreement.

| Use | Latin | Arabic | Why |
|---|---|---|---|
| Display and headings (h1, h2, h3, card titles, big numbers, the logo) | **Syne** 600 | **Tajawal** 700 | Wide and geometric: clearly the voice of a museum of the future |
| Text and interface (paragraphs, buttons, labels, tags, header links) | **Manrope** 400 / 600 | **Tajawal** 400 / 500 | Modern and very readable on small screens |
| Numbers in tiles | Syne with `font-variant-numeric: tabular-nums` | the same figures | Numbers do not jump when they change (counter, timeline) |

- **In code:** loaded with `next/font/google` in `src/app/[lang]/layout.tsx` (`--font-syne`, `--font-manrope`, `--font-tajawal`, on `<html>`); used through the CSS variables of `globals.css`: `--font-display` (headings) and `--font-sans` (text). In Arabic both point to Tajawal. On the homepage (`d1.css`): `--d1-font-display` and `--d1-font`.
- The old names `--font-inter`, `--font-plex-arabic` and `--font-space-grotesk` still exist (the 3D scenes read them): they point to Manrope, Tajawal and Syne.
- `h1`, `h2`, `h3` take the heading face by default (base layer of `globals.css`); a class on the heading (e.g. `type-card-title`, `d1-strong`) still decides.
- Small labels (`body-strong`, `caption`) stay in Manrope, even when they are headings.
- No fourth family. No decorative face.

### 3.2 Scale (Apple's, with a phone size)
| Role | Weight | Desktop | Phone | Line height | Tracking (Latin only) | Use |
|---|---|---|---|---|---|---|
| hero-display | 600 | 80px | 48px | 1.05 | -0.015em | The main statement ("Museum 2046") |
| feature-display | 600 | 64px | 40px | 1.06 | -0.009em | Hall titles, closing statements |
| section-heading | 600 | 56px | 36px | 1.07 | -0.005em | Section headings |
| metric-display | 600 | 48px | 40px | 1.00 | -0.003em | Big numbers (30 pieces, 2046) |
| card-heading | 600 | 28px | 24px | 1.14 | 0.007em | A piece card's title |
| feature-label | 600 | 17px | 17px | 1.24 | -0.022em | Small headings inside cards |
| lead | 400 | 21px | 19px | 1.38 | -0.012em | Introductions under headings |
| body | 400 | 17px | 17px | 1.47 | -0.022em | Every paragraph |
| body-strong | 600 | 14px | 14px | 1.29 | -0.016em | Labels, metadata |
| caption | 400 | 12px | 12px | 1.33 | -0.01em | Tags, small notes, header links |

**Rules:**
- Sizes move smoothly between phone and desktop: `clamp(48px, 4vw + 1.5rem, 80px)` and so on.
- **No paragraph smaller than 17px.** 12px is for tags and short labels only.
- **Arabic:** tracking is always zero, line height is +0.15 to +0.2 above the Latin value (e.g. body = 1.7), and there is no uppercase.
- **Improvement on Apple:** the A+ text size (115% and 130%) must work: every size is in `rem`, and no text is ever clipped when enlarged.

---

## 4. Spacing and shapes

### 4.1 Spacing (4px base, from Apple)
`4 · 8 · 12 · 16 · 20 · 24 · 28 · 32 · 40 · 48 · 52 · 76 · 80 · 120 · 144 · 208`

| Use | Value |
|---|---|
| Between small elements | 4–8px |
| Padding of a metric tile | 16–24px |
| Padding of a media card | 28–40px |
| Between neighbouring cards | 24px |
| Between big sections | 120px desktop / 76px phone |
| Above and below the main statement | 144–208px |
| Content max-width | 1200px; a paragraph line is at most 65 characters |

### 4.2 Corners
| Element | Radius |
|---|---|
| Media cards, comparison modules, the piece card | 28px |
| Floating capsules (tour controls, summary) | 36px |
| Buttons, inputs, selects | 9999px (pill) |
| Framed links (on focus) | 10px |
| Tags (ARCHIVE / FUTUR) | 5px |
| Time Lens | full circle |

No 8px or 12px corners on cards.

### 4.3 Elevation
- **No shadows.**
- The only separator allowed: a 1px top line in `rgba(245,245,247,.12)`, drawn as an inset shadow at the top of a card.
- Glass has its own sheen (section 5) and no outer shadow either.

---

## 5. Glass (from Halo)

### 5.1 Where it is used
For the floating layer only:
- the header (local bar);
- the piece card (440px);
- the guided tour controls;
- the summary capsule on the stage;
- the Time Lens;
- the timeline;
- pop-up menus.

Never glass on glass. Never glass on ordinary content sections.

### 5.2 Recipe
```css
.glass {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 28px;
  backdrop-filter: blur(20px) saturate(1.5) brightness(1.03);
  /* Halo's rim sheen, no outer shadow */
  box-shadow:
    inset 0 1px 1px rgba(255, 255, 255, 0.35),
    inset 0 -2px 6px rgba(255, 255, 255, 0.08),
    0 0 0 1px rgba(255, 255, 255, 0.12);
}
```
Glass that carries text gets a dark veil underneath (`rgba(17,17,17,.72)`, or `.86` for the sticky bar) so the text stays 4.5:1 over any light.

### 5.3 Real refraction (progressive enhancement)
- **Chrome and Edge only:** an SVG displacement map is added to `backdrop-filter`, as Halo does.
- **How the filter is built:**
  - a PNG the size of the element, brought in with `feImage`;
  - three `feDisplacementMap`, one per colour channel (red / green / blue), at slightly different strengths: 1.05×, 1×, 0.95×;
  - the channels are split with `feColorMatrix` and recombined with `feBlend mode="screen"`.
- **Strength:**
  - 30–45 for small elements (buttons, tags);
  - 60–70 for cards;
  - 90–110 for the Time Lens (already done in WebGL in the halls).
- **In other browsers:** the plain `blur(20px)` stays. Nothing refracts, nothing breaks.
- Refraction only shows over something lit (a piece, the sky, a picture). Over pure black it is invisible, so we do not add it there.

### 5.4 Accessibility fallbacks (mandatory)
| Preference | What happens |
|---|---|
| `prefers-reduced-transparency: reduce` | Glass becomes opaque `#1d1d1f`, no blur, no refraction |
| `prefers-contrast: more` | Glass is opaque, the border becomes a 1px `Steel` line |
| Weak device (quality level 0) | No refraction, 12px blur only |
| Text inside glass | Always `Porcelain` or `Steel`, on a veil dark enough to stay 4.5:1 over anything lit |

---

## 6. Components

### 6.1 Global bar
- 44px high, `#111111`.
- The museum's mark at the start (the round badge `MuseumBadge`, 56px, alone, with the accessible name "Musée 2046 – accueil"), links in `caption` (12px) at 80% Porcelain, languages FR · AR · EN at the end.
- It scrolls away.

### 6.2 Local bar
- 52px high, under the global bar, **sticky**, glass on a `.86` veil, 1px hairline at the bottom.
- The page or museum name at the start (21px / 600), the common tools at the end: memories counter, guided tour (G), accessible version, A+.
- In a hall: the hall's name, then "piece 3 of 6".

### 6.3 Main button (Apple Blue pill)
- `#0071e3` fill, white text 17px / 400, pill corners, 12px × 22px padding.
- Hover `#0077ed`, active `#006edb`.
- **One blue button per screen.**
- Under it, when useful, a reassurance line in `caption` / `Steel` (from Superpower): "Free · No account · Works with a keyboard · Accessible version".

### 6.4 Secondary button (white outline pill)
- Transparent, 1px border and `Porcelain` text, pill corners, 16px horizontal padding.
- On hover it fills with Porcelain and its text turns black.
- Use: "Guided tour", "Accessible version", "See in 2046".

### 6.5 Link inside text
- `Sky Link` (`#2997ff`), underlined on hover only.
- One colour for every link on the site (Superhuman's rule), so the visitor always knows what can be clicked.

### 6.6 The stage (hero)
- Full-width `Gallery Black`.
- One big, isolated 3D object (the Earth) on the end side, with warm bronze light from one side.
- The `hero-display` statement at the foot of the start side; "2046" in Signal Orange.
- A glass summary capsule on the other side, e.g. "30 pieces · 5 halls · 2006 → 2046", with the blue button.
- No frame, no shadow around the stage.

### 6.7 Black media card
- `#000` fill, 28px corners, no shadow, on a `#111` band.
- The piece (picture or 3D) and the text side by side on desktop, stacked on a phone.
- Use: each hall on the homepage, each major piece's story.

### 6.8 Metric tile
- `#000` (or `#111` on a black band), 28px corners, 16–24px padding.
- The number in `metric-display` / Porcelain, the label in `body-strong` / Steel.
- Red, green and orange colour the number only, and only when the number carries that meaning.
- Four per row on desktop, two on a phone.

### 6.9 Comparison module: before · today · 2046
- `#111`, 28px corners.
- A `section-heading` statement, then three black tiles.
- The third ("In 2046") carries the orange future tag.

### 6.10 Piece card (glass)
- 440px wide on the end side on desktop; rises from the bottom on a phone.
- Content in this order:
  1. top line: year · field · place, in `caption` / `Steel`;
  2. the tag: ARCHIVE or SOUVENIR DU FUTUR;
  3. the title in `card-heading`;
  4. a 16:9 picture with 20px corners;
  5. the story in `body`;
  6. "Why it matters";
  7. secondary buttons: listen, see in 2046, close;
  8. the source at the end.
- `role="dialog"`. Esc closes it and focus returns to the piece.

### 6.11 Floating capsule (utility capsule)
- `#333336` opaque, or glass; 36px corners.
- Text in `body-strong` / **Porcelain only** (Steel on `#333336` is not enough), the blue button attached at its end.
- Use: guided tour controls (previous, play, next), the stage summary.

### 6.12 Pill select
- `rgba(255,255,255,.04)` fill, 1px `Graphite` border, `Porcelain` text, pill corners.
- Padding: 24px at the start, 45px at the end (room for the arrow).

### 6.13 Tags
| Tag | Background | Text | Border |
|---|---|---|---|
| ARCHIVE | none | `Porcelain` | 1px `Graphite` |
| SOUVENIR DU FUTUR | `Burnt Wash` | `Signal Orange` | none |

- Size: `caption` 12px / 600, padding 4px × 6px, corners 5px.

### 6.14 Time Lens (from Halo)
- A 160px glass disc with refraction and a slight colour fringe, rendered in WebGL in the halls.
- Under it, its caption in a glass capsule.
- **Alternatives:** moved with the arrow keys; every piece also has a "See in 2046" button. It does not appear with `prefers-reduced-motion` or on weak devices.

### 6.15 Cards floating over the picture (from Superhuman)
- Around the Earth on the stage: two small glass cards, about 240px wide.
- Each card: tag, year, piece name. One ARCHIVE, one SOUVENIR DU FUTUR.
- The ARCHIVE card sits **above** the Earth (start side), the SOUVENIR DU FUTUR card **below** it (end side): past on top, future underneath. They are in the page's flow, so they never cover the Earth or each other, on every screen size (phone included).
- **Goal:** the story (past and future) is understood at first glance.

### 6.16 Timeline
- A glass capsule at the bottom of the screen, 36px corners.
- Years in `caption`, the thumb a Porcelain circle.
- The 2026–2046 part of the track in `Signal Orange`, the part before in `Steel`.
- `role="slider"` with `aria-valuetext` (the year and the era's name).

---

## 7. Motion

| Motion | Duration | Curve |
|---|---|---|
| Small interaction (hover, press) | 200ms | `cubic-bezier(.25,.1,.25,1)` |
| A card or panel appearing | 400ms | `cubic-bezier(.2,.8,.2,1)` |
| Camera moving between pieces | 1200ms | `cubic-bezier(.65,0,.2,1)` |
| Arrival on scroll | 600ms, 24px rise with a fade | `cubic-bezier(.2,.8,.2,1)` |

- One motion at a time. No bounce, no decorative spin.
- `prefers-reduced-motion: reduce`: transitions are instant or a simple 150ms fade, the camera jumps instead of flying, pieces do not turn.

---

## 8. Pictures and pieces
- **Pieces first:** isolated 3D pieces or pictures on black, warm bronze light from one side, edges melting into the black with no frame.
- **Formats:** WebP or AVIF, at most 1600px wide, lazy-loaded except the stage picture.
- **Alt text:** describes the picture; empty only if the picture is decorative.
- **Icons:** thin single-colour line icons, 16–20px, in `Porcelain` or `Steel`.

---

## 9. Accessibility (higher than Apple)
- **Contrast:** every text ≥ 4.5:1, every border or control ≥ 3:1. The tables above give the ratios.
- **Focus:** a 2px `Sky Link` ring with a 2px black gap, always visible with the keyboard.
- **Keyboard:** everything works with it. G starts the tour, Esc closes panels, the arrows move the lens and the timeline.
- **Screen readers:**
  - every page has `<main id="contenu">` and a single `h1`;
  - every 3D piece has an equivalent button in the page;
  - important announcements go through `aria-live`.
- **Text size:** A+ (115% and 130%) with no clipping.
- **The accessible version `/simple`:** all the content with no 3D and no glass, on `#000` and `#111`.
- **Languages:** FR, AR, EN. Arabic is right-to-left, uses logical properties only (`ms-`, `pe-`, `start-`, `end-`), and arrows flip.
- **Weak devices:** three automatic quality levels: full refraction, then blur only, then an opaque surface.

---

## 10. Do / Don't

### Do
- Make the piece the biggest thing on screen, and the text calmer than it.
- Use `#000` → `#111` → `#1d1d1f` for depth, and 28px corners for big cards.
- One blue button per screen; every link in `#2997ff`.
- Orange = the future, everywhere, without exception.
- Glass for the floating layer, always with its opaque fallback.
- Big sizes at weight 600 with tight line height (1.05–1.07).

### Don't
- No shadows to lift cards.
- No `#0066cc` and no `Graphite` for text on a dark background: not enough contrast.
- No red, green or orange in decorative gradients.
- No 700–900 weights for big headings.
- No negative tracking and no uppercase in Arabic.
- No glass on glass, no glass without a fallback.
- No copying Apple's pages: we take the principle (an illuminated piece in a dark gallery), not their layouts, pictures or typeface.

---

## 11. Tokens

### 11.1 In `globals.css` (`@theme`)
| Token | Value | Tailwind class examples |
|---|---|---|
| `--color-gallery-black` | `#000000` | `bg-gallery-black` |
| `--color-charcoal-stage` | `#111111` | `bg-charcoal-stage` |
| `--color-ink-surface` | `#1d1d1f` | `bg-ink-surface` |
| `--color-control-charcoal` | `#333336` | `bg-control-charcoal` |
| `--color-porcelain` | `#f5f5f7` | `text-porcelain` |
| `--color-steel` | `#86868b` | `text-steel` |
| `--color-graphite` | `#6e6e73` | `border-graphite` |
| `--color-apple-blue` | `#0071e3` | `bg-apple-blue` |
| `--color-sky-link` | `#2997ff` | `text-sky-link` |
| `--color-signal-orange` | `#ff791b` | `text-signal-orange` |
| `--color-burnt-wash` | `#311400` | `bg-burnt-wash` |
| `--color-pulse-red` | `#ff3037` | `text-pulse-red` |
| `--color-vital-green` | `#00d959` | `text-vital-green` |
| `--color-bronze-light` | `#c99a5b` | 3D scenes only |

The older token names (`night`, `abyss`, `teal`, `ivory`, `gold`, `muted`…) still exist so that every page keeps working, but they now **point to the DESIGN1 values** (e.g. `ivory` → Porcelain, `gold` → Porcelain for text and Graphite for lines, `night` → `#000`). New code uses the DESIGN1 names above.

### 11.2 Utilities
| Need | Class |
|---|---|
| Type scale | `type-hero`, `type-section`, `type-hall-title`, `type-lead`, `type-body`, `type-small`, `type-card-title`, `type-ui`, `type-overline`… (headings in Syne, text in Manrope, Arabic in Tajawal, on the scale of §3.2) |
| Main button | `btn-gold` (now the Apple Blue pill; the old name is kept) |
| Secondary button | `btn-outline` |
| Glass | `glass` (floating layer), `glass-panel` (menus) |
| Opaque card | `glass-card` (now a `#111` card, 28px corners) |
| Tags | `piece-tag` with `data-kind="archive"` / `"futur"` |
| Homepage blocks | `d1-*` classes in `src/components/d1/d1.css` |

### 11.3 CSS reference values
```css
--glass-fill: rgba(255, 255, 255, 0.06);
--glass-rim:
  inset 0 1px 1px rgba(255, 255, 255, 0.35),
  inset 0 -2px 6px rgba(255, 255, 255, 0.08),
  0 0 0 1px rgba(255, 255, 255, 0.12);
--hairline: rgba(245, 245, 247, 0.12);
--ease-ui: cubic-bezier(.25, .1, .25, 1);
--ease-arrive: cubic-bezier(.2, .8, .2, 1);
--ease-camera: cubic-bezier(.65, 0, .2, 1);
```

---

## 12. What came from each reference
| Reference | Taken | Left out |
|---|---|---|
| **Apple (the base)** | Black, charcoal and porcelain; the full type scale; 28px corners; capsules; metric tiles; the comparison module; blue for the action; orange for the future | SF Pro; the link blue `#0066cc` on dark; Graphite text; white merchandising panels |
| **Halo** | Glass with real refraction and colour fringe; the rim sheen; the Time Lens | Pastel colours; Schibsted Grotesk; black buttons |
| **Superhuman** | Glass cards floating over the picture; one colour for every link; paragraphs aligned to the start | The light background; violet and lilac; the maroon footer |
| **Superpower** | The reassurance line under the main button | The white background; coral orange; the flat design |
