import { LEVELS } from '../../../data/levels'

// The song's beat grid, measured on the shipped file: 85 BPM, the first beat at 0.348 s, steady over the whole song.
export const BEAT = 0.7058
export const FIRST = 0.348
// A seed grows into a full wall over 16 beats, from this share of its path.
export const GROW = 16 * BEAT
export const SEED = 0.045
// The beats on which the six seeds are born, in this order: left 2, right 2, left 3, right 3, left 4, right 4. The
// last one waits for the beat to come back after the break (2:05 to 2:14).
export const BIRTHS = [30, 60, 90, 120, 150, 192]

export const outQuad = (x) => 1 - (1 - x) * (1 - x)

/** How far a seed born on `birth` has grown at `t` seconds, from SEED to 1. */
export function grownAt(t, birth) {
  const start = FIRST + birth * BEAT
  return t < start ? SEED : SEED + (1 - SEED) * outQuad(Math.min(1, (t - start) / GROW))
}

/** 0 to 1 on every beat: a quick swell that peaks 10% into the beat, then a long fall. */
export function pulse(t) {
  if (t < FIRST) {
    return 0
  }

  const x = (t - FIRST) / BEAT
  const f = x - Math.floor(x)
  return f < 0.1 ? f / 0.1 : Math.exp(-5 * (f - 0.1))
}

const { duration, points } = LEVELS.kapanganakan
const LOUDEST = Math.max(...points)

/** 0 to 1: the song's measured loudness at `t`, against its loudest moment. */
export function loud(t) {
  const i = Math.min(points.length - 1, Math.max(0, Math.floor((t / duration) * points.length)))
  return Math.min(1, points[i] / LOUDEST)
}
