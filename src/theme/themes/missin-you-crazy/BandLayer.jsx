import { useEffect, useRef } from 'react'
import { createTimeline, createTimer, irregular, utils } from 'animejs'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { mulberry32 } from '../../seeded'
import { LOUD, levelAt, sliceAt } from './music.js'

const RUNS = 5
// A bead is drawn 12px across and scaled to 8 to 14px.
const BEAD_SIZE = 12
// The largest bead's width: the CSS insets each run by half of it, and a run starts at most this far from the right
// edge, so a bead never reaches past the band.
const BEAD_MAX = 14

/**
 * Side B is the glass up close: a fog glow behind the turntable, and big drops that run down slowly, each leaving a
 * thin wet trail that fades. While the record plays, a drop starts on each loud slice of it (five at most at once);
 * paused, one now and then. Ambient motion only, and only while the band is on screen.
 */
export default function BandLayer() {
  const ref = useRef(null)
  const { ambient } = useThemeMotion()
  const { isPlaying, readTime, readDuration, recordId } = useThemePlayback()
  const playingRef = useRef(isPlaying)

  useEffect(() => {
    playingRef.current = isPlaying
  }, [isPlaying])

  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const root = ref.current
    const runs = [...root.querySelectorAll('.missin-you-crazy-run')]
    const random = mulberry32(5)
    const running = new Map()
    let inView = false
    let lastRun = 0
    let lastSlice = -1

    const watcher = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
    })
    watcher.observe(root)

    const start = (now) => {
      const run = runs.find((candidate) => !running.has(candidate))

      if (!run || !inView) {
        return
      }

      const [trail, bead] = run.children
      const travel = 90 + random() * 170
      const duration = 4200 + random() * 3600
      const scale = (8 + random() * 6) / BEAD_SIZE
      // One ease for the bead and its trail, so the trail's end stays under the bead through every jerk.
      const ease = irregular(9, 1.4, Math.floor(random() * 1e9))

      lastRun = now
      utils.set(run, { x: random() * Math.max(0, root.clientWidth - BEAD_MAX), y: random() * Math.max(0, root.clientHeight - travel - 48) })

      const timeline = createTimeline({ onComplete: () => running.delete(run) })
        .add(bead, {
          y: { from: 0, to: travel, duration, ease },
          scale: { from: scale, to: scale, duration: 0 },
          opacity: [
            { from: 0, to: 1, duration: 500, ease: 'outQuad' },
            { to: 1, duration: duration - 1100 },
            { to: 0, duration: 600, ease: 'inQuad' },
          ],
        }, 0)
        .add(trail, {
          scaleY: { from: 0, to: travel, duration, ease },
          opacity: [
            { from: 1, to: 1, duration },
            { to: 0, duration: 2000, ease: 'linear' },
          ],
        }, 0)

      running.set(run, timeline)
    }

    const loop = createTimer({
      frameRate: 10,
      onUpdate: () => {
        const now = performance.now()

        if (!playingRef.current) {
          if (now - lastRun > 5200) {
            start(now)
          }
          return
        }

        const time = readTime()
        const duration = readDuration()
        const slice = sliceAt(recordId, time, duration)

        if (slice !== lastSlice) {
          lastSlice = slice

          if (levelAt(recordId, time, duration) >= LOUD) {
            start(now)
            return
          }
        }

        if (now - lastRun > 3200) {
          start(now)
        }
      },
    })

    return () => {
      loop.revert()
      watcher.disconnect()

      for (const timeline of running.values()) {
        timeline.revert()
      }

      for (const run of runs) {
        run.removeAttribute('style')

        for (const part of run.children) {
          part.removeAttribute('style')
        }
      }
    }
  }, [ambient, readTime, readDuration, recordId])

  return (
    <div ref={ref} className="missin-you-crazy-band">
      {/* Invisible at rest, so mounted only with ambient motion, after the wave. */}
      {ambient && Array.from({ length: RUNS }, (_, index) => (
        <span key={index} className="missin-you-crazy-run">
          <span className="missin-you-crazy-run__trail" />
          <span className="missin-you-crazy-run__bead" />
        </span>
      ))}
    </div>
  )
}
