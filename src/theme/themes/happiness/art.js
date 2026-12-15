// Geometry for the theme's drawings, worked out once at module scope from fixed numbers, so every visit draws the
// same picture. All of it is drawn for this theme: sunflowers, bees seen from above, cumulus clouds and hill ridges.
// The colours are sampled from the record's cover (see INK).
import { mulberry32 } from '../../seeded'

export const INK = {
  skyGold: '#FDB52C',
  skyAmber: '#FDA41E',
  skyOrange: '#FE971A',
  skyTangerine: '#FD801D',
  skyRed: '#FC6019',
  horizon: '#DB3A1A',
  cloudLight: '#FCE8A5',
  cloud: '#F6DA9A',
  cloudMid: '#EECF92',
  cloudShade: '#E6C18E',
  farHill: '#993C2D',
  hillLit: '#70713F',
  hill: '#5A5828',
  hillShade: '#434222',
  field: '#35351C',
  leaf: '#3F441B',
  leafLit: '#5A6124',
  petal: '#F2BC35',
  petalDeep: '#E69F22',
  petalShade: '#D38417',
  seed: '#1A0D07',
  seedLit: '#28200E',
  beeGold: '#E9C04F',
  beeDark: '#2A1910',
  wing: '#F0C9A4',
}

const TAU = Math.PI * 2
export const round = (n) => Math.round(n * 100) / 100
const at = (r, a) => `${round(Math.cos(a) * r)} ${round(Math.sin(a) * r)}`

// Shapes as path data, so a drawing is a few elements, not dozens. Every closed shape runs clockwise, so shapes
// written into one path add up (nonzero) instead of cutting holes in each other.

/** A circle. */
export function circlePath(cx, cy, r) {
  return `M${round(cx - r)} ${round(cy)}a${r} ${r} 0 1 1 ${round(2 * r)} 0a${r} ${r} 0 1 1 ${round(-2 * r)} 0Z`
}

/** An ellipse turned `deg` degrees about its centre. */
export function ellipsePath(cx, cy, rx, ry, deg = 0) {
  const a = (deg * Math.PI) / 180
  const dx = Math.cos(a) * rx
  const dy = Math.sin(a) * rx
  const p0 = `${round(cx + dx)} ${round(cy + dy)}`
  const p1 = `${round(cx - dx)} ${round(cy - dy)}`
  return `M${p0}A${rx} ${ry} ${deg} 1 1 ${p1}A${rx} ${ry} ${deg} 1 1 ${p0}Z`
}

/** A bar with round ends. */
function pillPath(x, y, width, height) {
  const r = height / 2
  return `M${x + r} ${y}H${x + width - r}A${r} ${r} 0 0 1 ${x + width - r} ${y + height}H${x + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
}

/** A leaf from (x, y), `length` long, pointing `deg` degrees from +x. */
export function leafPath(x, y, length, deg) {
  const a = (deg * Math.PI) / 180
  const c = Math.cos(a)
  const s = Math.sin(a)
  const w = length * 0.32
  const p = (u, v) => `${round(x + u * c - v * s)} ${round(y + u * s + v * c)}`
  return `M${p(0, 0)}Q${p(length * 0.45, -w)} ${p(length, 0)}Q${p(length * 0.5, w * 0.8)} ${p(0, 0)}Z`
}

/** A ring of pointed petals round (0, 0), as one path: base at r0, tip at r1, `half` the half-width in radians. */
export function petalRing(count, r0, r1, half, turn = 0) {
  let d = ''
  const mid = r0 + (r1 - r0) * 0.42
  for (let i = 0; i < count; i++) {
    const a = turn + (i / count) * TAU
    d += `M${at(r0, a - half * 0.5)}Q${at(mid, a - half)} ${at(r1, a)}Q${at(mid, a + half)} ${at(r0, a + half * 0.5)}Z`
  }
  return d
}

/** Seeds in a sunflower's head: dots on the golden-angle spiral, as one path. */
export function seedSpiral(count, radius, dot) {
  let d = ''
  for (let i = 1; i <= count; i++) {
    const r = radius * Math.sqrt(i / count)
    const a = i * 2.39996
    const x = round(Math.cos(a) * r - dot)
    const y = round(Math.sin(a) * r)
    d += `M${x} ${y}a${dot} ${dot} 0 1 0 ${dot * 2} 0a${dot} ${dot} 0 1 0 ${-dot * 2} 0`
  }
  return d
}

// One sunflower head, 100 units across, centred on (0, 0).
export const SUNFLOWER = {
  back: petalRing(21, 12, 49, 0.2),
  front: petalRing(21, 12, 41, 0.17, Math.PI / 21),
  seeds: seedSpiral(34, 14.5, 0.95),
}

// A bee seen from above, facing +x, about 26 units long: a striped gold body, then in one dark path its stripes,
// sting and head, then its two pale wings in one path.
const BODY_RX = 8.6
const BODY_RY = 5.3
const halfHeight = (x) => BODY_RY * Math.sqrt(Math.max(0, 1 - (x * x) / (BODY_RX * BODY_RX)))
const stripe = (x0, x1) => `M${round(x0)} ${round(-halfHeight(x0))}L${round(x1)} ${round(-halfHeight(x1))}L${round(x1)} ${round(halfHeight(x1))}L${round(x0)} ${round(halfHeight(x0))}Z`
export const BEE = {
  rx: BODY_RX,
  ry: BODY_RY,
  dark: stripe(-6.2, -4.1) + stripe(-1.6, 0.6) + stripe(2.9, 4.8)
    + `M${-BODY_RX + 0.4} 1.1L${-BODY_RX - 2.6} 0L${-BODY_RX + 0.4} -1.1Z` + circlePath(9.3, 0, 3.6),
  wings: ellipsePath(-0.5, -6.4, 6.6, 3.4, -22) + ellipsePath(-0.5, 6.4, 6.6, 3.4, 22),
}

/**
 * A bee's round: a wobbly loop about (cx, cy), `rx` by `ry` units, clockwise on screen (`dir` -1: the other way),
 * as `samples` + 1 stops [x, y, heading in degrees]. The heading is kept continuous, so the bee never spins round
 * between two stops.
 */
function flightLoop(cx, cy, rx, ry, dir = 1, samples = 48) {
  const spot = (t) => [cx + rx * (Math.cos(t) + 0.16 * Math.cos(2 * t + 0.7)), cy + dir * ry * (Math.sin(t) + 0.2 * Math.sin(3 * t))]
  const stops = []
  let heading = 0
  for (let s = 0; s <= samples; s++) {
    const t = (s / samples) * TAU
    const [x, y] = spot(t)
    const [x0, y0] = spot(t - 0.01)
    const [x1, y1] = spot(t + 0.01)
    let turn = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI
    while (turn - heading > 180) turn -= 360
    while (turn - heading < -180) turn += 360
    heading = turn
    stops.push([x, y, Math.round(turn)])
  }
  return stops
}

// The bees' rounds as keyframes for each bee's own small layer (drawings.jsx, Bee): a translate in percents of the
// bee's box, so the round keeps to its drawing at any size, then the heading. Keyed by drawing, round and side
// ('-flip': the right margin's mirrored meadow). Every bee is 26 x 22 units at scale 1, the size of its viewBox.
function beeFrames(stops, scale, mirror = 0) {
  const width = 26 * scale
  const height = 22 * scale
  return stops.map(([x, y, heading]) => ({
    transform: `translate(${round(((mirror ? mirror - x : x) / width - 0.5) * 100)}%, ${round((y / height - 0.5) * 100)}%) rotate(${mirror ? 180 - heading : heading}deg)`,
  }))
}

const MEADOW_ROUNDS = [flightLoop(100, 250, 78, 60), flightLoop(116, 452, 72, 48, -1)]
const FIELD_ROUNDS = [flightLoop(1150, 46, 160, 22), flightLoop(1340, 42, 92, 18, -1)]
export const BEE_SCALE = { meadow: 1.25, field: 1.1 }
export const BEE_FLIGHTS = {
  'meadow-0': beeFrames(MEADOW_ROUNDS[0], BEE_SCALE.meadow),
  'meadow-1': beeFrames(MEADOW_ROUNDS[1], BEE_SCALE.meadow),
  'meadow-0-flip': beeFrames(MEADOW_ROUNDS[0], BEE_SCALE.meadow, 200),
  'meadow-1-flip': beeFrames(MEADOW_ROUNDS[1], BEE_SCALE.meadow, 200),
  'field-0': beeFrames(FIELD_ROUNDS[0], BEE_SCALE.field),
  'field-1': beeFrames(FIELD_ROUNDS[1], BEE_SCALE.field),
}

// Cumulus clouds: a flat base with round heads, in a 200 x 110 box, each one path. Written as circles [cx, cy, r]
// over a rounded base [x, y, width, height].
export const CLOUDS = [
  { base: [26, 70, 150, 32], puffs: [[44, 74, 24], [72, 56, 30], [106, 42, 36], [142, 56, 28], [166, 76, 20], [92, 70, 28]] },
  { base: [20, 74, 160, 26], puffs: [[40, 78, 20], [66, 62, 26], [96, 52, 30], [128, 58, 26], [156, 70, 22], [112, 74, 22]] },
  { base: [34, 66, 132, 36], puffs: [[54, 72, 22], [80, 48, 30], [112, 34, 34], [140, 54, 26], [100, 68, 30]] },
].map(({ base, puffs }) => pillPath(...base) + puffs.map(([cx, cy, r]) => circlePath(cx, cy, r)).join(''))

/** A hill ridge across `width` units: a smooth line through seeded heights, closed down to `bottom`. */
export function ridge(seed, width, top, depth, bottom, step = 120) {
  const random = mulberry32(seed)
  const points = []
  for (let x = -step; x <= width + step; x += step) points.push([x, top + random() * depth])
  let d = `M${points[0][0]} ${bottom}L${points[0][0]} ${round(points[0][1])}`
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1]
    const [x1, y1] = points[i]
    const mx = (x0 + x1) / 2
    d += `C${round(mx)} ${round(y0)} ${round(mx)} ${round(y1)} ${round(x1)} ${round(y1)}`
  }
  return `${d}L${points[points.length - 1][0]} ${bottom}Z`
}

/** Where the flowers in a row stand: [x, y, scale, sway direction], from a seed. */
export function flowerRow(seed, count, width, y, size, jitter) {
  const random = mulberry32(seed)
  return Array.from({ length: count }, (_, i) => {
    const x = ((i + 0.5) / count) * width + (random() - 0.5) * (width / count) * 0.5
    return [round(x), round(y + random() * jitter), round(size * (0.72 + random() * 0.5)), random() < 0.5 ? -1 : 1]
  })
}
