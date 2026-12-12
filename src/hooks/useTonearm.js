import { useEffect, useRef } from 'react'
import { animate, createTimeline, spring, utils } from 'animejs'
import { readTime } from '../performance/motionTier'

// The arm at rest and on the outer edge of a record, in degrees: the same
// numbers as armAngle in VinylPlayer.jsx.
const REST = 0
const EDGE = 15.5

// A move further than this (a needle drop, the side starting over) is lifted
// and swung; anything shorter glides on with the record.
const JUMP = 0.75

/**
 * Moves the tonearm like a real one. When a record goes on, the arm lifts,
 * swings over to the edge and drops onto it with a small spring. While the
 * record plays it glides inwards with the progress, however often that
 * updates. A jump to another point of the side, a new record under the arm
 * and the record coming off are lifted and swung the same way.
 *
 *   angle  where the arm belongs (armAngle in VinylPlayer.jsx)
 *   side   what is under the needle (the loaded record's id), or null while
 *          the arm is at rest
 *
 * Returns a ref for .tonearm. While anime.js drives the arm it carries
 * data-arm="js" and an inline transform, and the CSS turns the arm's own
 * transition off: a transition would smear every frame anime.js writes.
 * Under reduced motion the hook leaves the arm alone and the CSS sets it
 * straight to --arm-angle.
 *
 * The lift is --lift on the arm, 0 down and 1 up, which the CSS turns into
 * the size of the head and the shadow under it. Every move answers something
 * the visitor did, so it runs on every profile, timed from --t-open.
 */
export default function useTonearm(angle, side) {
  const ref = useRef(null)
  const wanted = useRef({ angle, side })
  const moveRef = useRef(null)

  useEffect(() => {
    const arm = ref.current

    if (!arm) {
      return undefined
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let stop = null

    const start = () => {
      if (reduceMotion.matches) {
        return
      }

      let at = wanted.current
      // Where the arm is going: the end of the cue or glide under way.
      let heading = at.angle
      let cue = null
      let glide = null

      // anime.js reads a transform from the inline style only, so the arm
      // starts from the angle the CSS has it at.
      arm.dataset.arm = 'js'
      arm.style.transform = `rotate(${at.angle}deg)`

      const glideTo = (to) => {
        heading = to
        glide = animate(arm, { rotate: to, duration: readTime('--t-open', 600), ease: 'out(2)' })
      }

      const cueTo = (to) => {
        const open = readTime('--t-open', 600)
        const from = parseFloat(utils.get(arm, 'rotate')) || 0
        const reach = Math.min(Math.abs(to - from) / EDGE, 1)

        heading = to
        glide?.cancel()
        cue?.cancel()
        cue = createTimeline({
          onComplete: () => {
            cue = null

            // The record played on while the arm was in the air.
            if (at.angle !== heading) {
              glideTo(at.angle)
            }
          },
        })
          .add(arm, { '--lift': 1, duration: open * 0.35, ease: 'out(2)' })
          .add(arm, { rotate: to, duration: open * (0.5 + 0.9 * reach), ease: 'inOut(2)' })
          .add(arm, { '--lift': 0, ease: spring({ bounce: 0.5, duration: open * 0.6 }) })
      }

      moveRef.current = (next) => {
        const isNewSide = next.side !== at.side
        at = next

        if (isNewSide || Math.abs(next.angle - heading) > JUMP) {
          cueTo(next.side === null ? REST : next.angle)
        } else if (!cue && next.angle !== heading) {
          glideTo(next.angle)
        }
      }

      stop = () => {
        moveRef.current = null
        cue?.cancel()
        glide?.cancel()
        arm.style.removeProperty('transform')
        arm.style.removeProperty('--lift')
        delete arm.dataset.arm
      }
    }

    // Reduced motion switched on or off during the visit.
    const restart = () => {
      stop?.()
      stop = null
      start()
    }

    start()
    reduceMotion.addEventListener('change', restart)

    return () => {
      reduceMotion.removeEventListener('change', restart)
      stop?.()
    }
  }, [])

  useEffect(() => {
    wanted.current = { angle, side }
    moveRef.current?.(wanted.current)
  }, [angle, side])

  return ref
}
