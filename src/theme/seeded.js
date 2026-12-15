/**
 * A seeded pseudo-random generator (mulberry32). The same seed gives the same
 * sequence on the server and in every browser, so "random" theme art is safe
 * in render and looks the same on every visit:
 *
 *   const random = mulberry32(7)
 *   const stars = Array.from({ length: 40 }, () => ({ x: random() * 100, y: random() * 100 }))
 *
 * Returns a function that gives the next number in [0, 1).
 */
export function mulberry32(seed) {
  let state = seed >>> 0

  return function next() {
    state = (state + 0x6D2B79F5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
