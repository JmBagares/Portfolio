import themes, { THEME_DEFAULT } from './themeConfig.js'
import { THEME_LOADERS } from './registry.js'
import { getRecord } from '../data/records.js'

// How long the wave waits for a theme's webfont and its record's cover once the theme's code is in. A later font
// still swaps in over the theme's size-matched fallback face.
const FONT_WAIT = { full: 700, lite: 1500 }
// Characters that make the browser fetch the Latin subset of a face.
const FONT_SAMPLE = 'AaBbGg09'

const modules = new Map() // id -> Promise<module>; forgotten on failure, so the next pick tries again
const fonts = new Map() // id -> Promise<void>; never rejects
const failedSheets = new Map() // id -> URL of the theme's stylesheet whose load failed

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function loadStylesheet(href) {
  return new Promise((resolve, reject) => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.crossOrigin = ''
    link.href = href
    link.addEventListener('load', resolve, { once: true })
    link.addEventListener('error', () => reject(new Error(`Unable to load ${href}`)), { once: true })
    document.head.appendChild(link)
  })
}

/**
 * The theme's lazy entry. Vite's preload helper resolves the import only after
 * the chunk's stylesheet has loaded, so the theme's CSS is in the page when
 * this resolves. The helper asks for a stylesheet once per page, though: after
 * a failed load it would resolve the code alone. So a failed theme stylesheet
 * is remembered here, and the next attempt asks for it again first.
 */
export function loadThemeModule(id) {
  const loader = THEME_LOADERS[id]

  if (!loader) {
    return Promise.reject(new Error(`No theme "${id}"`))
  }

  if (!modules.has(id)) {
    const failed = failedSheets.get(id)
    // 'error' does not bubble from a <link>, but a capturing listener sees it.
    const watchSheet = (event) => {
      const link = event.target

      if (link instanceof HTMLLinkElement && link.rel === 'stylesheet' && link.href.includes(`/theme-${id}-`)) {
        failedSheets.set(id, link.href)
        link.remove()
      }
    }

    document.addEventListener('error', watchSheet, true)
    const loading = (failed ? loadStylesheet(failed).then(() => failedSheets.delete(id)) : Promise.resolve())
      .then(() => loader())
      .finally(() => document.removeEventListener('error', watchSheet, true))
      .catch((error) => {
        modules.delete(id)
        throw error
      })
    modules.set(id, loading)
  }

  return modules.get(id)
}

/** Data saver and 2G: the theme's fallback face is used and no webfont is fetched. */
function skipsWebfonts() {
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  return connection?.saveData === true || ['slow-2g', '2g'].includes(connection?.effectiveType)
}

/**
 * The theme's Google Fonts stylesheet, then its faces. Resolves when they are
 * in, or at once on error: a theme never waits on a font that cannot come.
 */
export function loadThemeFonts(id) {
  const face = themes[id]?.fonts

  if (!face || skipsWebfonts()) {
    return Promise.resolve()
  }

  if (!fonts.has(id)) {
    const loading = new Promise((resolve) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = face.href
      link.dataset.themeFont = id
      link.addEventListener('load', () => resolve(true), { once: true })
      link.addEventListener('error', () => resolve(false), { once: true })
      document.head.appendChild(link)
    })
      // Asked for before the stylesheet arrives, document.fonts.load() would resolve at once and load nothing.
      .then((loaded) => (loaded ? Promise.all(face.faces.map((font) => document.fonts.load(font, FONT_SAMPLE))) : null))
      .then(() => {}, () => {})
    fonts.set(id, loading)
  }

  return fonts.get(id)
}

/** Starts a theme's code and font loading, from the gesture that may pick it. */
export function prefetchTheme(id) {
  if (!THEME_LOADERS[id]) {
    return
  }

  loadThemeModule(id).catch(() => {})
  loadThemeFonts(id)
}

/**
 * The record's cover, decoded. Some themes draw it as a CSS background, so a
 * record picked with Next before its cover ever loaded would show it a moment
 * after the wave. Resolves when it is ready, or at once on error; never rejects.
 */
function decodeCover(id) {
  const cover = getRecord(id)?.cover

  if (!cover) {
    return Promise.resolve()
  }

  const image = new Image()
  image.src = cover
  return image.decode().then(() => {}, () => {})
}

/**
 * Everything the theme needs before the wave may start: its code and CSS, and
 * its font and its record's cover within a short wait. Resolves to what
 * ThemeContext applies.
 */
export async function prepareTheme(id, profile) {
  if (id === THEME_DEFAULT || !THEME_LOADERS[id]) {
    return { id: THEME_DEFAULT, manifest: themes[THEME_DEFAULT], Backdrop: null, BandLayer: null, slots: null }
  }

  const fontsReady = loadThemeFonts(id)
  const coverReady = decodeCover(id)
  const module = await loadThemeModule(id)
  await Promise.race([
    Promise.all([fontsReady, coverReady]),
    delay(profile === 'lite' ? FONT_WAIT.lite : FONT_WAIT.full),
  ])

  return {
    id,
    manifest: themes[id],
    Backdrop: module.Backdrop ?? null,
    BandLayer: module.BandLayer ?? null,
    slots: module.slots ?? null,
  }
}
