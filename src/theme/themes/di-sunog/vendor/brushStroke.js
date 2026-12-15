// Adapted from Kokonut UI "Tear Button" (https://kokonutui.com/docs/buttons/tear-button).
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS, no component. Its tornEdge() builds a torn edge from small "fibre" offsets; the same idea
// gives the vellum's torn sides (raggedColumn) and every bristle its ragged top and bottom (brushStroke). Seeded,
// so every stroke is the same on every visit.
import { mulberry32 } from '../../../seeded'

// Tear Button's FIBRES: px offsets along its tear.
const FIBRES = [1.6, 0.4, 2.2, 0.9, 1.8, 0.2, 2.4, 1.1, 0.5, 2, 1.4, 0.3, 2.3, 0.8, 1.7, 0.1, 2.1, 1.2, 0.6, 1.9]

// One dry-brush stroke in a 1000 x 100 box, the head at x = 0. Returns polygons of [x, y].
export function brushStroke({ seed, bristles = 16, dry = 0.4, taper = 0.45, flecks = 14, step = 16 }) {
  const random = mulberry32(seed)
  const L = 1000
  const HALF = 26 // half the body's thickness
  const p1 = random() * 6.28
  const p2 = random() * 6.28
  const p3 = random() * 6.28
  // The centre line and the thickness wander a little: a hand, not a ruler.
  const centre = (u) => 50 + Math.sin(u * 3.1 + p1) * 2.4 + Math.sin(u * 8.3 + p2) * 0.8
  const thick = (u) => {
    const head = u < 0.04 ? 0.62 + 0.38 * Math.sin((u / 0.04) * (Math.PI / 2)) : 1
    const tail = u < 1 - taper ? 1 : 1 - 0.72 * ((u - (1 - taper)) / taper) ** 1.25
    return HALF * head * tail * (1 + 0.07 * Math.sin(u * 11 + p3))
  }
  const polys = []
  const lane = 2 / bristles
  for (let i = 0; i < bristles; i++) {
    const v = -1 + (i + 0.5) * lane // this bristle's place across the stroke, -1 to 1
    const edge = Math.abs(v)
    const end = 1 - dry * (0.1 + 0.9 * (0.5 * random() + 0.5 * edge ** 1.5)) // outer bristles run out first
    const start = 0.006 + 0.035 * edge ** 2.2 + random() * 0.012 // a rounded head
    const splay = (random() - 0.5) * 0.5 // how far this bristle drifts once it dries
    let u = start
    while (u < end - 0.002) {
      const dryness = Math.max(0, (u - (1 - dry)) / dry) // 0 while wet, 1 at the very end
      // Wet: long runs that overlap their neighbours, sometimes a thin streak. Drying: short, thin runs
      // with gaps. The outer bristles skip on the paper even while wet.
      const skip = (edge > 0.8 ? 0.45 : 0) + 0.9 * dryness
      const streak = dryness === 0 && random() < 0.22
      const run = streak ? 0.08 + random() * 0.25 : 0.04 + random() * (dryness > 0 ? 0.08 : 0.35)
      const b = Math.min(end, u + run)
      const fat = dryness > 0 ? 0.5 + random() * 0.45 : streak ? 0.62 : 1.22
      const xs = []
      for (let x = u * L; x < b * L; x += step) xs.push(x)
      xs.push(b * L) // end exactly where the next run starts, or the seam shows as a white dash
      const top = []
      const bottom = []
      for (const x of xs) {
        const uu = x / L
        const dd = Math.max(0, (uu - (1 - dry)) / dry)
        const t = thick(uu)
        const mid = centre(uu) + splay * dd * HALF * 0.35 + v * t
        const h = (lane / 2) * t * fat
        const fibre = (edge > 0.8 ? 2.6 : 1.1) * (0.4 + dd) // the ragged bristle edge
        top.push([x, mid - h - random() * fibre])
        bottom.push([x, mid + h + random() * fibre])
      }
      if (top.length > 1) polys.push([...top, ...bottom.reverse()])
      u = b + (random() < skip ? 0.004 + random() * (0.012 + 0.05 * dryness) : 0)
    }
  }
  for (let k = 0; k < flecks; k++) {
    const u = 1 - dry * 1.2 * random() ** 0.7
    const side = random() < 0.5 ? -1 : 1
    const x = u * L + (random() - 0.2) * 50
    const y = centre(u) + side * (thick(u) + 1.5 + random() * 10)
    const r = 0.5 + random() * 1.6
    const pts = []
    for (let j = 0; j < 5; j++) {
      const ang = (j / 5) * 6.283 + random() * 0.6
      const rr = r * (0.6 + random() * 0.6)
      pts.push([x + Math.cos(ang) * rr * 2.4, y + Math.sin(ang) * rr])
    }
    polys.push(pts)
  }
  return polys
}

const toD = (polys, fx) =>
  polys.map((p) => 'M' + p.map(([x, y]) => `${fx(x)} ${y.toFixed(1)}`).join('L') + 'Z').join('')

/** A stroke's path for viewBox="0 0 1000 100": whole-number x, one decimal y. */
export const strokePath = (options) => toD(brushStroke(options), Math.round)

/** The deck ring: the stroke bent round the platter. x along the stroke becomes the angle, y across it the radius. */
export function ringPath(options, { cx = 45, cy = 53, r = 44.6, width = 4.2, start = -90, sweep = 344 } = {}) {
  const bent = brushStroke(options).map((p) => p.map(([x, y]) => {
    const a = ((start + (x / 1000) * sweep) * Math.PI) / 180
    const rr = r + ((y - 50) / 26) * (width / 2)
    return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]
  }))
  return toD(bent, (x) => x.toFixed(1))
}

/** The vellum's torn sides as a clip-path, after tornEdge(): both sides step down every 100/rows %. */
export function raggedColumn(seed = 97, rows = 200, depth = 2.6) {
  const random = mulberry32(seed)
  const left = []
  const right = []
  for (let k = 0; k <= rows; k++) {
    const y = ((k / rows) * 100).toFixed(1)
    const inL = FIBRES[Math.floor(random() * FIBRES.length)] * depth + random() * 1.4
    const inR = FIBRES[Math.floor(random() * FIBRES.length)] * depth + random() * 1.4
    left.push(`${inL.toFixed(1)}px ${y}%`)
    right.push(`calc(100% - ${inR.toFixed(1)}px) ${y}%`)
  }
  return `polygon(${[...left, ...right.reverse()].join(',')})`
}
