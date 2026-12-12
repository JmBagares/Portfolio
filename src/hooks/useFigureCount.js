import { useEffect } from 'react'
import { allowsDecorativeMotion } from '../performance/motionTier'

// A figure such as '30+', '153' or '1,100+': the number, then what follows it.
const FIGURE = /^(\d[\d,]*)(.*)$/

// A figure is made ready (it shows 0) a whole window before it comes on
// screen, so the real figure never flashes up first. It counts once its top
// edge is this far up the window, where it is read.
const READY_LINE = '200%'
const COUNT_LINE = '85%'
const DURATION = 900

// anime.js's onScroll listens to the window's scroll, so the figures are only
// watched while the block is within a screen of the window. Scrolling
// anywhere else on the page runs nothing.
const NEAR = '100% 0px'

// settled: the figures that keep their real text for good, because they have
// counted or were on screen when the watching started.
function countScope({ animate, createScope, onScroll }, root, settled) {
  return createScope({
    root,
    mediaQueries: { reduceMotion: '(prefers-reduced-motion: reduce)' },
  }).add((self) => {
    if (self.matches.reduceMotion) {
      return undefined
    }

    const restores = []

    for (const fig of root.querySelectorAll('.fig')) {
      if (settled.has(fig)) {
        continue
      }

      const text = fig.textContent
      const match = FIGURE.exec(text)

      if (!match || fig.getBoundingClientRect().top < window.innerHeight) {
        settled.add(fig)
        continue
      }

      const target = Number(match[1].replace(/,/g, ''))
      const rest = match[2]
      const isGrouped = match[1].includes(',')
      const original = [...fig.childNodes]
      const real = document.createElement('span')
      const shown = document.createElement('span')
      const counter = { value: 0 }
      let state = 'waiting'
      let hasStarted = false

      real.className = 'fig__real'
      real.textContent = text
      shown.className = 'fig__count'
      shown.setAttribute('aria-hidden', 'true')

      const show = (value) => {
        shown.textContent = `${isGrouped ? value.toLocaleString('en-US') : value}${rest}`
      }

      const ready = () => {
        if (state !== 'waiting') {
          return
        }

        const box = fig.getBoundingClientRect()

        // A jump landed on it: it keeps the real figure.
        if (box.top < window.innerHeight) {
          state = 'done'
          settled.add(fig)
          return
        }

        shown.style.width = `${box.width}px`
        show(0)
        fig.replaceChildren(real, shown)
        state = 'ready'
      }

      const finish = () => {
        if (state === 'ready') {
          fig.replaceChildren(...original)
        }

        state = 'done'
        settled.add(fig)
      }

      // Watching stops (the block is far away, or the page unmounts): a
      // figure that has started counting ends on its real text; one that
      // was only made ready goes back to it and can count next time.
      restores.push(() => {
        if (hasStarted) {
          finish()
        } else if (state === 'ready') {
          fig.replaceChildren(...original)
        }
      })

      onScroll({
        target: fig,
        enter: { target: 'top', container: READY_LINE },
        repeat: false,
        onEnter: ready,
      })

      animate(counter, {
        value: target,
        duration: DURATION,
        ease: 'out(3)',
        autoplay: onScroll({
          target: fig,
          enter: { target: 'top', container: COUNT_LINE },
          sync: 'play',
          repeat: false,
        }),
        onUpdate: () => {
          if (state === 'ready') {
            hasStarted = true
            show(Math.round(counter.value))
          }
        },
        onComplete: finish,
      })
    }

    return () => {
      for (const restore of restores) {
        restore()
      }
    }
  })
}

/**
 * Counts each figure in a block (span.fig, see markFigures in Experience.jsx)
 * up from 0 the first time it scrolls into view, and ends on the figure
 * exactly as written.
 *
 * The server HTML and the first browser render keep the real figure, and so
 * does every figure that is already on screen when the watching starts or
 * that a jump lands on. While a figure counts, the real one stays in the text
 * in span.fig__real (read by screen readers, printed on paper) and the
 * counting copy, span.fig__count, is aria-hidden and as wide as the real
 * figure, so the line never moves. When the count ends the figure's own text
 * node is put back. Decorative: full profile with reduced motion off only.
 */
export default function useFigureCount(rootRef) {
  useEffect(() => {
    const root = rootRef.current

    if (!root || !allowsDecorativeMotion() || !('IntersectionObserver' in window)) {
      return undefined
    }

    const settled = new WeakSet()
    let anime = null
    let scope = null
    let isNear = false
    let isCurrent = true

    const update = () => {
      if (isNear && anime && !scope) {
        scope = countScope(anime, root, settled)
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

    observer.observe(root)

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
  }, [rootRef])
}
