import { useEffect, useRef } from 'react'
import { animate, createTimer } from 'animejs'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { LEVELS } from '../../../data/levels'

const { duration: DURATION, points: POINTS } = LEVELS['di-sunog']
const SORTED = [...POINTS].sort((a, b) => a - b)
const FLOOR = SORTED[Math.floor(0.1 * (SORTED.length - 1))] // the quiet tenth of the record reads as 0
const PEAK = SORTED[SORTED.length - 1]

// The strokes' length at rest, as a share of their full length.
const REACH_REST = 0.94

function levelAt(time, duration) {
  const f = Math.min(Math.max(time / (duration || DURATION), 0), 1) * (POINTS.length - 1)
  const i = Math.floor(f)
  const v = POINTS[i] + (POINTS[Math.min(i + 1, POINTS.length - 1)] - POINTS[i]) * (f - i)
  return Math.min(Math.max((v - FLOOR) / (PEAK - FLOOR), 0), 1)
}

/**
 * The record's measured loudness where it is playing now, for the art to breathe with.
 * onLevel(n), n from 0 to 1, 20 times a second while the record plays and ambient motion may run. When that
 * stops: onLevel(null, true) if the record paused (the art may settle back), onLevel(null, false) if ambient
 * motion turned off (reduced motion, the lite profile, a hidden tab: the art goes to rest at once).
 */
export default function useInkLevel(onLevel) {
  const { ambient } = useThemeMotion()
  const { isPlaying, readTime, readDuration } = useThemePlayback()
  const callback = useRef(onLevel)

  useEffect(() => {
    callback.current = onLevel
  })

  useEffect(() => {
    if (!ambient || !isPlaying) {
      callback.current(null, ambient)
      return undefined
    }

    let smooth = null
    const timer = createTimer({
      frameRate: 20,
      onUpdate: () => {
        const n = levelAt(readTime(), readDuration())
        smooth = smooth === null ? n : smooth + (n - smooth) * 0.25
        callback.current(smooth)
      },
    })

    return () => timer.revert()
  }, [ambient, isPlaying, readTime, readDuration])
}

/**
 * The reach of the page's and the band's strokes: --di-sunog-reach on the element, 0.9 + 0.14 x the level while
 * the record plays, so each stroke stretches from its head. On a pause the ink settles back to rest; with ambient
 * motion off it is at rest at once.
 */
export function useInkReach(ref) {
  const settling = useRef(null)
  const moved = useRef(false)

  useInkLevel((level, settle) => {
    const element = ref.current

    if (!element) {
      return
    }

    settling.current?.cancel()
    settling.current = null

    if (level !== null) {
      element.style.setProperty('--di-sunog-reach', (0.9 + 0.14 * level).toFixed(3))
      moved.current = true
    } else if (settle && moved.current) {
      settling.current = animate(element, {
        '--di-sunog-reach': REACH_REST,
        duration: 1200,
        ease: 'out(3)',
        onComplete: () => element.style.removeProperty('--di-sunog-reach'),
      })
      moved.current = false
    } else {
      element.style.removeProperty('--di-sunog-reach')
      moved.current = false
    }
  })

  useEffect(() => () => settling.current?.revert(), [])
}
