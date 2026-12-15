import { useEffect, useRef } from 'react'
import { animate, createAnimatable, createTimer, irregular } from 'animejs'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { mulberry32 } from '../../seeded'
import HeadlightSweep from './vendor/HeadlightSweep.jsx'
import WipedGlass from './vendor/WipedGlass.jsx'
import { BOKEH } from './lights.js'
import { LOUD, levelAt, sliceAt } from './music.js'

const DROPS = 8
// A drop is drawn 8px across and scaled to 6 to 10px.
const DROP_SIZE = 8

// One drop on the glass: it gathers, slides down in stop-and-go jerks (an irregular ease), and fades.
function slide(drop, width, height, random, onComplete) {
  const scale = (6 + random() * 4) / DROP_SIZE
  const x = random() * width
  const top = random() * height * 0.7
  const duration = 3000 + random() * 4000

  return animate(drop, {
    x: { from: x, to: x, duration: 0 },
    scale: { from: scale, to: scale, duration: 0 },
    y: { from: top, to: top + height * (0.1 + random() * 0.22), duration, ease: irregular(10, 1.2, Math.floor(random() * 1e9)) },
    opacity: [
      { from: 0, to: 1, duration: 500, ease: 'outQuad' },
      { to: 1, duration: duration - 1300 },
      { to: 0, duration: 800, ease: 'inQuad' },
    ],
    onComplete,
  })
}

/**
 * Three A.M. Window: the page is a dark window at night in the rain. Behind the glass, a street's lights are out
 * of focus (bokeh); fog gathers at the top and bottom; rain falls beyond; drops slide down the glass; now and then a
 * car's headlights sweep the room; and a mouse wipes a clear patch. Static on the first frame; the motion runs only
 * while ambient motion is allowed, and the lights breathe with the record while it plays.
 */
export default function Backdrop() {
  const ref = useRef(null)
  const bokehRef = useRef(null)
  const { ambient } = useThemeMotion()
  const { isPlaying, readTime, readDuration, recordId } = useThemePlayback()
  const playingRef = useRef(isPlaying)

  useEffect(() => {
    playingRef.current = isPlaying
  }, [isPlaying])

  // Drops on the glass (a drizzle of 4, up to 8 while the record plays, one more on each loud slice) and the
  // lights breathing with the music, from one loop that reads the time.
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const root = ref.current
    const bokeh = bokehRef.current
    const drops = [...root.querySelectorAll('.missin-you-crazy-drop')]
    const random = mulberry32(11)
    const sliding = new Map()
    const breathing = createAnimatable(bokeh, { opacity: 300, ease: 'outQuad' })
    let lastDrop = 0
    let lastSlice = -1
    let brightness = 1

    const launch = (now) => {
      const drop = drops.find((candidate) => !sliding.has(candidate))

      // Phones keep the glass dry: the drops are for wider windows.
      if (!drop || root.clientWidth < 600) {
        return
      }

      lastDrop = now
      sliding.set(drop, slide(drop, root.clientWidth, root.clientHeight, random, () => sliding.delete(drop)))
    }

    const loop = createTimer({
      frameRate: 15,
      onUpdate: () => {
        const now = performance.now()
        const playing = playingRef.current

        if (sliding.size < (playing ? DROPS : DROPS / 2) && now - lastDrop > (playing ? 450 : 900)) {
          launch(now)
        }

        if (!playing) {
          if (brightness !== 1) {
            brightness = 1
            breathing.opacity(1, 800)
          }
          return
        }

        const time = readTime()
        const duration = readDuration()
        const level = levelAt(recordId, time, duration)
        const slice = sliceAt(recordId, time, duration)

        if (slice !== lastSlice) {
          lastSlice = slice

          if (level >= LOUD) {
            launch(now)
          }
        }

        const next = 0.75 + 0.25 * level

        if (Math.abs(next - brightness) > 0.01) {
          brightness = next
          breathing.opacity(next)
        }
      },
    })

    return () => {
      loop.revert()
      breathing.revert()
      bokeh.removeAttribute('style')

      for (const animation of sliding.values()) {
        animation.revert()
      }

      for (const drop of drops) {
        drop.removeAttribute('style')
      }
    }
  }, [ambient, readTime, readDuration, recordId])

  return (
    <div ref={ref} className="missin-you-crazy-backdrop">
      <div ref={bokehRef} className="missin-you-crazy-bokeh">
        {BOKEH.map((light, index) => (
          <span
            key={index}
            className={light.warm ? 'missin-you-crazy-bokeh__disc missin-you-crazy-bokeh__disc--warm' : 'missin-you-crazy-bokeh__disc'}
            style={{ left: `${light.left}%`, top: `${light.top}%`, width: light.size, height: light.size, opacity: light.depth }}
          />
        ))}
      </div>
      <div className="missin-you-crazy-rain missin-you-crazy-rain--far">
        <div className="missin-you-crazy-rain__sheet" />
      </div>
      <div className="missin-you-crazy-fog" />
      <div className="missin-you-crazy-rain missin-you-crazy-rain--near">
        <div className="missin-you-crazy-rain__sheet" />
      </div>
      {/* The moving parts are invisible at rest, so they mount only with ambient motion, after the wave: the
          commit inside the view transition stays small. */}
      {ambient && (
        <div className="missin-you-crazy-drops">
          {Array.from({ length: DROPS }, (_, index) => (
            <span key={index} className="missin-you-crazy-drop" />
          ))}
        </div>
      )}
      {ambient && <HeadlightSweep />}
      <WipedGlass />
    </div>
  )
}
