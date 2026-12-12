// Adapted from Bklit UI "Sparkline" (https://github.com/bklit/bklit-ui).
// MIT License, Copyright (c) 2026 uixmat; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; the width hook moved into its own file, so the element
// that owns the pointer (the seek control) can share the chart's measure;
// it also reports the height, so the stylesheet can set the chart's height
// per screen size; no fallback for browsers without ResizeObserver.
import { useEffect, useState } from 'react'

let sharedObserver = null
const sizeListeners = new WeakMap()
const NO_SIZE = { width: 0, height: 0 }

function observeSize(element, listener) {
  sharedObserver ??= new ResizeObserver((entries) => {
    for (const entry of entries) {
      sizeListeners.get(entry.target)?.(entry.contentRect.width, entry.contentRect.height)
    }
  })
  sizeListeners.set(element, listener)
  sharedObserver.observe(element)

  return () => {
    sizeListeners.delete(element)
    sharedObserver?.unobserve(element)
  }
}

const half = (value) => Math.round(value * 2) / 2

/** The element's size in half pixels, from one ResizeObserver shared by every chart. 0 by 0 until measured. */
export default function useSparklineWidth(ref) {
  const [size, setSize] = useState(NO_SIZE)

  useEffect(() => {
    const element = ref.current

    if (!element) {
      return undefined
    }

    return observeSize(element, (width, height) => {
      setSize((previous) => (
        previous.width === half(width) && previous.height === half(height)
          ? previous
          : { width: half(width), height: half(height) }
      ))
    })
  }, [ref])

  return size
}
