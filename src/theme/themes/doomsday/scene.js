import { mulberry32 } from '../../seeded'

// The theme's geometry and timing, as plain functions with no DOM. Everything comes from fixed seeds or from the
// record's measured loudness, so it is the same on every visit.

const round = (value) => Math.round(value * 10) / 10

// A circle or an ellipse as one closed subpath, drawn clockwise, so overlapping ones in a path fill as one shape.
function ring(cx, cy, rx, ry = rx) {
  return `M${round(cx - rx)} ${round(cy)}a${round(rx)} ${round(ry)} 0 1 1 ${round(2 * rx)} 0a${round(rx)} ${round(ry)} 0 1 1 ${round(-2 * rx)} 0Z`
}

function shuffled(list, random) {
  const out = [...list]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * The far city along the bottom of the page (viewBox 0 0 1600 240): every face in one path, every window in
 * another. Buildings run left to right, 36 to 96 wide with 0 to 6 apart and 38 to 92% of the height; some carry a
 * roof box, and about a third of the windows are dark.
 */
export function skyline(seed) {
  const random = mulberry32(seed)
  const faces = []
  const windows = []

  for (let x = 0; x < 1600;) {
    const width = 36 + random() * 60
    const top = 240 - 240 * (0.38 + random() * 0.54)
    faces.push(`M${round(x)} 240V${round(top)}h${round(width)}V240Z`)

    if (random() < 0.3) {
      const boxWidth = 10 + random() * 14
      const boxHeight = 6 + random() * 8
      const boxX = x + 4 + random() * Math.max(0, width - boxWidth - 8)
      faces.push(`M${round(boxX)} ${round(top + 1)}V${round(top - boxHeight)}h${round(boxWidth)}V${round(top + 1)}Z`)
    }

    for (let y = top + 6; y + 8 <= 234; y += 14) {
      for (let wx = x + 6; wx + 12 <= x + width; wx += 12) {
        if (random() >= 0.32) {
          windows.push(`M${round(wx)} ${round(y)}h6v8h-6Z`)
        }
      }
    }

    x += width + random() * 6
  }

  return { faces: faces.join(''), windows: windows.join('') }
}

const CORNER_COLOURS = ['cream', 'blue', 'slate']

/**
 * One corner of the near city (viewBox 0 0 400 400), drawn for the bottom-left corner: three buildings from the
 * outer edge (x = 0) inward, the outermost the tallest, each with a dot-shaded strip on its inner side, roof boxes
 * and lit or dark windows; and two dark plumes rising from behind the roofs. The right corner is this, mirrored.
 */
export function corner(seed) {
  const random = mulberry32(seed)
  const colours = shuffled(CORNER_COLOURS, random)
  const heights = [0, 0, 0].map(() => 180 + random() * 150).sort((a, b) => b - a)
  const buildings = []
  const lit = []
  const dark = []
  let x = -6

  heights.forEach((height, index) => {
    const width = 80 + random() * 50
    const top = 400 - height
    const shade = 18 + random() * 8
    const roofs = []
    const roofCount = random() < 0.5 ? 1 : 2

    for (let r = 0; r < roofCount; r++) {
      const roofWidth = 14 + random() * 16
      const roofHeight = 10 + random() * 12
      const roofX = x + 10 + r * (width / 2) + random() * Math.max(0, width / 2 - roofWidth - 14)
      roofs.push({ x: round(roofX), y: round(top - roofHeight), w: round(roofWidth), h: round(roofHeight + 1) })
    }

    // Windows on the lit face only, clear of the shaded strip.
    for (let y = top + 16; y + 13 <= 392; y += 21) {
      for (let wx = x + 12; wx + 10 <= x + width - shade - 6; wx += 18) {
        ;(random() < 0.6 ? lit : dark).push(`M${round(wx)} ${round(y)}h10v13h-10Z`)
      }
    }

    buildings.push({
      index,
      colour: colours[index],
      x: round(x),
      y: round(top),
      w: round(width),
      h: round(height + 4),
      shade: { x: round(x + width - shade), w: round(shade) },
      roofs,
    })

    // The next building stands a little behind this one, inward.
    x += width - 4 - random() * 8
  })

  // Two plumes, rising from behind the first two roofs, stepping up and outward to the top of the box.
  const plumes = buildings.slice(0, 2).map((building) => {
    let puffs = ''
    let highlights = ''
    let px = building.x + building.w * (0.35 + random() * 0.3)
    let py = building.y + 10

    for (let step = 0; step < 6; step++) {
      const r = 18 + (step / 5) * 22 * (0.8 + random() * 0.2)
      puffs += ring(px, py, r)
      if (step % 2 === 1) {
        highlights += ring(px - r * 0.3, py - r * 0.35, r * 0.45)
      }
      px -= 8 + random() * 14
      py -= Math.max(28, (building.y + 10) / 5) * (0.85 + random() * 0.3)
    }

    return { puffs, highlights }
  })

  return { buildings, lit: lit.join(''), dark: dark.join(''), plumes }
}

function hole(random, cx, cy, r, side) {
  const drop = r * (0.3 + random() * 0.3)
  return {
    cx: round(cx + (random() - 0.5) * r * 0.8),
    cy: round(side === 'lower' ? cy + drop : cy - drop),
    rx: round(5 + random() * 7),
    ry: round(3 + random() * 5),
  }
}

/**
 * The smoke hanging from Side B's top edge (viewBox 0 0 1600 170): billows spread across the width, centres 10 to
 * 70 down. Each billow is one path, a big puff and a smaller one leaning toward the next, so the bank reads as one
 * rolling mass; `holes` of them, picked by the seed, carry a black hole on their lower half.
 */
export function hangingSmoke(seed, { count, width, r: [rMin, rMax], y: [yMin, yMax], holes }) {
  const random = mulberry32(seed)
  const withHole = new Set(shuffled([...Array(count).keys()], random).slice(0, holes))

  return Array.from({ length: count }, (_, index) => {
    const r = rMin + random() * (rMax - rMin)
    const cx = ((index + 0.5) / count) * width + (random() - 0.5) * (width / count) * 0.3
    const cy = yMin + random() * (yMax - yMin)
    const side = r * (0.5 + random() * 0.2)
    const smoke = ring(cx, cy, r) + ring(cx + r * (0.85 + random() * 0.3), Math.max(yMin, cy - r * 0.35), side)
    const pocket = withHole.has(index) ? hole(random, cx, cy, r, 'lower') : null
    return { smoke, pocket: pocket ? ring(pocket.cx, pocket.cy, pocket.rx, pocket.ry) : null }
  })
}

/**
 * A bank of smoke rising from a bottom corner (viewBox 0 0 420 320, the corner at x = 0), as one path: billows
 * from the biggest at the outer edge to the smallest inward, each overlapping the next, on a solid base, so the
 * bank is tallest in the corner. `holes` black holes (a second path) sit on the billows' upper halves. The billows
 * close up if the bank would run past `width`.
 */
export function risingSmoke(seed, { count, width = 420, r: [rMin, rMax], holes }) {
  const random = mulberry32(seed)
  const radii = Array.from({ length: count }, () => rMin + random() * (rMax - rMin)).sort((a, b) => b - a)
  const withHole = new Set(shuffled([...Array(count).keys()], random).slice(0, holes))
  const puffs = []
  const pockets = []
  let cx = radii[0] * 0.35
  let last = cx

  radii.forEach((r, index) => {
    const cy = 320 - r * (0.9 + random() * 0.15)
    puffs.push({ cx: round(cx), cy: round(cy), r: round(r) })
    // A smaller puff on the shoulder toward the next billow.
    puffs.push({ cx: round(cx + r * 0.7), cy: round(cy - r * 0.2), r: round(r * (0.5 + random() * 0.15)) })
    if (withHole.has(index)) {
      pockets.push(hole(random, cx, cy, r, 'upper'))
    }
    last = cx
    cx += (r + (radii[index + 1] ?? r)) * (0.62 + random() * 0.1)
  })

  // Pull the centres toward the corner until every puff's far edge is inside the box.
  const fit = Math.min(1, ...puffs.map((puff) => (width - 4 - puff.r) / puff.cx))
  const close = (item) => ({ ...item, cx: round(item.cx * fit) })
  const end = radii[radii.length - 1]
  const top = round(320 - end * 0.5)
  const x = round(last * fit)

  // The base runs under the billows and rounds off into the band's bottom edge past the last one; it is drawn
  // clockwise like the rings, so the whole bank fills as one shape.
  const base = `M-20 340V${top}H${x}Q${round(x + end)} ${top} ${round(x + end)} 340Z`

  return {
    smoke: base + puffs.map(close).map((puff) => ring(puff.cx, puff.cy, puff.r)).join(''),
    pockets: pockets.map(close).map((pocket) => ring(pocket.cx, pocket.cy, pocket.rx, pocket.ry)).join(''),
  }
}

function quantile(sorted, q) {
  const at = (sorted.length - 1) * q
  const low = Math.floor(at)
  const high = Math.min(sorted.length - 1, low + 1)
  return sorted[low] + (sorted[high] - sorted[low]) * (at - low)
}

/**
 * Seconds at which lightning strikes: the starts of the slices at or above the record's own 85th percentile of
 * loudness, at least 4 s apart.
 */
export function strikeTimes({ duration, points }, { percentile = 0.85, gap = 4 } = {}) {
  const threshold = quantile([...points].sort((a, b) => a - b), percentile)
  const slice = duration / points.length
  const times = []

  points.forEach((value, index) => {
    const time = index * slice
    if (value >= threshold && (!times.length || time - times[times.length - 1] >= gap)) {
      times.push(time)
    }
  })

  return times
}

/** The record's quiet floor and loud ceiling (10th and 95th percentiles), for scaling the smoke's breath. */
export function levelRange(points) {
  const sorted = [...points].sort((a, b) => a - b)
  return { low: quantile(sorted, 0.1), high: quantile(sorted, 0.95) }
}

/** The index of the first strike after `time` (binary search), or the list's length. */
export function nextStrike(times, time) {
  let low = 0
  let high = times.length

  while (low < high) {
    const mid = (low + high) >> 1
    if (times[mid] <= time) low = mid + 1
    else high = mid
  }

  return low
}

/**
 * Where and how each strike falls: the next slot and bolt shape from a seeded shuffle, never the same slot twice
 * in a row. Slots index into the width's own list (four on wide screens, three on phones).
 */
export function strikePlan(count, seed) {
  const random = mulberry32(seed)
  const plan = []
  let previous = -1

  while (plan.length < count) {
    for (const slot of shuffled([0, 1, 2, 3], random)) {
      if (slot === previous) continue
      plan.push({ slot, shape: Math.floor(random() * 3) })
      previous = slot
    }
  }

  return plan.slice(0, count)
}
