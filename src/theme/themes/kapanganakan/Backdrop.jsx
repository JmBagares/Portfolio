import { useEffect, useRef } from 'react'
import { createTimer } from 'animejs'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { BIRTHS, SEED, grownAt, loud, pulse } from './clock'
import { WALL_PATHS } from './walls'
import { clearPulse, drawPulse, glowGradient, pulseFrame } from './vendor/beatGlow'

// Walls 0 and 1 stand from the start on both sides; 2, 3 and 4 are seeds. The order in which the six seeds are born
// (BIRTHS): left 2, right 2, left 3, right 3, left 4, right 4.
const BIRTH_ORDER = { left: [null, null, 0, 2, 4], right: [null, null, 1, 3, 5] }
// The sulphur light at the page edges: its resting opacity, and how much a loud beat adds.
const GLOW_REST = 0.1
const GLOW_SWING = 0.2
const GLOW = { background: glowGradient('#E8C82A') }
// The shown share of a wall eases toward the song's over about this many ms, so a seek folds walls back into their
// seeds (or grows them) in about a second instead of a jump.
const EASE_MS = 400
// While paused, the clock stops once the walls have been still this long (caught up with the song).
const SETTLE_MS = 300

function Wall({ d, birth, drop }) {
  const seed = birth !== null
  return (
    <g className={seed ? 'kapanganakan-wall kapanganakan-wall--seed' : 'kapanganakan-wall'} data-kapanganakan-birth={seed ? birth : undefined}>
      <path className="kapanganakan-wall__halo" d={d} pathLength="1" />
      <path className="kapanganakan-wall__side" d={d} pathLength="1" transform={`translate(0 ${drop})`} />
      <path className="kapanganakan-wall__edge" d={d} pathLength="1" />
      <path className="kapanganakan-wall__top" d={d} pathLength="1" />
      <path className="kapanganakan-wall__core" d={d} pathLength="1" />
    </g>
  )
}

/**
 * The page as the cover's ground at night, with scroll walls built like the cover's at both sides of the page (a
 * slate side, a khaki-and-oxblood top and a glowing sulphur edge). Four walls stand from the start; six seeds unfurl
 * on the song's beat grid while it plays, so the maze is complete by the end of the song. A low sulphur light at the
 * page edges swells on every beat. On the lite profile and under reduced motion the maze stands complete and still.
 */
export default function Backdrop() {
  const ref = useRef(null)
  // The shown share of each seed, kept across pauses and hidden tabs.
  const shown = useRef(null)
  const { ambient } = useThemeMotion()
  const { recordId, isPlaying, readTime } = useThemePlayback()

  useEffect(() => {
    if (!ambient || recordId !== 'kapanganakan') {
      return undefined
    }

    const root = ref.current
    const seeds = []
    for (const element of root.querySelectorAll('[data-kapanganakan-birth]')) {
      seeds[Number(element.dataset.kapanganakanBirth)] = element
    }
    const glows = [...root.querySelectorAll('.kapanganakan-glow')]
    if (!shown.current) {
      shown.current = BIRTHS.map(() => SEED)
    }
    const values = shown.current
    const written = values.map(() => -1)
    const write = (i, gap) => {
      if (Math.abs(values[i] - written[i]) >= gap) {
        written[i] = values[i]
        seeds[i].style.setProperty('--kapanganakan-grow', values[i].toFixed(3))
      }
    }
    let last = 0
    let still = 0
    let tick = 0

    const timer = createTimer({
      onUpdate: (self) => {
        const now = self.currentTime
        const dt = Math.min(250, Math.max(0, now - last))
        last = now
        tick += 1
        const t = readTime()
        const k = 1 - Math.exp(-dt / EASE_MS)
        let moving = false

        BIRTHS.forEach((birth, i) => {
          const target = grownAt(t, birth)
          values[i] += (target - values[i]) * k
          if (Math.abs(target - values[i]) > 0.002) {
            moving = true
          }
        })
        // A growing wall repaints its strokes, so the walls are written on every second tick only (30 a second, §5.3);
        // the easing above hides the difference.
        if (tick % 2 === 1) {
          values.forEach((_, i) => write(i, 0.002))
        }

        if (isPlaying) {
          const frame = pulseFrame(pulse(t) * loud(t), GLOW_REST, GLOW_SWING)
          for (const glow of glows) {
            drawPulse(glow, frame)
          }
        } else {
          still = moving ? 0 : still + dt
          if (still > SETTLE_MS) {
            values.forEach((_, i) => write(i, 0.0005))
            self.pause()
          }
        }
      },
    })

    return () => {
      timer.revert()
      for (const glow of glows) {
        clearPulse(glow)
      }
    }
  }, [ambient, recordId, isPlaying, readTime])

  return (
    <div ref={ref} className="kapanganakan-backdrop">
      <div className="kapanganakan-ground" />
      <div className="kapanganakan-side kapanganakan-side--left">
        <div className="kapanganakan-glow" style={GLOW} />
        <svg className="kapanganakan-walls" viewBox="0 0 300 1000" preserveAspectRatio="xMinYMid slice">
          {WALL_PATHS.map((d, index) => (
            <Wall key={index} d={d} birth={BIRTH_ORDER.left[index]} drop={13} />
          ))}
        </svg>
      </div>
      <div className="kapanganakan-side kapanganakan-side--right">
        <div className="kapanganakan-glow" style={GLOW} />
        <svg className="kapanganakan-walls" viewBox="0 0 300 1000" preserveAspectRatio="xMaxYMid slice">
          {/* The same five walls, turned half a turn; their side face still drops toward the bottom of the page. */}
          <g transform="translate(300 1000) scale(-1 -1)">
            {WALL_PATHS.map((d, index) => (
              <Wall key={index} d={d} birth={BIRTH_ORDER.right[index]} drop={-13} />
            ))}
          </g>
        </svg>
      </div>
    </div>
  )
}
