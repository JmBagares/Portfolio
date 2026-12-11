import { useEffect, useRef } from 'react'

// How far above the bottom of the window a block's top edge has to be before
// its entrance plays, as a percentage of the window's height. The entrances
// move things without hiding them, so they are only seen once the block is
// properly on screen: any closer to the bottom edge and the rule under a
// section header is still below the fold while it draws.
const REVEAL_LINE = 30

/**
 * Scroll entrance for a section-level block.
 *
 * The hook only sets classes: `reveal` on a block that starts below the
 * screen, and `is-visible` once its top edge passes the reveal line. The CSS
 * turns those into --drawn (0, then 1), which rules and [data-cue] children
 * read with a default of 1. Nothing is ever made transparent, and a block
 * this hook never touches is fully drawn.
 *
 * It does nothing unless the page is on the full performance profile with
 * reduced motion off.
 */
export default function useReveal() {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current

    if (!element || !('IntersectionObserver' in window)) {
      return undefined
    }

    const isFull = document.documentElement.dataset.performance === 'full'
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!isFull || prefersReducedMotion) {
      return undefined
    }

    let isArmed = false

    // The root reaches far above the window, so "intersecting" means the top
    // edge is at or above the reveal line. A fling, the End key or an anchor
    // jump past the block therefore still resolves it.
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1]

        if (entry.isIntersecting) {
          if (isArmed) {
            element.classList.add('is-visible')
          }

          stop()
          return
        }

        // Arm only what is fully below the window. A block whose top is
        // already on screen keeps its finished look.
        if (!isArmed && entry.boundingClientRect.top >= window.innerHeight) {
          isArmed = true
          element.classList.add('reveal')
        }
      },
      { rootMargin: `100000px 0px -${REVEAL_LINE}% 0px` },
    )

    // The web fonts make the hero taller when they arrive, which can push a
    // block that was on screen at the first reading below the window.
    // Observing it afresh reads its position again, so it can still be armed.
    function readAgain() {
      if (!isArmed) {
        observer.unobserve(element)
        observer.observe(element)
      }
    }

    function stop() {
      observer.disconnect()
      document.fonts?.removeEventListener('loadingdone', readAgain)
    }

    observer.observe(element)
    document.fonts?.addEventListener('loadingdone', readAgain)

    return () => {
      stop()
      element.classList.remove('reveal', 'is-visible')
    }
  }, [])

  return ref
}
