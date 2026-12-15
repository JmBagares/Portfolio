import { useEffect, useRef } from 'react'
import { createAnimatable, createTimer } from 'animejs'
import { LEVELS } from '../../../data/levels'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import useThemePointer from '../../useThemePointer'

const { points } = LEVELS['corduroy-dreams']
const PANELS = [0, 1, 2, 3]

// The record's measured loudness at a time, linear between its 160 points.
function levelAt(time, duration) {
  if (!duration) {
    return 0
  }

  const f = Math.min(Math.max(time / duration, 0), 1) * (points.length - 1)
  const i = Math.floor(f)

  return points[i] + (points[Math.min(i + 1, points.length - 1)] - points[i]) * (f - i)
}

/**
 * The mint wall of the cover, echoing into itself: four nested panels step in from the top-left corner of the window,
 * under the header, each one step further in, a little lighter, with a soft shade in its own corner. Fine light grain
 * over all of it. The first frame is this markup and the CSS.
 *
 * Ambient only (full profile, reduced motion off, the wave over, the page visible): while the record plays the echo
 * breathes with its loudness (panel k eases toward k x 14px x level, down and to the right), and with a mouse it
 * leans toward the pointer (k x 8px x the pointer's offset from the middle). Transforms only; revert() puts the panels
 * back, so lite, reduced motion and a hidden tab see the static frame.
 */
export default function Backdrop() {
  const ref = useRef(null)
  const echo = useRef(null)
  const { ambient, pointer } = useThemeMotion()
  const { isPlaying, readTime, readDuration } = useThemePlayback()

  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const root = ref.current
    const panels = [...root.querySelectorAll('.corduroy-dreams-panel')]
    const animatables = panels.map((panel) => createAnimatable(panel, { x: 900, y: 900, ease: 'out(3)' }))
    const state = { spread: 0, leanX: 0, leanY: 0, x: 0, y: 0 }
    // Sends the panels toward the echo's new offset, only when it moved, so a still echo leaves the engine idle.
    const aim = () => {
      const x = state.spread + 8 * state.leanX
      const y = state.spread + 8 * state.leanY

      if (Math.abs(x - state.x) < 0.05 && Math.abs(y - state.y) < 0.05) {
        return
      }

      state.x = x
      state.y = y
      animatables.forEach((animatable, k) => {
        animatable.x(k * x)
        animatable.y(k * y)
      })
    }

    root.classList.add('corduroy-dreams-backdrop--live')
    echo.current = { state, aim }

    return () => {
      echo.current = null
      animatables.forEach((animatable) => animatable.revert())
      root.classList.remove('corduroy-dreams-backdrop--live')
    }
  }, [ambient])

  // The breath: about 6 times a second while the record plays (each aim eases over 900 ms, so the steps never show).
  // On pause the echo settles back.
  useEffect(() => {
    if (!ambient || !isPlaying) {
      return undefined
    }

    const timer = createTimer({
      frameRate: 6,
      onUpdate: () => {
        if (echo.current) {
          echo.current.state.spread = 14 * levelAt(readTime(), readDuration())
          echo.current.aim()
        }
      },
    })

    return () => {
      timer.revert()

      if (echo.current) {
        echo.current.state.spread = 0
        echo.current.aim()
      }
    }
  }, [ambient, isPlaying, readTime, readDuration])

  // The lean: a mouse or trackpad only, and only with the ambient motion.
  useThemePointer(({ x, y }) => {
    if (echo.current) {
      echo.current.state.leanX = x / window.innerWidth - 0.5
      echo.current.state.leanY = y / window.innerHeight - 0.5
      echo.current.aim()
    }
  }, ambient && pointer)

  return (
    <div ref={ref} className="corduroy-dreams-backdrop">
      <div className="corduroy-dreams-echo">
        {PANELS.map((k) => (
          <div key={k} className="corduroy-dreams-panel" style={{ '--corduroy-dreams-k': k }} />
        ))}
      </div>
      <div className="corduroy-dreams-grain" />
    </div>
  )
}
