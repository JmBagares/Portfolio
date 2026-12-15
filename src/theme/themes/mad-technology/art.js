// Comic flame tongues and faceted rubble, drawn from scratch (nothing is traced from the cover). Pure functions of
// fixed numbers and seeds: safe at module scope, the same on every visit.
import { mulberry32 } from '../../seeded'

const r1 = (v) => Math.round(v * 10) / 10

// Closed Catmull-Rom curve through pts, with corners (no smoothing) at the indexes in `sharp`.
function curve(pts, sharp) {
  const n = pts.length
  const P = (i) => pts[(i + n) % n]
  let d = `M${r1(P(0)[0])} ${r1(P(0)[1])}`

  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)]
    const k1 = sharp.has(i) ? 0 : 1 / 6
    const k2 = sharp.has((i + 1) % n) ? 0 : 1 / 6
    d += `C${r1(p1[0] + (p2[0] - p0[0]) * k1)} ${r1(p1[1] + (p2[1] - p0[1]) * k1)} `
      + `${r1(p2[0] - (p3[0] - p1[0]) * k2)} ${r1(p2[1] - (p3[1] - p1[1]) * k2)} ${r1(p2[0])} ${r1(p2[1])}`
  }

  return `${d}Z`
}

// One tongue: base centred on x at y = base, half-width w, height h. The centre line leans and sways in an S,
// the body bulges twice and ends in a sharp tip, and one pointed lick leaves the edge a third of the way up
// (lick: -1 = to the left, 1 = to the right).
export function tongue({ x, base, w, h, lean, sway, phase, lick }) {
  const N = 8
  const cx = (t) => x + lean * t * t + sway * Math.sin(Math.PI * (1.6 * t + phase)) * t
  const hw = (t) => w * (1 - t) ** 0.75 * (1 + 0.22 * Math.sin(Math.PI * (2.6 * t + phase * 0.7)))
  const L = []
  const R = []

  for (let i = 0; i <= N; i++) {
    const t = i / N
    L.push([cx(t) - hw(t), base - h * t])
    R.push([cx(t) + hw(t), base - h * t])
  }

  const t1 = 3.4 / N
  ;(lick > 0 ? R : L).splice(4, 0, [cx(t1) + lick * (hw(t1) + w * 0.95), base - h * (t1 + 0.16)])
  const pts = [...L, ...R.slice(0, -1).reverse()]
  const lickAt = lick > 0 ? L.length + R.length - 6 : 4

  return curve(pts, new Set([0, L.length - 1, lickAt, pts.length - 1]))
}

// Side column, viewBox 0 0 120 400 (x = 0 is the screen edge, x = 120 faces the text). Back to front. The right
// column is the same drawing mirrored.
const SIDE_TONGUES = [
  { x: 22, base: 404, w: 24, h: 372, lean: -14, sway: 10, phase: 0.3, lick: 1 },
  { x: 62, base: 404, w: 22, h: 318, lean: -18, sway: 12, phase: 1.1, lick: -1 },
  { x: 40, base: 404, w: 20, h: 250, lean: 10, sway: 9, phase: 1.7, lick: -1 },
  { x: 92, base: 404, w: 19, h: 226, lean: -22, sway: 8, phase: 0.8, lick: -1 },
  { x: 14, base: 404, w: 18, h: 170, lean: 6, sway: 7, phase: 1.4, lick: 1 },
  { x: 70, base: 404, w: 21, h: 142, lean: -8, sway: 6, phase: 0.1, lick: -1 },
]

// Side B strip, viewBox 0 0 3200 90, base on the band's bottom edge. They burn behind the rocks.
const BAND_TONGUES = [190, 600, 980, 1390, 1770, 2180, 2560, 2950].map((x, i) => ({
  x,
  base: 94,
  w: 20 + (i % 3) * 3,
  h: 78 + ((i * 7) % 5) * 3,
  lean: i % 2 ? 10 : -10,
  sway: 6,
  phase: (i * 0.37) % 2,
  lick: i % 2 ? -1 : 1,
}))

// A row of overlapping faceted rocks. Each is a 5-point outline (left foot, left shoulder, peak, right shoulder,
// right foot), the ridge from its peak to the ground that splits its lit face from its shadow face, and which
// face is lit.
function rubble(rand) {
  const rocks = []

  for (let x = -20; x < 3220;) {
    const w = 70 + rand() * 110
    const peak = 22 + rand() * 40
    const px = x + w * (0.3 + rand() * 0.4)
    const leftShoulder = [x + w * (0.08 + rand() * 0.12), 90 - peak * (0.45 + rand() * 0.3)]
    const rightShoulder = [x + w * (0.78 + rand() * 0.14), 90 - peak * (0.4 + rand() * 0.35)]
    const outline = [[x, 92], leftShoulder, [px, 90 - peak], rightShoulder, [x + w, 92]]
    rocks.push({ outline, ridge: [[px, 90 - peak], [px + (rand() - 0.4) * w * 0.3, 92]], litLeft: rand() < 0.5 })
    x += w * (0.62 + rand() * 0.2)
  }

  return rocks
}

const pt = ([x, y]) => `${r1(x)} ${r1(y)}`
const shape = (points) => `M${points.map(pt).join('L')}Z`
const line = (points) => `M${points.map(pt).join('L')}`

// Each rock as paths: its lit facet, mid facet and shadow face, its outline and its inner ink lines.
function facets({ outline, ridge, litLeft }) {
  const [leftFoot, leftShoulder, peak, rightShoulder, rightFoot] = outline
  const ground = ridge[1]
  const [foot, shoulder] = litLeft ? [leftFoot, leftShoulder] : [rightFoot, rightShoulder]
  const [farShoulder, farFoot] = litLeft ? [rightShoulder, rightFoot] : [leftShoulder, leftFoot]

  return {
    lit: shape([shoulder, peak, ground]),
    mid: shape([foot, shoulder, ground]),
    shadow: shape([peak, farShoulder, farFoot, ground]),
    outline: line(outline),
    lines: `${line([peak, ground])}${line([shoulder, ground])}`,
  }
}

export const SIDE_PATHS = SIDE_TONGUES.map(tongue)
export const BAND_PATHS = BAND_TONGUES.map(tongue)
export const ROCKS = rubble(mulberry32(5)).map(facets)

// Each tongue's sway: a seeded swing of 1.5° to 3°, over two, three or four beats at 90 BPM, and which way it
// starts. Twelve for the two side columns, then eight for Side B.
const swayRandom = mulberry32(9)
export const SWAYS = Array.from({ length: 20 }, () => ({
  angle: 1.5 + swayRandom() * 1.5,
  duration: [1333, 2000, 2667][Math.floor(swayRandom() * 3)],
  direction: swayRandom() < 0.5 ? -1 : 1,
}))
