// Adapted from Kokonut UI "Hold Button" (https://kokonutui.com/docs/buttons/hold-button).
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the button's fill and its drain, on a plain element and without React or Motion. The fill is Hold
// Button's own clip, inset(0 (1 - p)% 0 0), and a jump animates on its EASE_OUT curve for a time in proportion to
// the distance (its DRAIN_MS idea), here tweened by anime.js. Here the progress is the song's, so it lights the far
// skyline from left to right: written in steps of 0.1% while it follows the music, tweened after a seek.
import { animate, cubicBezier } from 'animejs'

const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1)
// Hold Button drains a full button in 300 ms; the skyline is the width of the page, so a full jump takes 600 ms.
const FULL_MS = 600
const MIN_MS = 150
const JUMP = 0.01

const clamp01 = (value) => Math.min(1, Math.max(0, Number.isFinite(value) ? value : 0))

export function createLitFill(element) {
  let shown = -1
  let progress = 0
  let target = 0
  let tween = null

  const draw = (value) => {
    const step = Math.round(value * 1000)

    if (step !== shown) {
      shown = step
      element.style.clipPath = `inset(0 ${(100 - step / 10).toFixed(1)}% 0 0)`
    }
  }

  const stop = () => {
    tween?.cancel()
    tween = null
  }

  return {
    /** Straight to `value` (0 to 1): no tween. For play, pause and record changes, and whenever motion is off. */
    set(value) {
      stop()
      progress = target = clamp01(value)
      draw(progress)
    },

    /** Follows the music: small steps are written as they come, a jump fills or drains on Hold Button's curve. */
    follow(value) {
      const next = clamp01(value)

      if (tween && Math.abs(next - target) < JUMP) {
        return
      }

      if (Math.abs(next - progress) < JUMP) {
        stop()
        progress = target = next
        draw(progress)
        return
      }

      stop()
      target = next
      const state = { value: progress }
      tween = animate(state, {
        value: next,
        duration: Math.min(FULL_MS, Math.max(MIN_MS, Math.abs(next - progress) * FULL_MS)),
        ease: EASE_OUT,
        onUpdate: () => {
          progress = state.value
          draw(progress)
        },
        onComplete: () => {
          tween = null
        },
      })
    },

    revert() {
      stop()
    },
  }
}
