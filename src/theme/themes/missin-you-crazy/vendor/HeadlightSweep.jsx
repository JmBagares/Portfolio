// Adapted from Watermelon UI "Stats 3" (https://ui.watermelon.sh).
// MIT License, Copyright (c) 2026 Watermelon Platform Contributors; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the sheen is kept, the soft band of light that crosses a metric card on hover (translateX -200%
// to 200%). Here it is a passing car's headlights crossing the whole window: anime.js moves it, a seeded timer
// starts it every 18 to 26 s instead of a hover, and it runs only while ambient motion is allowed. No cards,
// icons, letter-spacing hover or Tailwind; the colours are in theme-missin-you-crazy.css.
import { useEffect, useRef } from 'react'
import { animate, createTimer } from 'animejs'
import useThemeMotion from '../../../useThemeMotion'
import { mulberry32 } from '../../../seeded'

// The first car passes soon after the record lands, the next ones every 18 to 26 s.
const FIRST_WAIT = 6000
const SWEEP_TIME = 2400

export default function HeadlightSweep() {
  const beamRef = useRef(null)
  const { ambient } = useThemeMotion()

  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const beam = beamRef.current
    const random = mulberry32(26)
    let wait = null
    let sweep = null

    const schedule = (ms) => {
      wait = createTimer({
        duration: ms,
        onComplete: () => {
          sweep = animate(beam, {
            translateX: ['-200%', '200%'],
            duration: SWEEP_TIME,
            ease: 'inOutSine',
            onComplete: () => schedule(18000 + random() * 8000),
          })
        },
      })
    }

    schedule(FIRST_WAIT)

    return () => {
      wait?.revert()
      sweep?.revert()
      beam.removeAttribute('style')
    }
  }, [ambient])

  return (
    <div className="missin-you-crazy-sweep">
      <div ref={beamRef} className="missin-you-crazy-sweep__beam" />
    </div>
  )
}
