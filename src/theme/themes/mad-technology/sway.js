import { animate } from 'animejs'
import { SWAYS } from './art'

/**
 * Ambient: each flame tongue rocks around its base (CSS puts the origin there), by its own seeded angle and
 * beat-length period, at 30 frames a second. Each starts mid-swing, at its rest angle, so nothing jumps when the
 * sway begins. `first` is the index of the first tongue's sway in SWAYS. Returns the animations: revert() each.
 */
export function swayTongues(tongues, first) {
  return tongues.map((tongue, i) => {
    const { angle, duration, direction } = SWAYS[(first + i) % SWAYS.length]
    const sway = animate(tongue, {
      rotate: [-angle * direction, angle * direction],
      duration,
      ease: 'inOutSine',
      alternate: true,
      loop: true,
      frameRate: 30,
    })

    sway.seek(duration / 2)
    return sway
  })
}
