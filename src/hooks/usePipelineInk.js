import { useEffect } from 'react'
import { allowsDecorativeMotion } from '../performance/motionTier'

// The same line as STAGE_LINE in useScrollStage.js: a stage is marked once
// its top edge is above 45% of the window's height.
const STAGE_LINE = '45%'

// anime.js's onScroll listens to the window's scroll, so the ink is only set
// up while the pipeline is within a screen of the window. Scrolling anywhere
// else on the page runs nothing.
const NEAR = '100% 0px'

function inkScope({ animate, createScope, onScroll }, list) {
  return createScope({
    root: list,
    mediaQueries: { reduceMotion: '(prefers-reduced-motion: reduce)' },
  }).add((self) => {
    if (self.matches.reduceMotion) {
      return undefined
    }

    list.dataset.ink = 'scroll'

    for (const step of list.children) {
      const ink = step.querySelector('.flow__ink')

      // The last stage has no line below it.
      if (!ink || !step.nextElementSibling) {
        continue
      }

      animate(ink, {
        '--ink-fill': [0, 1],
        ease: 'linear',
        autoplay: onScroll({
          target: step,
          enter: { target: 'top', container: STAGE_LINE },
          leave: { target: 'bottom', container: STAGE_LINE },
          sync: true,
        }),
      })
    }

    return () => {
      delete list.dataset.ink
    }
  })
}

/**
 * Inks the line under the marked stage as the page scrolls toward the next
 * one, so the rail follows the scroll instead of jumping a whole segment each
 * time useScrollStage moves the marker. anime.js's onScroll listens to the
 * scroll itself, so this works in every browser, also where CSS view
 * timelines do not.
 *
 * It writes --ink-fill (0 to 1) on each .flow__ink and data-ink on the list
 * (not --ink: that is the theme's ink colour, which the line is painted in).
 * index.css reads them only for the marked stage, only while no stage is
 * pinned, and only on the full profile with reduced motion off; everywhere
 * else the rail steps as before. Decorative: anime.js loads in its own chunk
 * after the page starts, and nothing starts on the lite profile or under
 * reduced motion.
 */
export default function usePipelineInk(listRef) {
  useEffect(() => {
    const list = listRef.current

    if (!list || !allowsDecorativeMotion() || !('IntersectionObserver' in window)) {
      return undefined
    }

    let anime = null
    let scope = null
    let isNear = false
    let isCurrent = true

    const update = () => {
      if (isNear && anime && !scope) {
        scope = inkScope(anime, list)
      } else if (!isNear && scope) {
        scope.revert()
        scope = null
      }
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isNear = entry.isIntersecting
        update()
      },
      { rootMargin: NEAR },
    )

    observer.observe(list)

    // Named here so the bundle keeps only these three.
    import('animejs').then(({ animate, createScope, onScroll }) => {
      if (!isCurrent) {
        return
      }

      anime = { animate, createScope, onScroll }
      update()
    })

    return () => {
      isCurrent = false
      observer.disconnect()
      scope?.revert()
    }
  }, [listRef])
}
