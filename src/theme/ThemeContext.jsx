import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import themes, { THEME_DEFAULT } from './themeConfig'

const ThemeContext = createContext(null)

const THEME_FONT_STYLESHEETS = {
  happiness: 'https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&display=swap',
  'missin-you-crazy': 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&display=swap',
  'hip-hop-mix': 'https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap',
}

// How long a press or drop still counts as what caused a theme change.
const WAVE_POINT_MAX_AGE = 1000

// On phones the picture the browser takes of the page also runs under its own
// bars, so the wave grows this much further than the window's corners.
const WAVE_MARGIN = 64

/**
 * Where the theme wave starts and how far it grows, in px: from the point
 * just pressed or dropped on, else the middle of the control that has focus
 * (a sleeve chosen with the keyboard), else the middle of the window.
 *
 * The point is kept inside the window and the radius ends at the farthest
 * corner, so the circle is still spreading across the window for the whole
 * of the wave. A fixed, larger radius would cover the window long before the
 * wave ends, and the page takes no input until it does.
 */
function readWave(lastPoint) {
  const width = window.innerWidth
  const height = window.innerHeight
  const focused = document.activeElement
  let point = { x: width / 2, y: height / 2 }

  if (lastPoint && performance.now() - lastPoint.time < WAVE_POINT_MAX_AGE) {
    point = lastPoint
  } else if (focused && focused !== document.body) {
    const rect = focused.getBoundingClientRect()
    point = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }

  const x = Math.round(Math.min(Math.max(point.x, 0), width))
  const y = Math.round(Math.min(Math.max(point.y, 0), height))
  const toFarthestCorner = Math.hypot(Math.max(x, width - x), Math.max(y, height - y))

  return { x, y, radius: Math.ceil(toFarthestCorner) + WAVE_MARGIN }
}

/**
 * Read the current theme from context.
 * Returns { themeId, theme, setThemeSource }
 *   themeId        – string key in themeConfig (e.g. 'happiness')
 *   theme          – the full config object for the active theme
 *   setThemeSource – call with { songId } to trigger theme changes
 */
// Context and provider intentionally share a module so consumers import one public theme API.
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>')
  return ctx
}

export function ThemeProvider({ children }) {
  const [themeId, setThemeId] = useState(THEME_DEFAULT)
  const prevBodyClass = useRef('')
  const appliedKeys = useRef([])
  const hasAppliedTheme = useRef(false)
  const lastPoint = useRef(null)

  /* Derive the resolved theme object, always a valid object */
  const theme = useMemo(() => themes[themeId] || themes[THEME_DEFAULT], [themeId])

  /**
   * Called by the player to signal a theme change.
   * If songId maps to a known theme, activate it. Otherwise revert to default.
   */
  const setThemeSource = useCallback(({ songId }) => {
    if (songId && themes[songId]) {
      setThemeId(songId)
    } else {
      setThemeId(THEME_DEFAULT)
    }
  }, [])

  /* Remember where the visitor last pressed or dropped something. Whatever
     changes the theme (a sleeve, a console button, the now-playing bar, a
     record dropped on the platter) then needs no code of its own for the
     wave to start under the pointer. */
  useEffect(() => {
    const rememberPoint = (event) => {
      lastPoint.current = { x: event.clientX, y: event.clientY, time: performance.now() }
    }

    document.addEventListener('pointerdown', rememberPoint, { capture: true, passive: true })
    document.addEventListener('drop', rememberPoint, { capture: true })

    return () => {
      document.removeEventListener('pointerdown', rememberPoint, { capture: true })
      document.removeEventListener('drop', rememberPoint, { capture: true })
    }
  }, [])

  /* Apply the theme's CSS custom properties on <html>. */
  useEffect(() => {
    const documentRoot = document.documentElement

    const applyTheme = () => {
      for (const key of appliedKeys.current) {
        documentRoot.style.removeProperty(key)
      }

      const entries = Object.entries(theme.css)
      for (const [key, value] of entries) {
        documentRoot.style.setProperty(key, value)
      }

      appliedKeys.current = entries.map(([key]) => key)
      documentRoot.dataset.theme = themeId

      const themeColorMeta = document.querySelector('meta[name="theme-color"]')
      if (themeColorMeta && theme.themeColor) {
        themeColorMeta.setAttribute('content', theme.themeColor)
      }
    }

    // Where the browser can, the new theme spreads in a circle from the point
    // touched (a plain cross-fade on the lite profile; see "Theme wave" in
    // index.css). Otherwise it switches at once.
    const isFirstRun = !hasAppliedTheme.current
    hasAppliedTheme.current = true
    const canTransition = !isFirstRun
      && typeof document.startViewTransition === 'function'
      && !document.hidden
      && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!canTransition) {
      applyTheme()
      return
    }

    const wave = readWave(lastPoint.current)
    documentRoot.style.setProperty('--wave-x', `${wave.x}px`)
    documentRoot.style.setProperty('--wave-y', `${wave.y}px`)
    documentRoot.style.setProperty('--wave-r', `${wave.radius}px`)

    try {
      const transition = document.startViewTransition(applyTheme)
      transition.ready?.catch(() => {})
      transition.finished?.catch(() => {})
    } catch {
      applyTheme()
    }
  }, [theme, themeId])

  /* Theme-only webfonts are fetched after a visitor chooses that theme. */
  useEffect(() => {
    const href = THEME_FONT_STYLESHEETS[themeId]
    if (!href) return

    const linkId = `theme-font-${themeId}`
    if (document.getElementById(linkId)) return

    const link = document.createElement('link')
    link.id = linkId
    link.rel = 'stylesheet'
    link.href = href
    document.head.appendChild(link)
  }, [themeId])

  /* Apply body class for per-theme global selectors. */
  useEffect(() => {
    const body = document.body

    if (prevBodyClass.current) {
      body.classList.remove(prevBodyClass.current)
    }

    if (theme.bodyClass) {
      body.classList.add(theme.bodyClass)
    }

    prevBodyClass.current = theme.bodyClass
  }, [theme])

  const value = useMemo(() => ({
    themeId,
    theme,
    setThemeSource,
  }), [themeId, theme, setThemeSource])

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  )
}
