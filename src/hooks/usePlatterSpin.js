import { useEffect, useRef } from 'react'
import { readTime } from '../performance/motionTier'

// One turn at speed 1, in ms. The theme's --spin sets the real speed.
const TURN = 1800

// anime.js divides by the speed of a running animation, so a record never
// goes to 0: it coasts down to this and is then paused.
const STOPPED = 0.001

// The slow turn with no music under a mouse, as a share of full speed. The
// CSS it replaces ran at --spin * 2.5.
const IDLE = 0.4

/**
 * Turns a record the way a turntable does: it takes a moment to come up to
 * speed, coasts to a stop, and starts again from the angle it stopped at.
 * CSS can only start and stop a spin at once (animation-play-state), and
 * changing animation-duration makes the record jump.
 *
 *   mode  'play'  full speed (one turn per --spin)
 *         'idle'  a slow turn (for the hero record under a mouse)
 *         'stop'  coast to a stop
 *
 * Returns a ref for the record. anime.js loads in its own chunk after the
 * page starts; until then, and whenever reduced motion is on, the CSS spin
 * stays in charge. While the hook drives the record it carries
 * data-spin="js", and the CSS must then switch its own spin off for that
 * element (see the [data-spin='js'] rules in index.css): a CSS animation
 * would override the inline transform anime.js writes.
 *
 * Spin-up and coast are a response to a tap, so they run on every profile,
 * timed from --t-open (shorter on the lite profile).
 */
export default function usePlatterSpin(mode) {
  const ref = useRef(null)
  const modeRef = useRef(mode)
  const setModeRef = useRef(null)

  useEffect(() => {
    const disc = ref.current

    if (!disc) {
      return undefined
    }

    let scope = null
    let isCurrent = true

    import('animejs').then(({ animate, createScope }) => {
      if (!isCurrent) {
        return
      }

      scope = createScope({
        root: disc,
        mediaQueries: { reduceMotion: '(prefers-reduced-motion: reduce)' },
      }).add((self) => {
        if (self.matches.reduceMotion) {
          return undefined
        }

        disc.dataset.spin = 'js'

        const spin = animate(disc, {
          rotate: '1turn',
          duration: TURN,
          ease: 'linear',
          loop: true,
          autoplay: false,
        })

        spin.speed = STOPPED
        let change = null

        const setMode = (next) => {
          // A change during a spin-up or a coast takes over from the speed
          // the record is at.
          change?.cancel()
          const open = readTime('--t-open', 600)

          if (next === 'play' || next === 'idle') {
            const full = TURN / readTime('--spin', TURN)
            spin.play()
            change = animate(spin, {
              speed: next === 'play' ? full : full * IDLE,
              duration: open * 1.5,
              ease: 'out(2)',
            })
            return
          }

          change = animate(spin, {
            speed: STOPPED,
            duration: open * 2.5,
            ease: 'out(3)',
            onComplete: () => spin.pause(),
          })
        }

        setModeRef.current = setMode
        // A scope rebuilt after a media query change starts in the right state.
        setMode(modeRef.current)

        // The speed is read when the mode changes, and a record often starts
        // before its theme has applied: once a theme settles, a turning
        // record eases to that theme's --spin.
        const themeObserver = new MutationObserver(() => {
          if (document.documentElement.dataset.themePhase === 'settled' && modeRef.current !== 'stop') {
            setMode(modeRef.current)
          }
        })
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme-phase'] })

        return () => {
          themeObserver.disconnect()
          setModeRef.current = null
          change?.cancel()
          delete disc.dataset.spin
        }
      })
    })

    return () => {
      isCurrent = false
      scope?.revert()
    }
  }, [])

  useEffect(() => {
    modeRef.current = mode
    setModeRef.current?.(mode)
  }, [mode])

  return ref
}
