import { useEffect, useRef, useState } from 'react'
import { createAnimatable, createTimer } from 'animejs'
import { LEVELS } from '../../../data/levels'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { hangingSmoke, levelRange, nextStrike, risingSmoke, strikeTimes } from './scene'
import PuffGroup from './vendor/PuffGroup'

const RECORD = LEVELS.doomsday
const STRIKES = strikeTimes(RECORD)
const RANGE = levelRange(RECORD.points)

// The cover's red smoke: a bank hanging from the band's top edge, and two rising from its bottom corners.
const TOP = hangingSmoke(7, { count: 8, width: 1600, r: [44, 84], y: [10, 70], holes: 6 })
const LEFT = risingSmoke(13, { count: 4, r: [50, 110], holes: 2 })
const RIGHT = risingSmoke(31, { count: 4, r: [50, 110], holes: 2 })

// The ripple lands with the page's first strike, two beats after the theme settles.
const ARRIVAL_MS = 1260

const sliceAt = (time) => Math.min(RECORD.points.length - 1, Math.max(0, Math.floor((time / RECORD.duration) * RECORD.points.length)))

// The banks breathe between 0.97 and 1.03 with the record's own loudness range.
function breathAt(slice) {
  const level = (RECORD.points[slice] - RANGE.low) / (RANGE.high - RANGE.low)
  return 0.97 + 0.06 * Math.min(1, Math.max(0, level))
}

function Bank({ bank }) {
  return (
    <g className="doomsday-band-breath">
      <path className="doomsday-smoke" d={bank.smoke} />
      <path className="doomsday-pocket" d={bank.pockets} />
    </g>
  )
}

const BILLOWS = TOP.map((billow, index) => (
  <g key={index}>
    <path className="doomsday-smoke" d={billow.smoke} />
    {billow.pocket ? <path className="doomsday-pocket" d={billow.pocket} /> : null}
  </g>
))

/**
 * Side B's smoke on the hood's teal. On each strike of the page's lightning the top bank ripples from left to
 * right (Motion Primitives' AnimatedGroup), and while the record plays every bank breathes with its loudness.
 * Ambient motion only; the banks hold still otherwise, as plain markup (the ripple's Motion parts mount only once
 * ambient motion starts, after the wave).
 */
export default function BandLayer() {
  const ref = useRef(null)
  const arrivedRef = useRef(false)
  const [ripple, setRipple] = useState(0)
  const { ambient } = useThemeMotion()
  const { isPlaying, readTime } = useThemePlayback()

  useEffect(() => {
    if (!ambient || arrivedRef.current) {
      return undefined
    }

    const arrival = createTimer({
      duration: ARRIVAL_MS,
      onComplete: () => {
        arrivedRef.current = true
        setRipple((count) => count + 1)
      },
    })

    return () => arrival.revert()
  }, [ambient])

  // While the record plays and Side B is on screen: one 15 fps tick for the strikes and the breath.
  useEffect(() => {
    if (!ambient || !isPlaying) {
      return undefined
    }

    const root = ref.current
    const breath = createAnimatable(root.querySelectorAll('.doomsday-band-breath'), { scale: 400, ease: 'outQuad' })
    let previous = readTime()
    let upcoming = nextStrike(STRIKES, previous)
    let slice = -1

    const timer = createTimer({
      frameRate: 15,
      autoplay: false,
      onUpdate: () => {
        const time = readTime()
        const step = time - previous

        if (step >= 0 && step < 0.5) {
          let fired = false
          while (upcoming < STRIKES.length && STRIKES[upcoming] <= time) {
            fired = true
            upcoming += 1
          }
          if (fired) {
            setRipple((count) => count + 1)
          }
        } else {
          upcoming = nextStrike(STRIKES, time)
        }
        previous = time

        const now = sliceAt(time)
        if (now !== slice) {
          slice = now
          breath.scale(breathAt(now))
        }
      },
    })

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        previous = readTime()
        upcoming = nextStrike(STRIKES, previous)
        timer.play()
      } else {
        timer.pause()
      }
    })
    observer.observe(root)

    return () => {
      observer.disconnect()
      timer.revert()
      breath.revert()
    }
  }, [ambient, isPlaying, readTime])

  return (
    <div ref={ref} className="doomsday-band">
      <svg className="doomsday-band-top" viewBox="0 0 1600 170" preserveAspectRatio="xMidYMin slice">
        <g className="doomsday-band-breath">
          <path className="doomsday-smoke" d="M-200 -20H1800V28H-200Z" />
          {ambient ? <PuffGroup ripple={ripple}>{BILLOWS}</PuffGroup> : BILLOWS}
        </g>
      </svg>
      <svg className="doomsday-band-side doomsday-band-side--left" viewBox="0 0 420 320" preserveAspectRatio="xMinYMax meet">
        <Bank bank={LEFT} />
      </svg>
      <svg className="doomsday-band-side doomsday-band-side--right" viewBox="0 0 420 320" preserveAspectRatio="xMaxYMax meet">
        <g transform="translate(420 0) scale(-1 1)">
          <Bank bank={RIGHT} />
        </g>
      </svg>
    </div>
  )
}
