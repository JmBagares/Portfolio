import { useEffect, useLayoutEffect, useRef } from 'react'
import { createTimer } from 'animejs'
import cover from '../../../assets/BG/doomsday.webp'
import { LEVELS } from '../../../data/levels'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { corner, levelRange, nextStrike, skyline, strikePlan, strikeTimes } from './scene'
import { createSky } from './sky'
import { createLitFill } from './vendor/litFill'

// Laid out once, from fixed seeds and the record's measured loudness: the same on every visit.
const RECORD = LEVELS.doomsday
const STRIKES = strikeTimes(RECORD)
const PLAN = strikePlan(STRIKES.length, 95)
const RANGE = levelRange(RECORD.points)
const CITY = skyline(95)
const CORNERS = [corner(11), corner(29)]

// Two beats at 95 BPM after the theme settles, the first strike lands where the cover's own bolt is.
const ARRIVAL_MS = 1260
const ARRIVAL = { slot: 3, shape: 0, arrival: true }

const BOLTS = [
  { main: 'M66 0L46 120L76 126L38 246L68 252L24 400', fork: 'M46 120L20 176' },
  { main: 'M54 0L74 104L42 112L70 226L36 234L60 400', fork: null },
  { main: 'M62 0L38 136L72 140L50 262L84 268L46 400', fork: 'M72 140L100 196' },
]

// The cover's luminance mapped onto lavender, from #B5B1CE (its black) to #F6F5FA (its white): lighter than the page.
const GHOST_MATRIX = '0.0542 0.1823 0.0184 0 0.7098  0.0567 0.1907 0.0193 0 0.6941  0.0367 0.1234 0.0125 0 0.8078  0 0 0 1 0'

const sliceAt = (time) => Math.min(RECORD.points.length - 1, Math.max(0, Math.floor((time / RECORD.duration) * RECORD.points.length)))

// The plumes breathe between 0.96 and 1.04 with the record's own loudness range.
function breathAt(slice) {
  const level = (RECORD.points[slice] - RANGE.low) / (RANGE.high - RANGE.low)
  return 0.96 + 0.08 * Math.min(1, Math.max(0, level))
}

function CornerCity({ city, mirrored = false }) {
  return (
    <svg className="doomsday-corner__art" viewBox="0 0 400 400" preserveAspectRatio={mirrored ? 'xMaxYMax slice' : 'xMinYMax slice'}>
      <g transform={mirrored ? 'translate(400 0) scale(-1 1)' : undefined}>
        <g className="doomsday-corner-plumes">
          {city.plumes.map((plume, index) => (
            <g key={index}>
              <path className="doomsday-plume" d={plume.puffs} />
              <path className="doomsday-plume-light" d={plume.highlights} />
            </g>
          ))}
        </g>
        {/* The inner buildings stand behind; the outermost, tallest one is drawn last. */}
        {[...city.buildings].reverse().map((building) => (
          <g key={building.index}>
            {building.roofs.map((roof, i) => (
              <rect key={i} className={`doomsday-building doomsday-building--${building.colour}`} x={roof.x} y={roof.y} width={roof.w} height={roof.h} />
            ))}
            <rect className={`doomsday-building doomsday-building--${building.colour}`} x={building.x} y={building.y} width={building.w} height={building.h} />
            <rect className="doomsday-shade" x={building.shade.x} y={building.y + 1.25} width={building.shade.w - 1.25} height={building.h} />
          </g>
        ))}
        <path className="doomsday-window doomsday-window--lit" d={city.lit} />
        <path className="doomsday-window doomsday-window--dark" d={city.dark} />
      </g>
    </svg>
  )
}

/**
 * The page background: the cover's lavender sky over a far city that lights up cream as the song plays, a comic
 * city in the wide screens' bottom corners, and lightning on the record's loudest moments. Static markup, so the
 * wave reveals it whole; the motion runs only while useThemeMotion().ambient is true.
 */
export default function Backdrop() {
  const ref = useRef(null)
  const fillRef = useRef(null)
  const skyRef = useRef(null)
  const arrivedRef = useRef(false)
  const { ambient } = useThemeMotion()
  const { recordId, isPlaying, readTime, readDuration } = useThemePlayback()

  useLayoutEffect(() => {
    const fill = createLitFill(ref.current.querySelector('.doomsday-lit'))
    fillRef.current = fill

    return () => {
      fill.revert()
      fillRef.current = null
    }
  }, [])

  // Before the first paint and on play, pause or a record change: the lit city set straight to the song's place.
  useLayoutEffect(() => {
    const duration = readDuration()
    fillRef.current?.set(duration > 0 ? readTime() / duration : 0)
  }, [recordId, isPlaying, ambient, readTime, readDuration])

  // The sky's motion, and the arrival strike once per visit of the theme (it belongs to the theme, not the music).
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const sky = createSky(ref.current)
    skyRef.current = sky
    const arrival = arrivedRef.current ? null : createTimer({
      duration: ARRIVAL_MS,
      onComplete: () => {
        arrivedRef.current = true
        sky.strike(ARRIVAL)
      },
    })

    return () => {
      arrival?.revert()
      sky.revert()
      skyRef.current = null
    }
  }, [ambient])

  // While the record plays: one 15 fps tick for the strikes, the plumes' breath and the lit city.
  useEffect(() => {
    const sky = skyRef.current
    const fill = fillRef.current

    if (!ambient || !isPlaying || !sky || !fill) {
      return undefined
    }

    let previous = readTime()
    let upcoming = nextStrike(STRIKES, previous)
    let slice = -1

    const timer = createTimer({
      frameRate: 15,
      onUpdate: () => {
        const time = readTime()
        const step = time - previous

        // A strike fires when the music passes it; a seek across one does not fire it.
        if (step >= 0 && step < 0.5) {
          let fired = -1
          while (upcoming < STRIKES.length && STRIKES[upcoming] <= time) {
            fired = upcoming
            upcoming += 1
          }
          if (fired >= 0) {
            sky.strike(PLAN[fired])
          }
        } else {
          upcoming = nextStrike(STRIKES, time)
        }
        previous = time

        const now = sliceAt(time)
        if (now !== slice) {
          slice = now
          sky.setLevel(breathAt(now))
        }

        const duration = readDuration()
        fill.follow(duration > 0 ? time / duration : 0)
      },
    })

    return () => timer.revert()
  }, [ambient, isPlaying, readTime, readDuration])

  return (
    <div ref={ref} className="doomsday-backdrop">
      <svg className="doomsday-defs">
        <defs>
          <filter id="doomsday-ghost-duo" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={GHOST_MATRIX} />
          </filter>
          <pattern id="doomsday-shade" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)">
            <circle cx="2.5" cy="2.5" r="1.1" fill="#030304" />
          </pattern>
        </defs>
      </svg>
      <div className="doomsday-glow">
        <div className="doomsday-glow__dots" />
      </div>
      <svg className="doomsday-far" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice">
        <path className="doomsday-far__faces" d={CITY.faces} />
        <path className="doomsday-far__windows" d={CITY.windows} />
      </svg>
      <svg className="doomsday-lit" viewBox="0 0 1600 240" preserveAspectRatio="xMidYMax slice">
        <path className="doomsday-lit__faces" d={CITY.faces} />
        <path className="doomsday-lit__windows" d={CITY.windows} />
      </svg>
      <div className="doomsday-corner doomsday-corner--left">
        <CornerCity city={CORNERS[0]} />
      </div>
      <div className="doomsday-corner doomsday-corner--right">
        <CornerCity city={CORNERS[1]} mirrored />
      </div>
      <div className="doomsday-flash" />
      <div className="doomsday-print" style={{ backgroundImage: `url(${cover})` }} />
      <svg className="doomsday-bolt" viewBox="0 0 120 400">
        {BOLTS.map((shape, index) => (
          <g key={index} className="doomsday-bolt-shape">
            <path className="doomsday-bolt__main doomsday-bolt__edge" d={shape.main} />
            {shape.fork ? <path className="doomsday-bolt__fork doomsday-bolt__edge" d={shape.fork} /> : null}
            <path className="doomsday-bolt__main doomsday-bolt__core" d={shape.main} />
            {shape.fork ? <path className="doomsday-bolt__fork doomsday-bolt__core" d={shape.fork} /> : null}
          </g>
        ))}
      </svg>
    </div>
  )
}
