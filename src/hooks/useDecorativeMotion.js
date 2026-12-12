import { useSyncExternalStore } from 'react'
import { allowsDecorativeMotion } from '../performance/motionTier'

function subscribe(onChange) {
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  // PerformanceProvider rewrites data-performance when the profile changes.
  const observer = new MutationObserver(onChange)

  motionQuery.addEventListener?.('change', onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-performance'] })

  return () => {
    motionQuery.removeEventListener?.('change', onChange)
    observer.disconnect()
  }
}

/**
 * True when decorative motion may run: the full performance profile with
 * reduced motion off. False on the server and in the first browser render,
 * so the pre-rendered page and hydration agree; a component that swaps a
 * plain element for an animated one does so right after hydration.
 */
export default function useDecorativeMotion() {
  return useSyncExternalStore(subscribe, allowsDecorativeMotion, () => false)
}
