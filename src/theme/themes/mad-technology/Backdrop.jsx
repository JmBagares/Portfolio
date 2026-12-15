import { useEffect, useLayoutEffect, useRef } from 'react'
import { animate, createAnimatable, createTimer, spring, stagger } from 'animejs'
import cover from '../../../assets/BG/mad-technology.webp'
import { prefersReducedMotion, readTime as readToken } from '../../../performance/motionTier'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { SIDE_PATHS } from './art'
import { emitPulse, flare, heat, ID, IMPACTS, SLICES } from './pulse'
import { swayTongues } from './sway'
import { pinstripe } from './vendor/pinstripe'

// The cover's sky: fine plum lines rising to the right at 40°, one strong and one faint in every 8px. In the side
// margins the same lines print about three times as strong.
const TONE = { backgroundImage: pinstripe({ angle: 140, rgb: '58, 20, 38', strong: 0.102, faint: 0.051, period: 8 }) }
const GUTTER = { backgroundImage: pinstripe({ angle: 140, rgb: '58, 20, 38', strong: 0.278, faint: 0.141, period: 8 }) }
// The record's own cover (the owner's image, the same file as its sleeve), whole, in the corner box.
const CORNER = { backgroundImage: `url(${cover})` }

const FLAMES = SIDE_PATHS.map((d, i) => <path key={i} className="mad-technology-flame" d={d} />)

/**
 * The page background: the cover's line-tone sky, flame columns burning up both side margins (from 960px) and the
 * cover in a corner box (from 1360px). The flames rise when the record lands, sway while the theme is on, and
 * while the record plays they rise and fall with its loudness and spike on its loudest hits. One clock here reads
 * the record's time and pulses the band and the deck ring too (pulse.js).
 */
export default function Backdrop() {
  const ref = useRef(null)
  const sways = useRef([])
  const columns = useRef(null)
  const { ambient } = useThemeMotion()
  const { recordId, isPlaying, readTime, readDuration } = useThemePlayback()
  const playing = isPlaying && recordId === ID

  // Direct, on arrival (every profile; under reduced motion the tokens are 0s and the final pose shows at once):
  // the tongues rise from their bases one after another on a spring, and the corner box slaps down. This runs
  // inside the theme change's view transition callback, where reading a token would restyle the whole page, so
  // only the first pose is written here; the timing is read, and the motion started, on the next frame.
  useLayoutEffect(() => {
    if (prefersReducedMotion()) {
      return undefined
    }

    const root = ref.current
    const tongues = [...root.querySelectorAll('.mad-technology-flame')]
    const corner = root.querySelector('.mad-technology-corner')
    const pose = (flames, box) => {
      tongues.forEach((tongue) => {
        tongue.style.transform = flames
      })
      corner.style.transform = box
    }
    let rise = null
    let slap = null

    pose('scaleY(0)', 'scale(1.18) rotate(-7deg)')
    const frame = requestAnimationFrame(() => {
      const open = readToken('--t-open', 0)

      if (!open) {
        pose('', '')
        return
      }

      rise = animate(tongues, {
        scaleY: [0, 1],
        delay: stagger(Math.round(open * 0.12)),
        ease: spring({ bounce: 0.35, duration: Math.round(open * 1.26) }),
      })
      slap = animate(corner, {
        scale: [1.18, 1],
        rotate: [-7, 0],
        duration: Math.round(open * 0.78),
        ease: 'out(3)',
      })
    })

    return () => {
      cancelAnimationFrame(frame)
      rise?.revert()
      slap?.revert()
      pose('', '')
    }
  }, [])

  // Ambient: the tongues sway, at half speed while the record is paused.
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const list = swayTongues([...ref.current.querySelectorAll('.mad-technology-flame')], 0)
    sways.current = list

    return () => {
      list.forEach((sway) => sway.revert())
      sways.current = []
    }
  }, [ambient])

  useEffect(() => {
    sways.current.forEach((sway) => {
      sway.speed = playing ? 1 : 0.5
    })
  }, [ambient, playing])

  // Ambient: the columns' height, driven by the clock below.
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const animatable = createAnimatable(ref.current.querySelectorAll('.mad-technology-flames'), { scaleY: 600, ease: 'out(3)' })
    columns.current = animatable

    return () => {
      animatable.revert()
      columns.current = null
    }
  }, [ambient])

  // Ambient, while the record plays: 15 times a second, the slice of the song under the needle. On each new slice
  // the columns take its heat and the band and the deck ring hear about it; on an impact (a loud slice reached by
  // playing on, never by a seek) the columns spike first.
  useEffect(() => {
    const flames = columns.current

    if (!ambient || !playing || !flames) {
      return undefined
    }

    let last = -1
    let settle = null
    const clock = createTimer({
      frameRate: 15,
      onUpdate: () => {
        const duration = readDuration()

        if (!duration) {
          return
        }

        const index = Math.min(SLICES - 1, Math.max(0, Math.floor((readTime() / duration) * SLICES)))

        if (index === last) {
          return
        }

        let impact = false

        if (last >= 0 && index - last >= 1 && index - last <= 2) {
          for (let k = last + 1; k <= index; k++) {
            impact ||= IMPACTS.has(k)
          }
        }

        last = index

        if (impact) {
          flames.scaleY(1.16, 90)
          settle?.revert()
          settle = createTimer({ duration: 90, onComplete: () => flames.scaleY(flare(index), 500) })
        } else if (!settle || settle.completed) {
          flames.scaleY(flare(index))
        }

        emitPulse({ index, heat: heat(index), impact })
      },
    })

    return () => {
      clock.revert()
      settle?.revert()
      flames.scaleY(1, 400)
    }
  }, [ambient, playing, readTime, readDuration])

  return (
    <div ref={ref} className="mad-technology-backdrop" style={TONE}>
      <div className="mad-technology-gutter mad-technology-gutter--left" style={GUTTER} />
      <div className="mad-technology-gutter mad-technology-gutter--right" style={GUTTER} />
      <svg className="mad-technology-flames mad-technology-flames--left" viewBox="0 0 120 400" preserveAspectRatio="xMinYMax meet">
        {FLAMES}
      </svg>
      <svg className="mad-technology-flames mad-technology-flames--right" viewBox="0 0 120 400" preserveAspectRatio="xMaxYMax meet">
        <g transform="translate(120 0) scale(-1 1)">{FLAMES}</g>
      </svg>
      <div className="mad-technology-corner" style={CORNER} />
    </div>
  )
}
