import { useSyncExternalStore } from 'react'
import { useThemeState } from './ThemeContext'

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'
const FINE_POINTER = '(hover: hover) and (pointer: fine)'
const AMBIENT = 1
const POINTER = 2

function subscribe(onChange) {
  const reduced = window.matchMedia(REDUCED_MOTION)
  const fine = window.matchMedia(FINE_POINTER)
  // PerformanceProvider rewrites data-performance when the profile changes.
  const observer = new MutationObserver(onChange)

  reduced.addEventListener?.('change', onChange)
  fine.addEventListener?.('change', onChange)
  document.addEventListener('visibilitychange', onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-performance'] })

  return () => {
    reduced.removeEventListener?.('change', onChange)
    fine.removeEventListener?.('change', onChange)
    document.removeEventListener('visibilitychange', onChange)
    observer.disconnect()
  }
}

// Both answers in one number, so one store serves them.
function readFlags() {
  const ambient = document.documentElement.dataset.performance === 'full'
    && !window.matchMedia(REDUCED_MOTION).matches
    && !document.hidden

  return (ambient ? AMBIENT : 0) | (window.matchMedia(FINE_POINTER).matches ? POINTER : 0)
}

/**
 * The motion tiers for theme art (README "Motion"):
 *   ambient – idle loops and music-reactive motion may run: the full profile,
 *             reduced motion off, the theme settled (its wave is over) and
 *             the page visible. Start loops when it turns true and stop them
 *             in the effect's cleanup when it turns false.
 *   pointer – a mouse or trackpad: (hover: hover) and (pointer: fine).
 * Both are false on the server and in the first browser render.
 */
export default function useThemeMotion() {
  const { phase } = useThemeState()
  const flags = useSyncExternalStore(subscribe, readFlags, () => 0)

  return {
    ambient: Boolean(flags & AMBIENT) && phase === 'settled',
    pointer: Boolean(flags & POINTER),
  }
}
