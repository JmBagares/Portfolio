import { useEffect, useLayoutEffect, useRef } from 'react'

const FINE_POINTER = '(hover: hover) and (pointer: fine)'

// One passive pointermove listener on the document for every theme
// subscriber, calling them at most once per animation frame.
const subscribers = new Set()
let frame = 0
let latest = null

function flush() {
  frame = 0

  for (const subscriber of subscribers) {
    subscriber(latest)
  }
}

function handleMove(event) {
  if (event.pointerType !== 'mouse') {
    return
  }

  latest = { x: event.clientX, y: event.clientY }

  if (!frame) {
    frame = requestAnimationFrame(flush)
  }
}

/**
 * Calls `callback({ x, y })` (viewport pixels) as the mouse moves, at most
 * once a frame. Only with a mouse or trackpad ((hover: hover) and (pointer:
 * fine)) and while `enabled`; touch never calls it. The callback may change
 * between renders without re-subscribing. Write what it receives to CSS
 * variables or an animation, not to React state.
 */
export default function useThemePointer(callback, enabled = true) {
  const callbackRef = useRef(callback)

  useLayoutEffect(() => {
    callbackRef.current = callback
  })

  useEffect(() => {
    if (!enabled || !window.matchMedia(FINE_POINTER).matches) {
      return undefined
    }

    const subscriber = (point) => callbackRef.current(point)

    if (subscribers.size === 0) {
      document.addEventListener('pointermove', handleMove, { passive: true })
    }

    subscribers.add(subscriber)

    return () => {
      subscribers.delete(subscriber)

      if (subscribers.size === 0) {
        document.removeEventListener('pointermove', handleMove)
        cancelAnimationFrame(frame)
        frame = 0
      }
    }
  }, [enabled])
}
