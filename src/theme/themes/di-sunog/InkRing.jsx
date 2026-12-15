import { useEffect, useRef } from 'react'
import { animate } from 'animejs'
import { useSpring } from 'motion/react'
import useThemeMotion from '../../useThemeMotion'
import useInkLevel from './useInkLevel'
import BreatheRing from './vendor/BreatheRing'
import { ringPath } from './vendor/brushStroke'

// The page's dry brush bent round the platter: its blunt head at 12 o'clock, running 344 degrees clockwise, so the
// dry end stops just short of the head.
const RING = ringPath({ seed: 71, bristles: 12, dry: 0.35, taper: 0.5, flecks: 8, step: 10 })

/**
 * The deck slot: a white brushed ring on the black console, round the platter and under it. A faint dry trace of
 * the ring is there from the first frame; on the full profile a brush paints the ring in once after the wave, two
 * beats of the song, and while the record plays the ring breathes with its measured loudness.
 */
export default function InkRing() {
  const ref = useRef(null)
  const painted = useRef(false)
  const { ambient } = useThemeMotion()
  const scale = useSpring(1, { stiffness: 140, damping: 24 })

  useInkLevel((level, settle) => {
    if (level !== null) {
      scale.set(1 + 0.03 * level)
    } else if (settle) {
      scale.set(1)
    } else {
      scale.jump(1)
    }
  })

  // Marked done only when the paint-in completes: React's StrictMode runs a first effect twice in development.
  useEffect(() => {
    if (!ambient || painted.current) {
      return undefined
    }

    const ring = ref.current
    const finish = () => {
      ring.classList.remove('di-sunog-painting')
      ring.style.removeProperty('--di-sunog-paint')
    }

    ring.style.setProperty('--di-sunog-paint', '0')
    ring.classList.add('di-sunog-painted', 'di-sunog-painting')
    const paint = animate(ring, {
      '--di-sunog-paint': [0, 1],
      delay: 170,
      duration: 1360,
      ease: 'out(3)',
      onComplete: () => {
        painted.current = true
        finish()
      },
    })

    return () => {
      paint.revert()
      finish()
    }
  }, [ambient])

  return (
    <BreatheRing ref={ref} scale={scale} className="di-sunog-ring">
      <svg className="di-sunog-ring__trace" viewBox="0 0 100 100">
        <path d={RING} />
      </svg>
      <div className="di-sunog-ring__ink">
        <svg viewBox="0 0 100 100">
          <path d={RING} />
        </svg>
      </div>
    </BreatheRing>
  )
}
