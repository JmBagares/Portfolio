import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import themes, { THEME_DEFAULT } from './themeConfig.js'
import { prefetchTheme, prepareTheme } from './loadTheme.js'

const ThemeStateContext = createContext(null)
const ThemeActionsContext = createContext(null)

// How long a press or drop still counts as what caused a theme change.
const WAVE_POINT_MAX_AGE = 1000

// On phones the picture the browser takes of the page also runs under its own
// bars, so the wave grows this much further than the window's corners.
const WAVE_MARGIN = 64

// A theme that took longer than this to arrive cross-fades in instead: by then
// the visitor no longer links the change to their tap.
const FADE_AFTER = 8000

// A finger that moved further than this between down and up was scrolling.
const TAP_SLOP = 10

// The longest the wave waits, on the lite profile, for the deck to finish
// starting its record.
const DECK_WAIT = 800

const DEFAULT_APPLIED = { id: THEME_DEFAULT, manifest: themes[THEME_DEFAULT], Backdrop: null, BandLayer: null, slots: null }

/**
 * Where the theme wave will start, read when the theme is asked for: the
 * point just pressed or dropped on, else the middle of the control that has
 * focus (a sleeve chosen with the keyboard), else the middle of the window.
 */
function readWavePoint(lastPoint) {
  if (lastPoint && performance.now() - lastPoint.time < WAVE_POINT_MAX_AGE) {
    return { x: lastPoint.x, y: lastPoint.y }
  }

  const focused = document.activeElement

  if (focused && focused !== document.body) {
    const rect = focused.getBoundingClientRect()
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
  }

  return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
}

/**
 * The point is kept inside the window and the radius ends at the farthest
 * corner, so the circle is still spreading across the window for the whole
 * of the wave. A fixed, larger radius would cover the window long before the
 * wave ends, and the page takes no input until it does.
 */
function setWaveVars(root, point) {
  const width = window.innerWidth
  const height = window.innerHeight
  const x = Math.round(Math.min(Math.max(point.x, 0), width))
  const y = Math.round(Math.min(Math.max(point.y, 0), height))
  const radius = Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y))) + WAVE_MARGIN

  root.style.setProperty('--wave-x', `${x}px`)
  root.style.setProperty('--wave-y', `${y}px`)
  root.style.setProperty('--wave-r', `${radius}px`)
}

function canTransition() {
  return typeof document.startViewTransition === 'function'
    && !document.hidden
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/* Browsers without native scroll anchoring (Safari): the headings of the new
   theme may be taller or shorter, so the content under the header is kept in
   place by hand. */
function readScrollAnchor() {
  if (CSS.supports?.('overflow-anchor', 'auto')) {
    return null
  }

  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0
  const element = document.elementFromPoint(window.innerWidth / 2, Math.min(headerBottom + 1, window.innerHeight - 1))
  return element ? { element, top: element.getBoundingClientRect().top } : null
}

function restoreScrollAnchor(anchor) {
  if (!anchor?.element.isConnected) {
    return
  }

  const delta = anchor.element.getBoundingClientRect().top - anchor.top

  if (Math.abs(delta) >= 1) {
    // Instant: the page scrolls smoothly outside reduced motion.
    window.scrollBy({ top: delta, behavior: 'instant' })
  }
}

/**
 * The applied theme and its phase: { applied: { id, manifest, Backdrop,
 * BandLayer, slots }, phase: 'entering' | 'settled' }. `applied` is the
 * default on the server and in the first browser render.
 */
// Contexts and provider intentionally share a module so consumers import one public theme API.
// eslint-disable-next-line react-refresh/only-export-components
export function useThemeState() {
  const context = useContext(ThemeStateContext)
  if (!context) throw new Error('useThemeState must be used inside <ThemeProvider>')
  return context
}

/** { setThemeSource }, stable for the life of the page. */
// eslint-disable-next-line react-refresh/only-export-components
export function useThemeActions() {
  const context = useContext(ThemeActionsContext)
  if (!context) throw new Error('useThemeActions must be used inside <ThemeProvider>')
  return context
}

/**
 * Read the current theme from context.
 * Returns { themeId, theme, setThemeSource }
 *   themeId        – the applied theme's id (e.g. 'happiness')
 *   theme          – the applied theme's manifest (src/theme/themeConfig.js)
 *   setThemeSource – call with { songId } to ask for that record's theme
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const { applied } = useThemeState()
  const { setThemeSource } = useThemeActions()
  return { themeId: applied.id, theme: applied.manifest, setThemeSource }
}

/**
 * Applies the theme of the record on the deck. A request first loads the
 * theme (its code with its CSS, and its font up to a short wait); then the
 * theme wave starts, and inside its callback data-theme flips and React
 * commits the new pills, background and band art at once. The wave's old
 * picture is entirely the old theme and its new picture entirely the new one.
 */
export function ThemeProvider({ children }) {
  const [applied, setApplied] = useState(DEFAULT_APPLIED)
  const [phase, setPhase] = useState('settled')
  // The theme most recently asked for, and a token that drops older requests.
  const request = useRef({ id: THEME_DEFAULT, token: 0 })
  // The theme of the latest commit (it may still be waiting for its wave).
  const committedId = useRef(THEME_DEFAULT)
  const commits = useRef(0)
  const lastPoint = useRef(null)
  // Whether the deck is still starting the record that asked for the theme,
  // and the waves waiting for it to finish.
  const deck = useRef({ starting: false, waiting: new Set() })

  /* On the lite profile the deck's start (the record cueing, then the render
     that sets it spinning) commits before the wave begins, up to DECK_WAIT. A
     render still pending when the wave's callback runs would be rendered
     inside it, while the page is frozen between the two pictures: on a slow
     phone that is most of the callback. The full profile does not wait: its
     callback is short anyway, and a wave held back would start on the
     record's spin-up and the tonearm's swing. */
  const deckStarted = useCallback(() => new Promise((resolve) => {
    if (!deck.current.starting) {
      resolve()
      return
    }

    const done = () => {
      clearTimeout(timer)
      deck.current.waiting.delete(done)
      resolve()
    }
    const timer = setTimeout(done, DECK_WAIT)
    deck.current.waiting.add(done)
  }), [])

  const commitTheme = useCallback((loaded, wanted) => {
    const root = document.documentElement
    commits.current += 1
    const commit = commits.current
    committedId.current = loaded.id

    const run = () => {
      const anchor = readScrollAnchor()
      // Work React still has pending (the deck's clock ticks four times a
      // second) commits first, under the old theme. Committed with the theme,
      // after data-theme flips, a style read in it (the deck reads its tokens)
      // would make the browser restyle the whole page inside this callback.
      flushSync(() => {
        setPhase('entering')
      })
      // Before React commits: a background that reads the tokens in a layout
      // effect (a canvas, say) then sees the new theme's values.
      root.dataset.theme = loaded.id
      root.dataset.themePhase = 'entering'
      // A newer pick may already be loading; its cue stays.
      if (root.dataset.themePending === loaded.id) {
        delete root.dataset.themePending
      }
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', loaded.manifest.themeColor)
      flushSync(() => {
        setApplied(loaded)
      })
      restoreScrollAnchor(anchor)
    }

    // A newer commit may have started meanwhile; only the newest one settles.
    const settle = () => {
      if (commit !== commits.current) {
        return
      }

      root.dataset.themePhase = 'settled'
      delete root.dataset.themeTransition
      root.style.removeProperty('--wave-x')
      root.style.removeProperty('--wave-y')
      root.style.removeProperty('--wave-r')
      setPhase('settled')
    }

    // Reduced motion, a hidden tab or no View Transitions: the theme switches at once.
    if (!canTransition()) {
      run()
      settle()
      return
    }

    // Where the browser can, the new theme spreads in a circle from the point
    // touched (a plain cross-fade on the lite profile; see "Theme wave" in
    // index.css).
    setWaveVars(root, wanted.point)
    root.dataset.themeTransition = performance.now() - wanted.requestedAt > FADE_AFTER ? 'fade' : 'wave'

    try {
      const transition = document.startViewTransition(run)
      transition.ready.catch(() => {})
      transition.finished.then(settle, settle)
    } catch {
      run()
      settle()
    }
  }, [])

  /**
   * Called by the player to signal a theme change. If songId maps to a known
   * theme, that theme is loaded and applied. Otherwise the default returns.
   * `starting` is true while the deck is still starting the record.
   */
  const setThemeSource = useCallback(({ songId, starting = false }) => {
    const id = songId && songId !== THEME_DEFAULT && themes[songId] ? songId : THEME_DEFAULT

    deck.current.starting = starting
    if (!starting) {
      deck.current.waiting.forEach((done) => done())
    }

    if (id === request.current.id) {
      return
    }

    const root = document.documentElement
    const token = request.current.token + 1

    // Back to the theme already applied while another was loading: that one is dropped.
    if (id === committedId.current) {
      request.current = { id, token }
      delete root.dataset.themePending
      return
    }

    const wanted = { id, token, point: readWavePoint(lastPoint.current), requestedAt: performance.now() }
    request.current = wanted

    if (id === THEME_DEFAULT) {
      delete root.dataset.themePending
    } else {
      root.dataset.themePending = id
    }

    const profile = root.dataset.performance === 'lite' ? 'lite' : 'full'
    prepareTheme(id, profile).then(
      async (loaded) => {
        if (profile === 'lite') {
          await deckStarted()
        }
        if (request.current.token === token) {
          commitTheme(loaded, wanted)
        }
      },
      () => {
        // Offline, or a deploy changed the files: the page stays as it is, and
        // the next pick of the record tries again.
        if (request.current.token === token) {
          delete root.dataset.themePending
          request.current = { id: committedId.current, token }
        }
      },
    )
  }, [commitTheme, deckStarted])

  /* Remember where the visitor last pressed or dropped something, so whatever
     changes the theme (a sleeve, a console button, the now-playing bar, a
     record dropped on the platter) needs no code of its own for the wave to
     start under the pointer. And start loading a theme as soon as the gesture
     that may pick it begins: a press with a mouse or pen (a drag to the
     platter then has the whole drag), a tap of a finger that did not scroll,
     or Enter or Space on the control. */
  useEffect(() => {
    let touch = null

    const prefetchFrom = (target) => {
      const control = target instanceof Element ? target.closest('[data-theme-prefetch]') : null
      const id = control?.getAttribute('data-theme-prefetch')

      if (id) {
        prefetchTheme(id)
      }
    }

    const handlePointerDown = (event) => {
      lastPoint.current = { x: event.clientX, y: event.clientY, time: performance.now() }

      if (event.pointerType === 'touch') {
        touch = { id: event.pointerId, x: event.clientX, y: event.clientY }
      } else {
        prefetchFrom(event.target)
      }
    }

    const handlePointerUp = (event) => {
      if (!touch || touch.id !== event.pointerId) {
        return
      }

      const moved = Math.hypot(event.clientX - touch.x, event.clientY - touch.y)
      touch = null

      if (moved < TAP_SLOP) {
        prefetchFrom(event.target)
      }
    }

    const handleDrop = (event) => {
      lastPoint.current = { x: event.clientX, y: event.clientY, time: performance.now() }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        prefetchFrom(event.target)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown, { capture: true, passive: true })
    document.addEventListener('pointerup', handlePointerUp, { capture: true, passive: true })
    document.addEventListener('drop', handleDrop, { capture: true })
    document.addEventListener('keydown', handleKeyDown, { capture: true })

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown, { capture: true })
      document.removeEventListener('pointerup', handlePointerUp, { capture: true })
      document.removeEventListener('drop', handleDrop, { capture: true })
      document.removeEventListener('keydown', handleKeyDown, { capture: true })
    }
  }, [])

  const state = useMemo(() => ({ applied, phase }), [applied, phase])
  const actions = useMemo(() => ({ setThemeSource }), [setThemeSource])

  return (
    <ThemeActionsContext.Provider value={actions}>
      <ThemeStateContext.Provider value={state}>
        {children}
      </ThemeStateContext.Provider>
    </ThemeActionsContext.Provider>
  )
}
