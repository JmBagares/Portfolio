import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import themes, { THEME_DEFAULT } from './themeConfig'

const ThemeContext = createContext(null)

const THEME_FONT_STYLESHEETS = {
  happiness: 'https://fonts.googleapis.com/css2?family=Quicksand:wght@600;700&display=swap',
  'missin-you-crazy': 'https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;800&display=swap',
  'hip-hop-mix': 'https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap',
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

    // Cross-fade between themes where the browser can; otherwise switch at once.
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
