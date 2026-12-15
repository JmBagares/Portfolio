import { useMemo, useSyncExternalStore } from 'react'
import { readTime } from '../performance/motionTier'

function subscribe(onChange) {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  // A record's tokens come with its data-theme, which flips inside the theme
  // wave; they are read once the wave has settled (data-theme-phase), so the
  // labels do not re-render while the page is held for the wave.
  // PerformanceProvider writes data-performance.
  const observer = new MutationObserver(() => {
    if (document.documentElement.dataset.themePhase !== 'entering') {
      onChange()
    }
  })

  motionQuery.addEventListener('change', onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme-phase', 'data-performance'] })

  return () => {
    motionQuery.removeEventListener('change', onChange)
    observer.disconnect()
  }
}

// --t-move is a calc() of --reveal-time, and reading a custom property does
// not resolve calc(). --t-open is --reveal-time itself, so the time is read
// from it: 0.7 of it, as --t-move is on the full profile.
function readTokens() {
  const ease = getComputedStyle(document.documentElement).getPropertyValue('--ease').trim()
  return `${readTime('--t-open', 600) * 0.7}|${ease}`
}

const DEFAULT_TOKENS = '420|cubic-bezier(0.2, 0.8, 0.2, 1)'

/**
 * A Motion transition timed by the site's tokens, for a change the visitor
 * caused (a label after a tap): the current record's --t-move and --ease,
 * shorter on the lite profile, and none at all under reduced motion, where
 * the change then happens at once.
 */
export default function useTokenTransition() {
  const tokens = useSyncExternalStore(subscribe, readTokens, () => DEFAULT_TOKENS)

  return useMemo(() => {
    const [time, ease] = tokens.split('|')
    const ms = Number(time)

    if (!(ms > 0)) {
      return { duration: 0 }
    }

    const curve = ease.match(/^cubic-bezier\(([^)]*)\)$/)?.[1].split(',').map(Number)
    const isCurve = curve?.length === 4 && curve.every(Number.isFinite)

    return { duration: ms / 1000, ease: isCurve ? curve : 'easeOut' }
  }, [tokens])
}
