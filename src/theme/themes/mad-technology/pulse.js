// The record's loud moments, from its measured loudness, and one clock's pulses shared by the Backdrop (which
// runs the clock), the Side B band and the deck ring, so all three hit together.
import { LEVELS } from '../../../data/levels'

export const ID = 'mad-technology'

const { points } = LEVELS[ID]
const sorted = [...points].sort((a, b) => a - b)
const at = (q) => sorted[Math.floor(q * (sorted.length - 1))]
const LOW = at(0.2)
const HIGH = at(0.95)
const CUT = at(0.7)

export const SLICES = points.length

// Impacts: slices at or above the record's own 70th percentile, at least 6 slices (about 8.7 s) apart.
export const IMPACTS = new Set()

for (let i = 0, last = -6; i < points.length; i++) {
  if (points[i] >= CUT && i - last >= 6) {
    IMPACTS.add(i)
    last = i
  }
}

// Heat 0..1, stretched between the record's own 20th and 95th percentiles: the song is loud and flat, so raw
// levels would barely move the flames.
export const heat = (i) => Math.min(1, Math.max(0, (points[i] - LOW) / (HIGH - LOW || 1)))

// The flames' height for a slice: 0.9 to 1.1 of their drawn height.
export const flare = (i) => 0.9 + 0.2 * heat(i)

const listeners = new Set()

/** Calls fn({ index, heat, impact }) on every new slice while the record plays; returns the unsubscribe. */
export function onPulse(fn) {
  listeners.add(fn)
  return () => {
    listeners.delete(fn)
  }
}

export function emitPulse(pulse) {
  listeners.forEach((fn) => fn(pulse))
}
