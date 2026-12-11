# Portfolio

A personal portfolio built with React and Vite for junior frontend and web development applications. It opens on a short introduction, followed by selected projects, operations and automation work, work experience and education, an about section with the toolkit, an interactive turntable that restyles the whole site, and a contact form.

## Features

- Responsive single-page layout with a record-sleeve ("liner notes") visual language
- Four featured projects plus a compact tracklist for the rest
- Interactive turntable with draggable records, tap-to-load sleeves and real audio playback
- Theme engine that changes the palette, type and motion of the whole site to match the record on the deck
- Now-playing bar that follows the page, with pause, next and a way back to the default theme
- Contact form backed by Formspree

## Tech Stack

- React 19
- Vite
- Tailwind CSS (base layer) with hand-written CSS driven by custom properties
- React DnD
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
  components/          Page sections and the turntable
  data/                Records in the crate and shared profile links
  hooks/               Audio playback and scroll-reveal hooks
  player/              Player context shared by the deck, header and now-playing bar
  theme/               Theme configuration and theme context
  App.jsx              Main page composition
  main.jsx             React entry point
  index.css            Global styles and the default theme tokens
```

## Main Sections

- `SiteHeader` and `NowPlayingBar` - navigation, resume download and playback controls
- `Hero` - introduction, portrait sleeve and the at-a-glance strip
- `SelectedWorks` - four featured projects and the tracklist of the others (numbers follow their order in the file)
- `Operations` - operations and CRM automation work: three short project cards and a tracklist of the rest (numbers follow their order in the file)
- `Experience` - roles and education
- `AboutMe` - short background, toolkit and working principles
- `TurntableSection` / `VinylPlayer` - interactive vinyl player that switches themes
- `Contact` - contact details and form

## Content Rules for the Current Job

The current employer and its clients are anonymous on this site. When editing `Hero`, `Operations`, `Experience` or `AboutMe`:

- Say "a US website-rental company" and "local home-service websites in Southern California". Do not name the company, its brands, domains, staff, business owners or customers.
- Leave out phone numbers, emails, account IDs, Measurement IDs, workflow IDs, company prices, passwords, keys, tokens and webhook links.
- Present the work as AI-assisted: an AI agent did the hands-on setup under direction.
- Use the exact counts from the work logs. Do not round them up.

## Changing a Record

The crate is defined in `src/data/records.js`. Each record points at an audio file in `src/assets/songs` and a sleeve image in `src/assets/BG`. To change a sleeve, replace its image (square images work best) or import a new one there. Each record's theme colors and fonts live in `src/theme/themeConfig.js`; the default theme is the `:root` block in `src/index.css`.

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
