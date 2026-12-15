import { createAnimatable, createDrawable, createTimeline, steps } from 'animejs'

// Where bolts fall, as fractions of the page's width: four places on wide screens, three on phones.
const SLOTS_WIDE = [0.14, 0.4, 0.66, 0.88]
const SLOTS_PHONE = [0.2, 0.55, 0.85]
const PHONE = 600

/**
 * The sky's motion while ambient motion runs: lightning strikes (a bolt drawn down the sky in 90 ms, a flicker,
 * two soft white flashes, about 440 ms in all) and the corner plumes breathing with the music. The arrival strike
 * also shows a lavender ghost of the cover. Call revert() when ambient motion stops: everything goes back to the
 * still first frame.
 */
export function createSky(root) {
  const bolt = root.querySelector('.doomsday-bolt')
  const shapes = [...root.querySelectorAll('.doomsday-bolt-shape')]
  const flash = root.querySelector('.doomsday-flash')
  const print = root.querySelector('.doomsday-print')
  const plumes = createAnimatable(root.querySelectorAll('.doomsday-corner-plumes'), { scale: 400, ease: 'outQuad' })
  let timeline = null
  let level = 1
  let swelling = false

  const swell = () => {
    swelling = true
    plumes.scale(1.1)
  }

  const settle = () => {
    swelling = false
    plumes.scale(level)
  }

  return {
    /** The plumes' breath for the current loudness: a scale near 1, eased over 400 ms. */
    setLevel(scale) {
      level = scale
      if (!swelling) {
        plumes.scale(scale)
      }
    },

    strike({ slot, shape, arrival = false }) {
      timeline?.revert()
      swelling = false

      // The slot and shape are set while the bolt is hidden, never animated.
      const width = root.clientWidth
      const slots = width < PHONE ? SLOTS_PHONE : SLOTS_WIDE
      const place = arrival ? slots[slots.length - 1] : slots[slot % slots.length]
      bolt.style.transform = `translateX(${Math.round(place * width)}px)`
      shapes.forEach((element, index) => {
        element.style.visibility = index === shape ? 'visible' : 'hidden'
      })

      const main = createDrawable(shapes[shape].querySelectorAll('.doomsday-bolt__main'))
      const fork = createDrawable(shapes[shape].querySelectorAll('.doomsday-bolt__fork'))

      timeline = createTimeline({ onComplete: () => { timeline = null } })
        .set(bolt, { opacity: 1 }, 0)
        .add(main, { draw: ['0 0', '0 1'], duration: 90, ease: 'linear' }, 0)
        .call(swell, 60)
        .add(flash, { opacity: [{ to: 0.3, duration: 40, ease: 'linear' }, { to: 0, duration: 80, ease: 'outQuad' }] }, 60)
        .add(bolt, { opacity: [{ to: 0.3, duration: 60, ease: steps(3) }, { to: 1, duration: 60, ease: steps(3) }] }, 90)
        .add(flash, { opacity: [{ to: 0.18, duration: 40, ease: 'linear' }, { to: 0, duration: 140, ease: 'outQuad' }] }, 220)
        .call(settle, 260)
        .add(bolt, { opacity: { to: 0, duration: 150, ease: 'outQuad' } }, 290)

      if (fork.length) {
        timeline.add(fork, { draw: ['0 0', '0 1'], duration: 60, ease: 'linear' }, 30)
      }

      if (arrival) {
        timeline.add(print, {
          opacity: [
            { to: 0.55, duration: 40, ease: 'linear' },
            { to: 0.55, duration: 200 },
            { to: 0, duration: 1000, ease: 'outQuad' },
          ],
        }, 60)
      }
    },

    revert() {
      timeline?.revert()
      timeline = null
      plumes.revert()
    },
  }
}
