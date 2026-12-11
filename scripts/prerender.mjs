// Writes the homepage's rendered HTML into dist/index.html, so the text and
// the case study links are in the file itself and not only added by
// JavaScript in the browser.
//
// Runs as the last step of `npm run build`, after the normal Vite build
// (dist/) and the server build of src/entry-server.js (dist-server/).
import { readFile, rm, writeFile } from 'node:fs/promises'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const pagePath = `${root}dist/index.html`
const serverDir = `${root}dist-server`
const marker = '<div id="root"></div>'

// Text that must be in the output. If any is missing, the build fails
// instead of quietly shipping an empty page. The last three guard the session
// work: its tracklist, a link inside a track that is folded when the page
// loads, and a pipeline note.
const mustContain = [
  'Jan Manuel Bagares',
  '<h1',
  'Selected work',
  'Operations and automation',
  'href="/case-study-',
  'Also in the session',
  'case-study-local-seo-websites.html',
  'The end of the pipeline',
]

try {
  const { render } = await import(pathToFileURL(`${serverDir}/entry-server.js`).href)
  const appHtml = render()
  const page = await readFile(pagePath, 'utf8')

  if (!page.includes(marker)) {
    throw new Error(`dist/index.html has no ${marker} to fill`)
  }

  const missing = mustContain.filter((text) => !appHtml.includes(text))

  if (missing.length > 0) {
    throw new Error(`Pre-rendered homepage is missing: ${missing.join(', ')}`)
  }

  await writeFile(pagePath, page.replace(marker, () => `<div id="root">${appHtml}</div>`))
  console.log(`Pre-rendered homepage into dist/index.html (${Math.round(appHtml.length / 1024)} kB of HTML)`)
} finally {
  await rm(serverDir, { recursive: true, force: true })
}
