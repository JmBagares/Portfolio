import { mulberry32 } from '../../seeded'

// The city behind the glass, laid out once from fixed seeds, so it is the same on the server and on every visit.
// Positions are percentages of the window, sizes pixels.

// Fourteen out-of-focus lights (bokeh). Each takes one fourteenth of the width; the first six are spread out, so
// the six shown on phones still cover the screen. Most sit below the middle, like a street seen from a window.
// Three are warm windows.
const bokehRandom = mulberry32(3)
const COLUMNS = [0, 5, 10, 2, 7, 12, 1, 3, 4, 6, 8, 9, 11, 13]
const WARM = new Set([2, 7, 11])

export const BOKEH = COLUMNS.map((column, index) => ({
  left: +(((column + 0.1 + bokehRandom() * 0.8) * 100) / COLUMNS.length).toFixed(2),
  top: +(10 + bokehRandom() ** 0.8 * 84).toFixed(2),
  size: Math.round(56 + bokehRandom() * 164),
  depth: +(0.6 + bokehRandom() * 0.4).toFixed(2),
  warm: WARM.has(index),
}))
