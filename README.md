# Portfolio

A personal portfolio built with React and Vite for junior frontend and web development applications. It opens on a short introduction, followed by selected projects, operations and automation work, work experience and education, an about section with the toolkit, an interactive turntable that restyles the whole site, and a contact form.

## Features

- Responsive single-page layout with a record-sleeve ("liner notes") visual language
- A portrait sleeve in the hero that turns over to a printed tracklist linking to the work
- Four featured projects and three operations projects as tracks that open in place, one at a time, plus compact tracklists for the rest
- Screenshots that enlarge in a full-screen viewer; the PetSOS phone screenshots are a pile of prints to flick through
- Pipelines that print every stage note and follow the scroll, or stay on the stage you tap
- Figures in the experience timeline that count up to their real values the first time they come into view
- A crate sheet that opens from the hero record or the header, so a record can be picked from anywhere on the page
- Interactive turntable with draggable records, tap-to-load sleeves and real audio playback. The record spins up and coasts to a stop, the tonearm lifts and swings into place, and the screen shows a loudness trace measured from each song that seeks when tapped or dragged
- Theme engine that changes the palette, type and motion of the whole site to match the record on the deck; each record also brings its own page background, loaded when it is picked, and the new theme spreads from the point touched
- Sticky header with the current section, a scroll progress line and a tracklist menu, and a now-playing bar on wide screens with pause, next and a way back to the default theme
- Contact form backed by Formspree, with a copy button for the address

## Tech Stack

- React 19
- Vite
- Tailwind CSS (base layer) with hand-written CSS driven by custom properties
- React DnD
- Motion and anime.js for the scripted motion, both loaded lazily
- Components adapted from Motion Primitives, Kokonut UI, Watermelon UI and Bklit UI, with d3-shape for the loudness trace (MIT; see `THIRD_PARTY_NOTICES.md`). The record themes use all five libraries: these four and anime.js
- ESLint

## Getting Started

### Prerequisites

Install Node.js and npm on your machine.

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

```text
http://localhost:5173
```

### Production Build

```bash
npm run build
```

The build has three steps: the normal Vite build into `dist/`, a server build of `src/entry-server.js`, and `scripts/prerender.mjs`, which writes the rendered homepage into `dist/index.html`. The homepage text and case study links are then in the HTML file itself, and the browser takes over that markup when the JavaScript loads. The dev server skips this and renders in the browser as before.

Code that runs while a component renders must not touch `window`, `document` or audio. Keep those inside effects and event handlers, or the pre-render fails the build.

### Preview Production Build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

## Project Structure

```text
src/
  assets/              Images, audio, resume PDFs and project previews
  components/          Page sections, the turntable, the sheets (crate, tracklist, lightbox), Track and Pipeline
  data/                Projects (work.js), operations work (operations.js), records in the crate and their measured loudness (levels.js), profile links
  hooks/               Audio playback, scroll reveal, section spy, pipeline stage by scroll, media query, pointer tilt, and the scripted motion (platter spin, tonearm, pipeline ink, counting figures)
  motion/              MotionProvider (Motion's settings, worn by each component that uses Motion) and Motion's lazily loaded features
  navigation/          goTo.js: in-page jumps that open the target, move focus there and mark the landing
  performance/         The performance profile (profile.js), its context, and motionTier.js (which scripted motion may run)
  player/              Player context shared by the deck, header, crate sheet and now-playing bar
  sheets/              Sheet.jsx (the native modal dialog every sheet uses) and sheetStore.js (which sheet is open)
  theme/               Theme manifests (themeConfig.js), the lazy theme loader (loadTheme.js, registry.js), the theme context, the hosts for a theme's background and decorations, the hooks themes use, and one folder per record theme (themes/<id>/, rules in themes/README.md)
  vendor/              Components adapted from Motion Primitives, Kokonut UI, Watermelon UI and Bklit UI (licences in THIRD_PARTY_NOTICES.md)
  App.jsx              Main page composition
  Root.jsx             Providers and App, shared by the browser and the pre-render
  entry-server.js      Server entry used by the pre-render
  main.jsx             React entry point
  index.css            Global styles and the default theme tokens
```

## Main Sections

- `SiteHeader` and `NowPlayingBar` - sticky navigation with the current section, scroll progress, the record chip, resume download and playback controls. `TracklistSheet` is the menu on small screens
- `Hero` - introduction, the portrait sleeve (it turns over to `SleeveBack`, a tracklist) whose record opens `CrateSheet`, and the at-a-glance strip
- `SelectedWorks` - four featured projects as `Track` rows that open in place, and the tracklist of the others (numbers follow their order in `src/data/work.js`). Screenshots open in `Lightbox`; the PetSOS phone screenshots are a `ThrowDeck` pile
- `Operations` - operations and CRM automation work: three `Track` rows, each with a `Pipeline`, and a tracklist of the rest (numbers follow their order in `src/data/operations.js`)
- `Experience` - roles and education as a dated timeline
- `AboutMe` - short background, toolkit and working principles
- `TurntableSection` / `VinylPlayer` - interactive vinyl player that switches themes. The applied theme can draw behind the section (`ThemeBandLayer`) and in slots by the platter, the screen and the section title (`ThemeSlot`). `LevelTrace` draws the loaded record's loudness, in the trace style of the applied theme, and seeks
- `Contact` - contact details, a copy button for the address and the form

## Motion

Most motion is CSS. Its timing comes from tokens in `src/index.css` (`--t-tap`, `--t-move`, `--t-open`, `--t-wave`, `--stagger`) that derive from each theme's `--reveal-time` and `--ease`, so every record changes how the site moves. There are three tiers:

- Decorative motion (entrances, scroll-driven lines, the theme wave, and a record theme's background once its wave is over) runs only under `html[data-performance='full']` with `prefers-reduced-motion: no-preference`.
- Direct responses to a tap or click use the tokens on every profile.
- Pointer effects sit behind `(hover: hover) and (pointer: fine)`.

`src/performance/profile.js` picks the profile: `lite` for reduced motion, data saver, a 2G or 3G connection, 2 GB of memory or less, or 2 CPU cores or fewer, and `full` otherwise. `vite.config.js` puts the same function in the page head as an inline script, so the attribute is set before first paint. Under reduced motion every token is 0s.

The scripted motion follows the same tiers and reads the same tokens:

- anime.js spins the records up and lets them coast to a stop, swings the tonearm, draws the pipeline ink with the scroll, counts the experience figures up and leans the hero buttons towards the mouse. It loads with the parts that use it (through `import()`, inside the lazily loaded turntable, or with a record theme's code, which loads only when that record is picked), so it is not in the page's first download.
- Motion runs the labels that change letter by letter (`TextMorph`, `CopyConfirmLabel`), the header's Resume link that leans towards the mouse (`Magnetic`) and the turntable's tape counter. Those components load lazily and each one wraps itself in `MotionProvider`, so the main bundle has no Motion code either.
- The hero sleeve turns on its own small spring (`src/vendor/kokonut/cardFlipTurner.js`, loaded after the page starts), and the ring of text around the hero record is CSS.
- `src/performance/motionTier.js` and `useDecorativeMotion` give scripts the same answers as the CSS tiers: decorative scripted motion runs only on the full profile with reduced motion off, and under reduced motion labels swap and records stop at once.

Text is never hidden in order to reveal it. `useReveal` only sets `--drawn` on a block, and the rules and rising children inside it read that value.

Closed tracks and rows stay in the pre-rendered HTML, so their text and links are in the page source. `scripts/prerender.mjs` fails the build if they drop out.

## Content Rules for the Current Job

The current employer and its clients are anonymous on this site. When editing `Hero`, `Operations`, `Experience` or `AboutMe`:

- Say "a US website-rental company" and "local home-service websites in Southern California". Do not name the company, its brands, domains, staff, business owners or customers.
- Leave out phone numbers, emails, account IDs, Measurement IDs, workflow IDs, company prices, passwords, keys, tokens and webhook links.
- Present the work as AI-assisted: an AI agent did the hands-on setup under direction.
- Use the exact counts from the work logs. Do not round them up.

## Record Themes

Side B's crate holds eight records, each with its own theme. Picking one restyles the whole site: palette, heading font, motion, the loudness trace's style, a page background and art behind Side B. Each theme's code, CSS and font are fetched only when a visitor presses its record's sleeve or a control that loads it, never with the page, and Eject brings back the default theme and its liner-note print. In crate order:

- See You Again (theme "Happiness"): a golden-hour sky with drifting clouds, and a sunflower field with bees along Side B
- Nobody Knows (theme "Missin' you crazy"): a rainy window at night with blurred city lights, sliding drops and a passing headlight
- Write This Down (theme "Hip-hop mix"): a yellow legal pad, and a composition notebook on Side B where a red pen marks the heading
- Doomsday: a comic-book city at dusk, with a skyline that fills with light as the song plays and lightning on its loudest moments
- Di Sunog: black dry-brush strokes on white paper, with a brushed ring that paints itself round the turntable
- Corduroy Dreams: a mint-green room of nested panels, and green corduroy on Side B with a strip of the cover's bedspread
- Kapanganakan: a maze at night whose walls grow on the beat while the song plays
- Mad Technology: a 1970s comic page with flames in the margins and a turntable ring that catches fire as the song plays

Every theme uses anime.js and Bklit UI's Sparkline, plus two of Motion Primitives, Kokonut UI and Watermelon UI, adapted into its own `vendor/` folder. `src/theme/themes/README.md` lists what each theme draws and which pieces it adapts.

## Changing a Record

The crate is defined in `src/data/records.js`. Each record points at an audio file in `src/assets/songs` and has a theme folder, `src/theme/themes/<id>/`: `manifest.js` (the theme's name, browser color, font, sleeve colors and trace style), `theme-<id>.css` (its colors and styles), `theme-<id>.js` and `Backdrop.jsx` (its page background). Every record's sleeve image (its cover) is in `src/assets/BG`. To add a record, add its entry to `records.js`, its folder, its line in `src/theme/registry.js` and its manifest in `src/theme/themeConfig.js`; `src/theme/themes/README.md` lists what a theme folder must hold. The default theme is the `:root` block in `src/index.css`.

New audio is normalised first, so every record plays at the same loudness: add it to `TRACKS` in `scripts/normalize-audio.mjs`, run `node scripts/normalize-audio.mjs <inDir> <outDir>` (it needs ffmpeg) and copy the file it writes into `src/assets/songs`. The loudness trace on the turntable's screen reads `src/data/levels.js`, measured from the audio files. After changing a record's audio, update the file list in `scripts/measure-levels.mjs`, run `node scripts/measure-levels.mjs . <outDir> <port>` (it uses Google Chrome, muted) and copy the `levels.generated.js` it writes over `src/data/levels.js`. A record missing from that file shows a flat trace.

## Resume

The hero and navigation download a separate one-page frontend developer resume with clickable profile, project, and source-code links. The original CV is retained as `src/assets/jan-manuel-bagares-cv.pdf`.

To update the new resume, edit the verified content in `scripts/build_resume.py`, then run:

```bash
python -m pip install reportlab
python scripts/build_resume.py
```

The script writes a downloadable copy under `output/pdf/` and the PDF asset imported by the portfolio under `src/assets/`. Render and inspect the PDF after changing its content, and keep it to one readable page.

## Quality Checks

GitHub Actions runs the existing lint and production build commands on pushes and pull requests. Run both locally before publishing changes:

```bash
npm run lint
npm run build
```

Project claims should describe completed work and distinguish individual contributions from team work. Lunan stores saved diary data locally; map tiles and reverse geocoding require a connection.

QWAIB is client work in development with a private repository, so it is shown through a case study (`public/case-study-qwaib.html`) and screenshots in `public/projects/qwaib/`. The landing page was captured from a local production build; the application screens come from that project's own fixture previews and show test records. Replace them with captures from the running app when it is deployed, and keep client names and commercial terms out of the portfolio.

## Evidence Still to Add

- Record short walkthrough videos for PetSOS, Lunan, and SignSense using the actual applications.
- Publish a reviewable enrollment-system demo using synthetic data, or label a demonstration mode if the team backend is unavailable.
- Document actual test results, technical decisions, and measured limitations in the project repositories.
- Add a supervisor testimonial only after receiving permission to publish it.

## Deployment

This project can be deployed on Vercel, Netlify, GitHub Pages, or any static hosting provider that supports Vite builds.

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

## Search Appearance

The portfolio uses **JM Bagares | Frontend Developer & SEO Virtual Assistant** as its homepage title. Keep the homepage, social metadata, Person structured data, and preview image consistent when changing the professional title. Mobile projects remain part of the portfolio's work history.

The production host is `https://www.jmbagares.com/`; Vercel redirects the address without `www` to it. Canonical links, the sitemap, and `robots.txt` use the production host. Each case study has its own canonical URL, sharing tags, structured data and a 1200 × 630 JPG sharing image in `public/og/`. When a page changes, update its `<lastmod>` in `public/sitemap.xml`.

After deploying a search metadata change:

1. Open the verified `jmbagares.com` property in [Google Search Console](https://search.google.com/search-console).
2. Inspect `https://www.jmbagares.com/`, run **Test live URL**, then select **Request indexing**.
3. Submit `https://www.jmbagares.com/sitemap.xml` under **Sitemaps** if it has not already been submitted.
4. Keep public profile bios consistent with the same title where appropriate.

Google chooses its own search titles, snippets, and AI Overview wording. Updates require recrawling and reprocessing and can take days to weeks; requesting indexing does not guarantee an immediate update. See [Google's title-link guidance](https://developers.google.com/search/docs/appearance/title-link) and [recrawl instructions](https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl).

The active sharing image is `public/social-preview-v3.jpg` (1200 × 630), edited with the built-in imagegen tool and exported as JPEG. A new filename avoids reusing a cached sharing image. The image-edit prompt was:

> Use case: text-localization. Asset type: portfolio social sharing banner. Edit target: the supplied local social-preview-v2.jpg image. Make one precise text replacement: replace "Junior Full-Stack Developer | React & TypeScript" with exactly "Junior Frontend Developer | React & TypeScript". Preserve the name "Jan Manuel Bagares", the location "Las Piñas City, Metro Manila", all original layout, typography style, colors, cream background, teal gradients, layered glass illustration, fine lines and geometric details. Preserve the wide 1200 by 630 composition and output exactly 1200x630 if supported. Keep text crisp, correctly spelled and legible. Do not add any objects, words, logos or decorations. Opaque background. This is a minimal correction of an existing portfolio asset.

## Analytics

Google Analytics 4 is free for standard usage. This project supports GA4 through the `VITE_GA_MEASUREMENT_ID` environment variable.

To enable it locally, create a `.env.local` file in the project root with:

```text
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```

To enable it on Vercel:

1. Open your project in Vercel.
2. Go to Settings > Environment Variables.
3. Add `VITE_GA_MEASUREMENT_ID`.
4. Paste your GA4 Measurement ID, for example `G-XXXXXXXXXX`.
5. Redeploy the project.

If the environment variable is missing, analytics stays disabled and the site still works normally.

## Author

Jan Manuel Bagares

- GitHub: [@JmBagares](https://github.com/JmBagares)
