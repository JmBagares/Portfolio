import { useEffect, useRef } from 'react'

/**
 * Tracks the mouse over an element and exposes its position as two CSS
 * custom properties, --tilt-x and --tilt-y, each from -1 to 1.
 *
 * Mouse only. Touch devices, reduced-motion users and the lite performance
 * profile never get the properties set, so the element stays flat for them.
 */
export default function usePointerTilt() {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current

    if (!element || typeof window.matchMedia !== 'function') {
      return undefined
    }

    const hasFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (!hasFinePointer || prefersReducedMotion) {
      return undefined
    }

    let frame = 0

    const reset = () => {
      cancelAnimationFrame(frame)
      element.style.removeProperty('--tilt-x')
      element.style.removeProperty('--tilt-y')
    }

    const handleMove = (event) => {
      if (event.pointerType !== 'mouse' || document.documentElement.dataset.performance === 'lite') {
        return
      }

      const rect = element.getBoundingClientRect()
      const x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      const y = ((event.clientY - rect.top) / rect.height) * 2 - 1

      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        element.style.setProperty('--tilt-x', Math.max(-1, Math.min(1, x)).toFixed(3))
        element.style.setProperty('--tilt-y', Math.max(-1, Math.min(1, y)).toFixed(3))
      })
    }

    element.addEventListener('pointermove', handleMove)
    element.addEventListener('pointerleave', reset)

    return () => {
      element.removeEventListener('pointermove', handleMove)
      element.removeEventListener('pointerleave', reset)
      reset()
    }
  }, [])

  return ref
}
