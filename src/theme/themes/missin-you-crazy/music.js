import { LEVELS } from '../../../data/levels'

const peaks = new Map()

function peakOf(points) {
  if (!peaks.has(points)) {
    peaks.set(points, Math.max(...points, 0.01))
  }

  return peaks.get(points)
}

/**
 * How loud the record is at `time` seconds, from 0 to 1 against its own loudest slice. LEVELS is normalised across
 * all the records and this one peaks near 0.57, so a fixed threshold would never be reached. Read between slices,
 * so the art swells instead of stepping every 1.4 s.
 */
export function levelAt(recordId, time, duration) {
  const entry = LEVELS[recordId] ?? LEVELS['missin-you-crazy']
  const { points } = entry
  const length = duration || entry.duration

  if (!length || !points.length) {
    return 0
  }

  const position = Math.min(points.length - 1, Math.max(0, (time / length) * points.length - 0.5))
  const index = Math.floor(position)
  const next = points[Math.min(points.length - 1, index + 1)]
  const value = points[index] + (next - points[index]) * (position - index)

  return Math.min(1, value / peakOf(points))
}

/** The slice of the record playing at `time`, so a loud moment is acted on once. */
export function sliceAt(recordId, time, duration) {
  const entry = LEVELS[recordId] ?? LEVELS['missin-you-crazy']
  const length = duration || entry.duration

  return length ? Math.floor((time / length) * entry.points.length) : -1
}

// A slice this loud (against the record's own peak) starts an extra drop.
export const LOUD = 0.92
