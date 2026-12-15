import { useCallback, useEffect, useRef } from 'react'
import { animate, createTimer, spring, steps } from 'animejs'
import { prefersReducedMotion, readTime as readToken } from '../../../performance/motionTier'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { ID, onPulse } from './pulse'
import { shardBurst } from './vendor/ShardBurst'
import { TICKS, tickEnd, tickPath } from './vendor/TickRing'

/**
 * The deck slot: the strobe round the platter catches fire. Its 72 wedges light up in flame, tick by tick, as the
 * song plays, with a yellow tick at the front; on the song's big hits the burning ring punches out and jade rock
 * shards fly off it. The strobe is drawn here, under the mat and the record (see the .deck__strobe rule). Nothing
 * here carries text or numbers.
 */
export default function DeckRing() {
  const rootRef = useRef(null)
  const ringRef = useRef(null)
  const litRef = useRef(null)
  const headRef = useRef(null)
  const drawn = useRef(-1)
  const swept = useRef(false)
  const sweeping = useRef(false)
  const { ambient } = useThemeMotion()
  const { recordId, isPlaying, readTime, readDuration } = useThemePlayback()

  // The ticks for the part of this record already played: none before it starts.
  const ticksNow = useCallback(() => {
    const duration = readDuration()
    const time = readTime()

    if (recordId !== ID || !(duration > 0) || !(time > 0)) {
      return 0
    }

    return Math.min(TICKS, Math.ceil((TICKS * time) / duration))
  }, [recordId, readTime, readDuration])

  // Writes the two paths straight to the DOM, so React does not re-render for it.
  const draw = useCallback((n) => {
    if (n === drawn.current || !litRef.current || !headRef.current) {
      return
    }

    drawn.current = n

    if (n > 0) {
      litRef.current.setAttribute('d', tickPath(0, n, 37.8, 40.1))
      headRef.current.setAttribute('d', tickPath(n - 1, n, 37, 40.9))
    } else {
      litRef.current.removeAttribute('d')
      headRef.current.removeAttribute('d')
    }
  }, [])

  // Direct, on arrival: the ring sweeps to the time already played in 12 hard steps (at once under reduced
  // motion). The theme change mounts this inside its view transition callback, where reading a token would
  // restyle the whole page, so the timing is read on the next frame.
  useEffect(() => {
    if (swept.current) {
      return undefined
    }

    swept.current = true
    const target = ticksNow()

    if (target === 0 || prefersReducedMotion()) {
      draw(target)
      return undefined
    }

    let sweep = null
    sweeping.current = true
    draw(0)
    const frame = requestAnimationFrame(() => {
      const open = readToken('--t-open', 0)
      const counter = { n: 0 }
      const done = () => {
        sweeping.current = false
        draw(ticksNow())
      }

      if (!open) {
        done()
        return
      }

      sweep = animate(counter, {
        n: [0, target],
        duration: Math.round(open * 1.5),
        ease: steps(12),
        modifier: Math.round,
        onUpdate: () => draw(counter.n),
        onComplete: done,
      })
    })

    return () => {
      cancelAnimationFrame(frame)
      sweep?.revert()
      sweeping.current = false
    }
  }, [draw, ticksNow])

  // State: drawn again on every play, pause and record change. On the full profile, while the record plays, it
  // follows the time once a second. Elsewhere (reduced motion, lite, a hidden tab) the art stays still between
  // those changes.
  useEffect(() => {
    if (!sweeping.current) {
      draw(ticksNow())
    }

    if (!ambient || !isPlaying || recordId !== ID) {
      return undefined
    }

    const timer = createTimer({
      frameRate: 1,
      onUpdate: () => {
        if (!sweeping.current) {
          draw(ticksNow())
        }
      },
    })

    return () => timer.revert()
  }, [ambient, isPlaying, recordId, ticksNow, draw])

  // Ambient, on the song's hits (pulse.js): the ring punches out and back, and shards fly off its head tick.
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const root = rootRef.current
    const ring = ringRef.current
    let punch = null
    let stopShards = null

    const off = onPulse(({ index, impact }) => {
      if (!impact) {
        return
      }

      punch = animate(ring, {
        scale: [
          { to: 1.045, duration: 90, ease: 'out(3)' },
          { to: 1, duration: 260, ease: spring({ bounce: 0.45, duration: 260 }) },
        ],
      })

      const rect = root.getBoundingClientRect()

      if (drawn.current < 1 || rect.bottom < 0 || rect.top > window.innerHeight) {
        return
      }

      const end = tickEnd(drawn.current - 1, 40.9)
      stopShards?.()
      stopShards = shardBurst(root, {
        x: (end.x / 100) * rect.width,
        y: (end.y / 100) * rect.height,
        angle: end.angle,
        seed: index + 1,
      })
    })

    return () => {
      off()
      punch?.revert()
      stopShards?.()
    }
  }, [ambient])

  return (
    <div ref={rootRef} className="mad-technology-deck">
      <div className="mad-technology-deck__strobe" />
      <svg ref={ringRef} className="mad-technology-deck__ring" viewBox="0 0 100 100">
        <path ref={litRef} className="mad-technology-deck__lit" />
        <path ref={headRef} className="mad-technology-deck__head" />
      </svg>
    </div>
  )
}
