import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createTimer } from 'animejs'
import { LEVELS } from '../../../data/levels'
import { BEE_FLIGHTS } from './art'

const { duration: MEASURED, points: POINTS } = LEVELS.happiness
const SWAY = 1.52 // seconds for the flowers to sway there and back
const TAU = Math.PI * 2

/**
 * While `active`, and while the record plays, calls `apply(element, { level, sway, late })` 30 times a second:
 * `level` is the record's measured loudness at the playing time (0 to 1, smoothed), `sway` and `late` a swing from
 * -1 to 1 that is wider the louder the record, `late` a quarter of a swing behind. `apply` writes a few transforms
 * or opacities straight onto its own elements (no inherited variables, so nothing else restyles). On pause the
 * values ease back to 0, then the loop stops; with `active` false it is gone and `apply(element, null)` clears.
 */
export function useMusicLevel(ref, active, isPlaying, readTime, readDuration, apply) {
  const playing = useRef(isPlaying)
  const loop = useRef(null)

  useEffect(() => {
    playing.current = isPlaying
    if (isPlaying) {
      loop.current?.resume()
    }
  }, [isPlaying])

  useEffect(() => {
    const element = ref.current

    if (!active || !element) {
      return undefined
    }

    let level = 0
    let energy = 0
    const timer = createTimer({
      frameRate: 30,
      autoplay: playing.current,
      onUpdate: (self) => {
        const time = readTime()
        const length = readDuration() || MEASURED
        const index = Math.min(POINTS.length - 1, Math.max(0, Math.floor((time / length) * POINTS.length)))
        level += ((playing.current ? POINTS[index] : 0) - level) * 0.2
        energy += ((playing.current ? 1 : 0) - energy) * 0.12

        if (!playing.current && energy < 0.005) {
          apply(element, null)
          self.pause()
          return
        }

        const angle = (time * TAU) / SWAY
        const reach = energy * (0.35 + 0.65 * level)
        apply(element, { level: level * energy, sway: Math.sin(angle) * reach, late: Math.sin(angle - TAU / 4) * reach })
      },
    })
    loop.current = timer

    return () => {
      timer.revert()
      loop.current = null
      apply(element, null)
    }
  }, [ref, active, readTime, readDuration, apply])
}

/** A skew that leans an element from its bottom edge (its transform-origin), or none. */
export const lean = (degrees) => (degrees ? `skewX(${degrees.toFixed(2)}deg)` : '')

/** Whether the element is on screen (an IntersectionObserver on the element itself; false until it reports). */
export function useOnScreen(ref) {
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    const element = ref.current

    if (!element || typeof IntersectionObserver !== 'function') {
      return undefined
    }

    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])

  return onScreen
}

/**
 * While `active`, whether Side B's solid field (.happiness-cover, in the band layer) fills the window from top to
 * bottom, so the sky behind it cannot be seen: two IntersectionObservers, on thin strips along the window's top and
 * bottom edges.
 */
export function useSkyCovered(active) {
  const [covered, setCovered] = useState(false)

  useEffect(() => {
    const cover = active ? document.querySelector('.happiness-cover') : null

    if (!cover || typeof IntersectionObserver !== 'function') {
      return undefined
    }

    const edges = [false, false]
    const observers = ['0px 0px -99% 0px', '-99% 0px 0px 0px'].map((rootMargin, i) => {
      const observer = new IntersectionObserver(([entry]) => {
        edges[i] = entry.isIntersecting
        setCovered(edges[0] && edges[1])
      }, { rootMargin })
      observer.observe(cover)
      return observer
    })
    return () => observers.forEach((observer) => observer.disconnect())
  }, [active])

  return active && covered
}

// The margins beside the page's column are wide enough for drawings from 1360px up (the column is 1120px).
const WIDE = '(min-width: 1360px)'

function subscribeWide(onChange) {
  const query = window.matchMedia(WIDE)
  query.addEventListener('change', onChange)
  return () => query.removeEventListener('change', onChange)
}

const readWide = () => window.matchMedia(WIDE).matches

/** Whether the margins show (false on the server). */
export function useWide() {
  return useSyncExternalStore(subscribeWide, readWide, () => false)
}

// The ambient motion is Web Animations of transforms on elements that are layers of their own, so it runs on the
// compositor: no script, style, layout or paint on the main thread per frame. Each returns its animations; the
// caller cancels them, which puts the inline resting transform back.

/** Sends every bee (.happiness-bee) inside `root` round its flight (art.js, BEE_FLIGHTS), each on its own period. */
export function flyBees(root, periods) {
  return [...root.querySelectorAll('.happiness-bee')].map((bee, i) =>
    bee.animate(BEE_FLIGHTS[bee.dataset.flight], { duration: periods[i % periods.length], iterations: Infinity }),
  )
}

/** Moves an element's transform from `from` to `to` and back, slowly, for as long as it runs. */
export function drift(element, from, to, duration) {
  return element.animate([{ transform: from }, { transform: to }], {
    duration,
    iterations: Infinity,
    direction: 'alternate',
    easing: 'ease-in-out',
  })
}
