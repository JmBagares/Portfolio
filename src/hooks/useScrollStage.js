import { useEffect, useState } from 'react'

// How far down the window the line sits that a stage has to reach, as a
// percentage of the window's height.
const STAGE_LINE = 45

/**
 * Which item of a list the page has scrolled to.
 *
 * Pass a ref to the list. Returns the index of the last item whose top edge
 * is at or above the stage line, and -1 while none is: before the hook has
 * attached, above the list, and while the list sits in a closed <details>,
 * where its items have no box. The answer depends on the scroll position
 * alone, so it goes back down when the visitor scrolls up.
 *
 * It does nothing when the visitor asked for reduced motion.
 */
export default function useScrollStage(listRef) {
  const [stage, setStage] = useState(-1)

  useEffect(() => {
    const list = listRef.current

    if (!list || !('IntersectionObserver' in window)) {
      return undefined
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    const items = [...list.children]
    const hasPassed = items.map(() => false)

    // The root reaches far above the window and ends at the stage line, so
    // "intersecting" means the item's top edge is at or above the line. A
    // fling or an anchor jump past several items reports them together, and
    // only the last one counts.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          hasPassed[items.indexOf(entry.target)] = entry.isIntersecting
        }

        setStage(hasPassed.lastIndexOf(true))
      },
      { rootMargin: `100000px 0px -${100 - STAGE_LINE}% 0px` },
    )

    for (const item of items) {
      observer.observe(item)
    }

    return () => observer.disconnect()
  }, [listRef])

  return stage
}
