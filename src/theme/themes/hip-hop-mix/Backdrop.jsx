import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import { LEVELS } from '../../../data/levels'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'

const { duration: MIX_LENGTH, points: MIX_LEVELS } = LEVELS['hip-hop-mix']
// The hardest beats are the loudest fifth of the mix's own measured slices: the mix is mastered loud and flat, so a
// fixed level would mark nearly all of it or none of it.
const HARD = [...MIX_LEVELS].sort((a, b) => b - a)[Math.round(MIX_LEVELS.length * 0.2)]
const PULSE_GAP = 600

/**
 * A yellow legal pad: blue rules from below the header, and the red double margin line in the left gutter (at the
 * screen edge on phones), where no text sits. While the record plays, the margin thickens for a moment on the
 * hardest beats (ambient: full profile, reduced motion off, page visible). Nothing else on the page moves.
 */
export default function Backdrop() {
  const marginRef = useRef(null)
  const { ambient } = useThemeMotion()
  const { recordId, isPlaying, readTime, readDuration } = useThemePlayback()
  const live = ambient && isPlaying && recordId === 'hip-hop-mix'

  useEffect(() => {
    if (!live) {
      return undefined
    }

    const lines = marginRef.current.children
    let pulse = null
    let last = -Infinity
    let frame = requestAnimationFrame(function tick(now) {
      const length = readDuration() || MIX_LENGTH
      const slice = Math.min(MIX_LEVELS.length - 1, Math.max(0, Math.floor((readTime() / length) * MIX_LEVELS.length)))

      if (MIX_LEVELS[slice] >= HARD && now - last >= PULSE_GAP) {
        last = now
        pulse = animate(lines, {
          scaleX: [{ to: 2.2, duration: 140, ease: 'outQuad' }, { to: 1, duration: 400, ease: 'inOutSine' }],
          opacity: [{ to: 0.9, duration: 140, ease: 'outQuad' }, { to: 0.55, duration: 400, ease: 'inOutSine' }],
        })
      }

      frame = requestAnimationFrame(tick)
    })

    return () => {
      cancelAnimationFrame(frame)
      pulse?.revert()
    }
  }, [live, readTime, readDuration])

  return (
    <div className="hip-hop-mix-backdrop">
      <div className="hip-hop-mix-rules" />
      <div ref={marginRef} className="hip-hop-mix-margin">
        <span className="hip-hop-mix-margin__line" />
        <span className="hip-hop-mix-margin__line" />
      </div>
    </div>
  )
}
