# Record themes: the contract for theme builders

Each record in the crate switches on the theme with the same id. A theme lives in one folder,
`src/theme/themes/<id>/`. Its `manifest.js` is in the page's first download; everything else loads only when the
record is picked (from the press on its control). Every record's sleeve is its real cover image, supplied by the
owner, in `src/assets/BG` (imported by `src/data/records.js`, which is not yours). The eight
ids, in crate order:

| id | Pill name | Trace now | Trace to set (THEMES.md) | Libraries besides anime.js and Bklit (THEMES.md) |
|---|---|---|---|---|
| `happiness` | Happiness | area | area | Watermelon UI, Kokonut UI |
| `missin-you-crazy` | Missin' you crazy | area | line | Motion Primitives, Watermelon UI |
| `hip-hop-mix` | Hip-hop mix | area | bars | Kokonut UI, Watermelon UI |
| `doomsday` | Doomsday | steps | steps | Motion Primitives, Kokonut UI |
| `di-sunog` | Di Sunog | area | area | Motion Primitives, Kokonut UI |
| `corduroy-dreams` | Corduroy Dreams | line | line | Motion Primitives, Watermelon UI |
| `kapanganakan` | Kapanganakan | steps | steps | Motion Primitives, Kokonut UI |
| `mad-technology` | Mad Technology | bars | bars | Watermelon UI, Kokonut UI |

The first three folders carry today's look (their tokens moved here from the old `themeConfig.js`; their sleeves
stay in `src/assets/BG`). The other five are scaffold placeholders: the default tokens with their own accent, label
and band colours, no webfont and a one-gradient Backdrop. Overwrite them. Their covers are in `src/assets/BG`
(`doomsday.webp`, `di-sunog.webp`, `corduroy-dreams.webp`, `kapanganakan.webp`, `mad-technology.webp`).

That was the starting point of the eight-theme round. All eight folders now hold finished themes, and every theme
draws the trace in the "Trace to set" column; section 8 describes each one.

Every theme animates its art with anime.js, draws its trace variant (Bklit), and visibly uses the two other libraries
in the last column, in its Backdrop, BandLayer or slots. The check counts a library as used when the theme imports
from `src/vendor/<library>/` (`kokonut`, `motion-primitives`, `watermelon`) or has an adapted file in its own
`vendor/` whose header names the library (section 2), and anime.js when a file has a named import from `animejs`.

## 1. What a folder holds

```text
src/theme/themes/<id>/
  manifest.js       required. Plain data, in the page's first download (themeConfig.js imports it)
  theme-<id>.js     required. The lazy entry (src/theme/registry.js imports it)
  theme-<id>.css    required. Every rule of the theme
  Backdrop.jsx      required. The page background
  BandLayer.jsx     optional. Art inside the Side B band, behind its content
  vendor/*.jsx      optional. Library components adapted for this theme (vendor/*.css too)
  *.js, *.jsx       optional. Private helpers
```

Keep the file names: the build names the chunk after the entry (`assets/theme-<id>-<hash>.js` and `.css`) and the
checks find the theme by that name.

### manifest.js

```js
export default {
  id: 'doomsday',                 // the folder name and the record id; never change it
  name: 'Doomsday',               // the "Theme / ..." pill text; keep it
  themeColor: '#F4F1EA',          // browser chrome colour (meta theme-color), usually the theme's --bg
  fonts: {                        // or null for no webfont
    href: 'https://fonts.googleapis.com/css2?family=Family:wght@700&display=swap',
    faces: ["700 1em 'Family'"],  // every weight the CSS uses
  },
  sleeve: { paper: '#....', ink: '#....', accent: '#....', label: '#....', labelInk: '#....' },
  levels: { variant: 'steps' },   // 'area' | 'line' | 'steps' | 'bars'
}
```

- Plain data only: no imports, no browser globals. Node imports it too (the build checks).
- Sleeve pairs: `ink` on `paper` at least 4.5:1, `labelInk` on `label` at least 4.5:1, `accent` on `paper` at least
  3:1. `records.js` gives the record its `label` and `labelInk` (the disc label, drawn today) and `sleeve` from
  here; `paper`, `ink` and `accent` are for the record stack's sleeves, which the stack round draws.
- `fonts`: one Google Fonts css2 URL with `display=swap` for one family, and `faces` written as
  `"<weight> 1em 'Family'"`, one per weight the CSS uses. From the press on the record, `src/theme/loadTheme.js`
  adds `<link rel="stylesheet" data-theme-font="<id>">` and loads `faces`; once the theme's code is in, the wave
  waits for them up to 700 ms (1500 ms on the lite profile), and a later font swaps in. No font is fetched on data
  saver or 2G. No font files in the repo. The font rules are under "Heading font" below.
- `levels.variant` picks how the turntable screen draws the loudness trace (section 4); set the one in the table
  above.

### theme-<id>.js

```js
import './theme-doomsday.css'
import DeckArt from './DeckArt.jsx'

export { default as Backdrop } from './Backdrop.jsx'     // required
export { default as BandLayer } from './BandLayer.jsx'   // optional
export const slots = { deck: DeckArt }                   // optional: any of deck, screen, bandTitle
```

No top-level side effects: no `window` or `document` at module scope.

### theme-<id>.css

1. **One token block**, `html[data-theme='<id>'] { color-scheme: light | dark; ... }`, that declares every token
   below. Besides these, only private `--<id>-*` variables, and the site's `--base-layer` switch if the theme brings
   back the default print (see "Backdrop.jsx and BandLayer.jsx"). `color-scheme` matches the theme's own page: light
   for a light page, dark for a dark one; no shared rule puts a record theme in a colour-scheme group.
   - `--bg --surface --field --ink --text --muted --line --line-strong`
   - `--accent --accent-fill --on-accent --btn-bg --btn-text --focus --shadow`
   - `--head-font --head-weight --head-weight-sub --head-tracking --head-leading`
   - `--panel-a --panel-b --panel-c --thumb-bg --device --img-filter`
   - `--vinyl-a --vinyl-b --label --label-ink`
   - `--band-bg --band-ink --band-muted --band-accent --band-line`
   - `--plinth --plinth-edge --plinth-ink --plinth-muted --plinth-accent --plinth-line`
   - `--deck-accent --deck-on-accent --screen-bg --screen-ink --screen-muted --screen-accent`
   - `--spin --ease --reveal-shift --reveal-time`

   The trace colours (`--chart-*`) follow the screen tokens. The timing tokens `--t-tap`, `--t-move`, `--t-open` and
   `--t-wave` derive from `--reveal-time` and `--ease`; never declare `--t-*` or `--stagger`.
2. **Scoping.** Every other selector starts with a compound that holds `html` and `[data-theme='<id>']`, for example
   `html[data-theme='doomsday'] .doomsday-dot`. Loaded theme CSS stays in the page after another theme takes over;
   the scoping keeps it inert.
3. **Every CSS `animation` (keyframes) sits behind all three gates**, the first compound of its rule's selector
   holding them (section 3):
   `@media (prefers-reduced-motion: no-preference) { html[data-performance='full'][data-theme='<id>'][data-theme-phase='settled'] ... }`.
   Add `[data-playing='true']` where the art should rest while the record is paused. It animates only the theme's
   own `<id>-*` keyframes. Direct responses to a press or hover are transitions timed by the tokens, not animations.
4. **Names** (section 5).
5. **Forbidden:** `:root`, `!important`, `@import`; `url()` or `image-set()` to a file (hand-written `data:` SVG up to
   2 kB is fine); declaring `--t-*` or `--stagger`; `view-transition-name`, `view-transition-class` and
   `::view-transition` rules; transitions on colours or backgrounds (the wave is the transition), on filters or on
   layout properties; `filter`, `backdrop-filter` or blur in keyframes; `background-attachment: fixed`;
   `position: fixed`; animating layout properties; Tailwind utility classes and at-rules (`@apply`, `@tailwind`,
   `@utility`; Tailwind does not read this folder).
6. Rules that change the layout of site components (font-size, grid, display) only to fit the theme font, where the
   checks measure it (the H1 at 360 px, the header at 320 px). The hip-hop-mix sleeve-art title rule is the
   precedent. The check lists every such rule as a note.

### Heading font

- One Google Fonts family, at most 2 static weights or one variable `wght` range, by stylesheet link (the manifest's
  `fonts`), under the OFL. No `&text=` subsetting: headings carry any site text. It must cover Latin-1 and
  ’ “ ” – —, so "Missin' you crazy" and the site's names render in one face.
- Headings only: set `--head-font`, `--head-weight`, `--head-weight-sub`, `--head-tracking`, `--head-leading`. Body
  (`--font-body`) and mono (`--font-mono`) never change.
- A size-adjusted fallback face in `theme-<id>.css`, listed right after the family, so a late font barely moves the
  headings:

  ```css
  @font-face {
    font-family: '<id>-fallback';
    src: local('Arial');
    size-adjust: X%;         /* width of a sample string in the webfont / in Arial, at 100px */
    ascent-override: A%;     /* (measureText() fontBoundingBoxAscent / size, in the webfont) / size-adjust */
    descent-override: D%;    /* (fontBoundingBoxDescent / size, in the webfont) / size-adjust */
    line-gap-override: 0%;
  }
  ```

  with `--head-font: 'Family', '<id>-fallback', <generic>;`. The base `Bricolage Fallback` in `src/index.css` is
  the same technique. Chrome multiplies `ascent-override`, `descent-override` and `line-gap-override` by
  `size-adjust`, so each override is the webfont's measured value divided by the size, then divided by `size-adjust`.
  For example, Instrument Serif measures an ascent of 0.99 and a descent of 0.31 of its size; at `size-adjust: 75%`
  that gives `ascent-override: 132%` and `descent-override: 41.3%`. Without the division the fallback's line box is
  off by the `size-adjust` factor (25% short at 75%).
- Fit: the H1 must not overflow at 360 px and the header (wordmark and three buttons) must fit at 320 px.

### Backdrop.jsx and BandLayer.jsx

- The root is `<div className="<id>-backdrop">` (or `<id>-band`), absolutely filling its host. The hosts are
  `div.theme-backdrop` (fixed behind the page, `z-index: -1`, the large viewport tall) and `div.theme-band-layer`
  (the first child of the Side B `.band`, `position: absolute; inset: 0; z-index: 0`). Both are `aria-hidden`, take
  no pointer events, clip their content and are hidden in print and forced colours.
- **The first frame renders synchronously:** static SVG or CSS markup, or a 2D canvas drawn in `useLayoutEffect`. No
  `lazy`, no Suspense, no dynamic `import()`, no `fetch`, no images (`<img>`, `<picture>`, `<video>`, SVG `<image>`),
  no WebGL or WebGPU. The component mounts inside the wave, so the wave reveals it. The one picture a theme may show
  is its own record's cover, imported from `src/assets/BG` and set as a CSS `background-image` on an element the theme
  renders (doomsday, corduroy-dreams and mad-technology do); never as `<img>` or SVG `<image>`, which the check still
  rejects. `src/theme/loadTheme.js` decodes the picked record's cover before the wave, within the font's wait.
- Sizes come from CSS, or from a ResizeObserver on your own element. Never add a `scroll` or `resize` listener on
  `window`.
- Nothing focusable (no `a`, `button`, `input`, `tabIndex`...), no new words or numbers, no `position: fixed`
  inside. Text is only an `aria-hidden` copy of a string the site already shows; numbers shown are real (elapsed
  time, measured levels).
- Every class name written in theme code (`className`, `classList.add`) starts with `<id>-`. Style site parts from
  `theme-<id>.css` instead of adding their classes.
- Never `Math.random()`, anywhere: use `mulberry32` (section 2) or anime.js's `createSeededRandom`, inside an
  effect if the numbers depend on the page.
- Write only to your own elements: never to `<html>` or `<body>` (attributes, classes, styles), and never import
  from another theme's folder.
- The band keeps `--band-bg`; band art on top of it must keep the band text at AA. The backdrop must keep the page
  text at AA (4.5:1 body text, 3:1 large text and UI parts).
- The default theme's own background layer (marked `data-base-layer`; it arrives with the stack round) is hidden
  under every record theme by `src/index.css`. A theme that wants it back writes
  `html[data-theme='<id>'] [data-base-layer] { display: <its display value>; }`.
  How the switch works: the default theme's background is design C's liner-note print. Its paper grain is the
  element `.site__print` and Side B's marks are `.band__print`; both are marked `data-base-layer` and take
  `display: var(--base-layer, block)`. The rest of the print (the crop and registration marks, the outlined catalogue
  word over each section, and the halftone) is drawn by the sections' `::before` and `::after` (`.section`, `.hero`,
  `.hero__visual`, `.sleeve-art` and `.band`), which take their display from `--base-layer` too. Under any record
  theme `src/index.css` sets `--base-layer: none` on `html` (with zero specificity), which hides all of it; print and
  forced colours hide it as well. So the opt-in rule above brings back only `.site__print` and `.band__print`. The
  section marks, catalogue words and halftone come back only if the theme also sets `--base-layer: block` in its token
  block on `html`, which brings back the whole print. `--base-layer` is the one unprefixed variable a theme may
  declare: it is the site's switch, not a theme global. No theme opts in today.
- Cost on the full profile: about 2 ms of main-thread work per frame on average at 4x CPU throttle; canvas
  devicePixelRatio at most 2 (1.5 on lite); about 20 independently animated elements at most (put a grid of dots in
  one path, or animate one CSS variable).
- If it throws, an error boundary shows nothing and the theme's colours still apply; the console error fails the
  checks.

A complete Backdrop (this code was run in the doomsday folder before the placeholder went back: the drift and the
beat ran on the full profile and nothing moved under reduced motion):

```jsx
import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { mulberry32 } from '../../seeded'

// Laid out once, at module scope, from a fixed seed: the same on every visit.
const random = mulberry32(7)
const DOTS = Array.from({ length: 12 }, () => ({ x: random() * 100, y: random() * 100, r: 1 + random() * 3 }))

export default function Backdrop() {
  const ref = useRef(null)
  const { ambient } = useThemeMotion()
  const { isPlaying, readTime } = useThemePlayback()

  // Idle motion: only while `ambient` is true. revert() stops it and puts the
  // elements back, so reduced motion, lite, a hidden tab and the next wave all
  // see the static first frame.
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const drift = animate(ref.current.querySelectorAll('.doomsday-dot'), {
      translateY: [0, -6],
      duration: 6000,
      ease: 'inOutSine',
      alternate: true,
      loop: true,
    })

    return () => drift.revert()
  }, [ambient])

  // Music-reactive: read the time in your own frame loop and write a CSS
  // variable; never put it in React state.
  useEffect(() => {
    if (!ambient || !isPlaying) {
      return undefined
    }

    const element = ref.current
    let frame = requestAnimationFrame(function tick() {
      element.style.setProperty('--doomsday-beat', ((readTime() % 2) / 2).toFixed(3))
      frame = requestAnimationFrame(tick)
    })

    return () => {
      cancelAnimationFrame(frame)
      element.style.removeProperty('--doomsday-beat')
    }
  }, [ambient, isPlaying, readTime])

  return (
    <div ref={ref} className="doomsday-backdrop">
      <svg className="doomsday-dots" viewBox="0 0 100 100" preserveAspectRatio="none">
        {DOTS.map((dot, index) => (
          <circle key={index} className="doomsday-dot" cx={dot.x} cy={dot.y} r={dot.r} />
        ))}
      </svg>
    </div>
  )
}
```

A BandLayer drawn from the record's measured loudness, a deck slot that follows the mouse, and their CSS (run the
same way):

```jsx
// BandLayer.jsx
import { LEVELS } from '../../../data/levels'

const { points } = LEVELS.doomsday
const BARS = points.map((value, index) => `M${index},40V${(40 - value * 30).toFixed(2)}`).join('')

export default function BandLayer() {
  return (
    <div className="doomsday-band">
      <svg className="doomsday-band__levels" viewBox="0 0 160 40" preserveAspectRatio="none">
        <path d={BARS} />
      </svg>
    </div>
  )
}
```

```jsx
// DeckArt.jsx, exported as slots.deck
import { useRef } from 'react'
import useThemeMotion from '../../useThemeMotion'
import useThemePointer from '../../useThemePointer'

export default function DeckArt() {
  const ref = useRef(null)
  const { pointer } = useThemeMotion()

  // Pointer effects: mouse and trackpad only. Write to a CSS variable.
  useThemePointer(({ x }) => {
    ref.current?.style.setProperty('--doomsday-lean', (x / window.innerWidth - 0.5).toFixed(3))
  }, pointer)

  return <div ref={ref} className="doomsday-deck-ring" />
}
```

```css
html[data-theme='doomsday'] .doomsday-dots { position: absolute; inset: 0; width: 100%; height: 100%; }
html[data-theme='doomsday'] .doomsday-dot { fill: var(--accent); opacity: calc(0.12 + var(--doomsday-beat, 0) * 0.1); }
html[data-theme='doomsday'] .doomsday-band { position: absolute; inset: 0; }
html[data-theme='doomsday'] .doomsday-band__levels {
  position: absolute; inset: auto 0 0; width: 100%; height: 40%;
  stroke: var(--band-accent); stroke-width: 0.6; opacity: 0.16;
}
html[data-theme='doomsday'] .doomsday-deck-ring {
  position: absolute; inset: 6%; border: 2px dashed var(--accent); border-radius: 50%; opacity: 0.35;
  translate: calc(var(--doomsday-lean, 0) * 16px) 0;
}

/* CSS ambient motion: all three gates, and only while the record plays. */
@media (prefers-reduced-motion: no-preference) {
  html[data-performance='full'][data-theme='doomsday'][data-theme-phase='settled'][data-playing='true'] .doomsday-deck-ring {
    animation: doomsday-turn 24s linear infinite;
  }
}

@keyframes doomsday-turn {
  to { transform: rotate(1turn); }
}
```

### Covers and art

Every record's sleeve is the owner's cover image in `src/assets/BG`; `records.js` imports it and the stack draws it.
Your theme decides how its record is framed through the manifest's `sleeve` colours and its own CSS. Your art may
also use your own record's cover image (import it from `src/assets/BG/<file>` in your lazy code, then crop, blur,
duotone or mask it). Show it as a CSS `background-image` on an element your theme renders, never as `<img>` or SVG
`<image>` (section 1, Backdrop.jsx and BandLayer.jsx).

**Art you draw:** original only. No downloaded or copied images, logos or font files; never redraw a person, a
character, a mask or a logo from a cover (no MF DOOM mask, no CZARFACE character).

## 2. What theme code can use

Paths are relative to a theme folder.

| Import | Gives |
|---|---|
| `import { useThemeState } from '../../ThemeContext'` | `{ applied: { id, manifest, Backdrop, BandLayer, slots }, phase }`; `phase` is `'entering'` during the wave, then `'settled'` |
| `import useThemeMotion from '../../useThemeMotion'` | `{ ambient, pointer }` (section 3). Both false on the server and in the first render |
| `import useThemePlayback from '../../useThemePlayback'` | `{ recordId, isPlaying, readTime, readDuration }`. Re-renders only on play, pause or a record change. `readTime()` and `readDuration()` return seconds (0 with nothing loaded); call them in a frame loop or a timer, not in render |
| `import useThemePointer from '../../useThemePointer'` | `useThemePointer(callback, enabled = true)`: `callback({ x, y })` in viewport pixels as the mouse moves, at most once a frame, through one shared passive `pointermove` listener on `document`. Mouse only, and only where `(hover: hover) and (pointer: fine)` matches |
| `import { mulberry32 } from '../../seeded'` | `mulberry32(seed)` returns `random()` in [0, 1), the same sequence everywhere. Never `Math.random()` |
| `import { LEVELS } from '../../../data/levels'` | `LEVELS[id] = { duration, points }`: 160 loudness values from 0 to 1 per record (it becomes a shared lazy chunk) |
| `import { animate, createTimeline, utils } from 'animejs'` | anime.js; a static import is fine here because the theme is a lazy chunk. Named imports only, never `import * as` or a default import. A theme that imports it must gate its motion on `useThemeMotion()`. Stop it with `revert()` in the effect cleanup |
| `src/vendor/<library>/*` | the site's adapted components, imported as they are. A component you adapt yourself goes in your `vendor/`, and its first line names its source, as in `src/vendor/`: `// Adapted from <Bklit UI \| Kokonut UI \| Motion Primitives \| Watermelon UI> "<Component>" (<url>).` then the MIT line (`/* Adapted from ... */` in a CSS file). Import every vendor file you add |

Motion (`motion/react`): use `m` elements, never `motion`, inside `src/motion/MotionProvider.jsx` (wrap your own
component in it, as `src/vendor/motion-primitives/Magnetic.jsx` does). No `layout`, `layoutId` or `LayoutGroup`
(layout projection adds a window resize listener).

**Attributes on `<html>`** (read them in CSS; never write them):

| Attribute | Value |
|---|---|
| `data-theme` | the applied theme id, `default` when no record is loaded |
| `data-theme-phase` | `entering` during the wave, `settled` after it |
| `data-theme-pending` | the id being loaded, until it is applied at the start of its wave; absent otherwise |
| `data-theme-transition` | `wave` or `fade` while a change runs in a View Transition; removed when it settles. Absent when the change is instant (reduced motion, a hidden tab) |
| `data-playing` | `true` while a record plays, `false` otherwise (set after the page starts) |
| `data-performance` | `full` or `lite` |

**Slots** (optional): the entry exports `slots = { deck, screen, bandTitle }` (any of them), each a component.

| Slot | Rendered in | Where |
|---|---|---|
| `deck` | `div.theme-slot.theme-slot--deck` | first child of the turntable `.deck`, under the platter, the record and the tonearm |
| `screen` | `div.theme-slot.theme-slot--screen` | first child of the turntable `.screen`, behind its trace and times |
| `bandTitle` | `div.theme-slot.theme-slot--band-title` | first child of the Side B `.section-title`, behind the eyebrow and the heading |

Each slot wrapper is `aria-hidden`, `position: absolute; inset: 0`, takes no pointer events, and exists only while
the theme exports that slot. A slot shows only real strings and numbers; any text effect runs on an `aria-hidden`
copy.

## 3. Motion tiers

| Tier | When it may run | How |
|---|---|---|
| Ambient (idle loops, music-reactive motion) | full profile, reduced motion off, the wave over, the page visible | JS: only while `useThemeMotion().ambient` is true; stop it in the cleanup. CSS: the three gates of section 1 |
| Direct responses (a press, a hover) | every profile | the timing tokens `--t-tap`, `--t-move`, `--t-open` and `--ease`; they are 0s under reduced motion, so the change is instant |
| Pointer effects | `(hover: hover) and (pointer: fine)` | JS: `useThemeMotion().pointer` and `useThemePointer`; CSS: inside `@media (hover: hover) and (pointer: fine)` |

Keyframes and transitions animate only `transform`, `opacity` and `clip-path`, or CSS variables that feed them.
Never blur or filters, `background-attachment: fixed` or layout properties. Under reduced motion, on the lite profile
and in a hidden tab the Backdrop shows its static first frame. A theme change happens inside a View Transition of the
whole page: never set `view-transition-name`.

## 4. The loudness trace

`levels.variant` in the manifest picks the trace on the turntable screen, drawn by `src/vendor/bklit/Sparkline.jsx`
inside `#records [role="slider"]`:

- `div.sparkline.sparkline--<variant>.levels__trace`, with two layers: `svg.sparkline__layer--rest` and
  `svg.sparkline__layer--played` (clipped to the part already played);
- `area`, `line`, `steps`: `path.sparkline__area` (a gradient, `stop.sparkline__stop--top` and `--bottom`) and
  `path.sparkline__line`. `line` and `steps` hide the area (`display: none`); a theme may show it again;
- `bars`: one `path.sparkline__bars` per layer, about one bar per 4 px;
- while the pointer hovers, a third `svg.sparkline__layer--hover` holds `line.sparkline__crosshair` and
  `circle.sparkline__dot`.

On a change of style the old trace fades out as `.levels__trace--leaving`. Restyle the trace with scoped rules, for
example `html[data-theme='<id>'] .sparkline__line { stroke-width: 2px; }`. Never change its markup or its slider.

## 5. Names

Loaded theme CSS stays in the page and these names are global, so all of them start with the theme id:

- classes `<id>-*` (the roots are `<id>-backdrop` and `<id>-band`);
- `@keyframes <id>-*`, custom properties and `@property` `--<id>-*`;
- the fallback font family `'<id>-fallback'`;
- SVG `id`s (gradients, clip paths, masks) `<id>-*`.

## 6. What a builder must not touch

Only `src/theme/themes/<id>/` is yours. Do not change `src/index.css`, the rest of `src/theme/` (`ThemeContext.jsx`,
`themeConfig.js`, `registry.js`, `loadTheme.js`, the hosts and hooks), `src/data/` (`records.js` reads your manifest),
components, `src/vendor/`, `package.json`, `vite.config.js`, scripts or the checks. No new npm packages. A shared
need (a new token, a host rule, a slot somewhere else, a check change) goes into your final report as a request for
the integrator.

## 7. Checking one theme

1. `npm run lint`: passes with no rule disabled.
2. `npm run build`: the pre-render fails it if the page references a theme file up front, or if the main CSS gets a
   selector for a record theme.
3. The integrator's theme check, after the build (it serves `dist/`):
   `node theme-check.mjs <repo> <outDir> <port> --only <id>` (Chrome uses `<port> + 1`; its header lists every
   argument). It checks scoping, names, tokens, forbidden patterns, the manifest, sleeve contrast and the cover;
   budgets of 25 kB gzip of theme JS and 6 kB of theme CSS; contrast at 390 and 1440 px; the font's timing; stillness
   under reduced motion, in a hidden tab and on lite; the mid-wave picture; isolation from the other themes; console
   and listeners. Unfinished parts (the placeholder files, a missing library, webfont or fallback face, a trace
   variant other than the table's) are listed as to-dos; with `--final` they are problems, and a finished theme
   passes with `--final`. `--scope <id> --base <your starting copy>` lists any file you changed outside your folder.
4. By eye: your own probe, modelled on the harness: it spawns `vite preview --port <port> --strictPort` on your own
   port (never 4000) and a headless Chrome with `--mute-audio`, and always stops both. Pick the record in Side B.
   Expect `<html data-theme="<id>" data-theme-phase="settled">`, `.theme-backdrop` holding `.<id>-backdrop`, and
   `theme-<id>-*.js` and `.css` in the network log only after the pick. Repeat with reduced motion emulated and on
   the lite profile (`navigator.hardwareConcurrency` 2 or less before the page loads). Eject returns to `default`
   with empty hosts.

The check times the lite profile's view-transition callback on three fresh pages and judges the median of the three
against its 50 ms budget, reporting all three readings.

## 8. The eight themes

Every theme animates its art with anime.js and draws its trace with Bklit UI's Sparkline (`src/vendor/bklit/`).
Its two other libraries are adapted files in its own `vendor/` folder:

| id | Record | Heading font | Trace | Adapted pieces in `vendor/` |
|---|---|---|---|---|
| `happiness` | See You Again | Fraunces 600, 700 | area | Watermelon UI "CTA 1" (`SunGlow.jsx`), Kokonut UI "Particle Button" (`petalBurst.js`) |
| `missin-you-crazy` | Nobody Knows | Instrument Serif, roman and italic | line | Motion Primitives "Spotlight" (`WipedGlass.jsx`), Watermelon UI "Stats 3" (`HeadlightSweep.jsx`) |
| `hip-hop-mix` | Write This Down | Permanent Marker | bars | Kokonut UI "Marker Text" (`markerStrokes.js`), Watermelon UI "Stats-4" (`HatchBox.jsx`) |
| `doomsday` | Doomsday | Bangers | steps | Motion Primitives "Animated Group" (`PuffGroup.jsx`), Kokonut UI "Hold Button" (`litFill.js`) |
| `di-sunog` | Di Sunog | Archivo Black | area | Motion Primitives "GlowEffect" (`BreatheRing.jsx`), Kokonut UI "Tear Button" (`brushStroke.js`) |
| `corduroy-dreams` | Corduroy Dreams | Young Serif | line | Motion Primitives "Infinite Slider" (`StutterStrip.jsx`), Watermelon UI "Stats 1" (`pinstripe.js`) |
| `kapanganakan` | Kapanganakan | Grenze Gotisch 600, 800 | steps | Motion Primitives "GlowEffect" (`beatGlow.js`), Kokonut UI "Marker Text" (`markerInk.js`) |
| `mad-technology` | Mad Technology | Kanit italic 800, 900 | bars | Watermelon UI "Stats 1" and "Knob Slider" (`pinstripe.js`, `TickRing.js`), Kokonut UI "Particle Button" (`ShardBurst.js`) |

- `happiness`: a marigold-to-tangerine sky with a soft sun glow and four drifting cream clouds; from 1360px wide, a
  small hill of sunflowers with bees in each bottom corner. Side B is the field below the sky: brick and olive hills
  above its heading and a row of sunflowers with bees along its bottom. While the song plays the flowers sway with
  its loudness, the clouds swell and the glow brightens; Play after a pause throws gold petals off the platter (deck
  slot).
- `missin-you-crazy`: a dark window at three in the morning, in the rain. Blurred navy, periwinkle and amber city
  lights glow behind the glass, thin rain falls, fog hangs at the top and drops slide down in small jerks; every 18 to
  26 seconds a headlight sweeps faintly across. With a mouse, the pointer wipes a clear circle in the misted glass.
  The lights follow the song's loudness, and its loud moments send extra drops down the page and Side B.
- `hip-hop-mix`: a yellow legal pad with faint blue rules and a double red margin line, and headings in a marker
  hand. Side B is a black marbled composition notebook with a cloth-tape spine. When the theme lands, and when play
  starts after a pause, a red pen circles "record" and underlines "Restyle the site." in Side B's heading; a row of 14
  boxes is hatched in, one for each minute of the mix, and the margin line thickens on its loudest stretches.
- `doomsday`: the cover's comic-book city at dusk. A lavender sky, a faint skyline along the bottom of the screen
  that fills with light as the song plays, and on wide screens buildings with lit windows and smoke in the bottom
  corners. Gold lightning strikes on the song's loudest moments; the first strike briefly shows a dotted, duotoned
  print of the cover. Side B is dark teal with red smoke from its top edge and bottom corners, and the trace is a red
  roofline over a cream fill.
- `di-sunog`: black ink on white paper, with no colour. Three dry-brush strokes sweep in from the edges and pass under
  torn tracing paper where the text sits; photos turn black and white. Side B is the negative, black with white
  strokes, and a white brushed ring round the turntable paints itself in once the record lands, then swells with the
  loudness (deck slot).
- `corduroy-dreams`: a mint-green room. Four green panels nested like rooms down a hallway drift apart and back with
  the loudness and lean toward the mouse. Side B turns to dark green corduroy, the record lies on its own cover with
  two fading copies behind it (deck slot), the trace leaves two echoes, and a strip cut from the cover's bedspread
  slides along Side B's bottom edge while the song plays.
- `kapanganakan`: the cover's maze at night. A dark earth ground with faint cracks, thick scroll-shaped walls in the
  cover's colours down both sides, and headings in sulphur-yellow blackletter. While the song plays six more walls
  grow on the beat, so the maze is complete by the end, and a low yellow light at the edges swells on every beat. Side
  B is the top of one long wall, with hand-inked edges that draw themselves in as they scroll into view.
- `mad-technology`: a page from a 1970s comic. A dusty pink ground with fine diagonal lines, black slanted headlines
  with an offset red-orange copy, yellow buttons with hard shadows and a chrome-and-sky-blue console. On wide screens
  flames burn up both margins and the cover sits tilted in a black frame in the top-left corner. Side B is jade green
  with cross-hatching and a row of rocks with flames along its bottom. The ring round the turntable catches fire one
  tick at a time as the song plays, and on its big hits jolts and throws small shards (deck slot).

Three themes show their own cover inside their art, as a CSS background: `doomsday` (the dotted print),
`corduroy-dreams` (the deck sleeves and the bedspread strip) and `mad-technology` (the framed corner). Their idle
and music-reactive motion runs only as section 3 allows: on the full profile, with reduced motion off and the page
visible. Otherwise each theme holds a still picture.
