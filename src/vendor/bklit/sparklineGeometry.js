// Adapted from Bklit UI "Sparkline" geometry (https://github.com/bklit/bklit-ui).
// MIT License, Copyright (c) 2026 uixmat; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; no screen-reader summary and no dataKey lookup (the data
// is plain numbers); the curves are picked by the site's trace styles
// (monotone for "area", natural for "line", step-after for "steps") and the
// bars are Bklit's single-path bars; yAtX and barYAtX added, so a crosshair can
// sit anywhere on the trace and not only on a data point; mergeLevels added,
// so bars keep a readable width on any screen; an optional minimum bar height.
import { curveMonotoneX, curveNatural, curveStepAfter, area as d3Area, line as d3Line } from 'd3-shape'

/** The curve of each line style a theme can pick (manifest.levels.variant). "bars" has none. */
export const SPARKLINE_CURVES = {
  area: curveMonotoneX,
  line: curveNatural,
  steps: curveStepAfter,
}

export function resolveSparklinePadding(padding, fallback) {
  if (typeof padding === 'number' || padding === undefined) {
    const p = padding ?? fallback
    return { top: p, right: p, bottom: p, left: p }
  }

  return {
    top: padding.top ?? fallback,
    right: padding.right ?? fallback,
    bottom: padding.bottom ?? fallback,
    left: padding.left ?? fallback,
  }
}

/** Value domain: the data's own range unless `yDomain` fixes either end. */
export function computeSparklineDomain(values, options = {}) {
  let min = Number.POSITIVE_INFINITY
  let max = Number.NEGATIVE_INFINITY

  for (const value of values) {
    if (Number.isFinite(value)) {
      min = Math.min(min, value)
      max = Math.max(max, value)
    }
  }

  if (min === Number.POSITIVE_INFINITY) {
    min = 0
    max = 0
  }

  min = options.yDomain?.[0] ?? min
  max = options.yDomain?.[1] ?? max

  if (min === max) {
    // Flat series: centre the line instead of pinning it to an edge.
    return [min - 1, max + 1]
  }

  return [min, max]
}

/**
 * Points in pixels. kind 'point' spreads them from edge to edge (lines);
 * kind 'band' puts each in the middle of an equal band (bars), whose width is
 * returned as `band`.
 */
export function computeSparklineLayout(values, { width, height, padding, domain, kind = 'point' }) {
  const innerWidth = Math.max(0, width - padding.left - padding.right)
  const innerHeight = Math.max(0, height - padding.top - padding.bottom)
  const [d0, d1] = domain
  const yOf = (value) => padding.top + innerHeight - ((value - d0) / (d1 - d0)) * innerHeight
  const n = values.length
  const band = kind === 'band' && n > 0 ? innerWidth / n : 0
  const step = n > 1 ? innerWidth / (n - 1) : 0

  const points = values.map((value, i) => ({
    x: kind === 'band'
      ? padding.left + band * (i + 0.5)
      : padding.left + (n > 1 ? step * i : innerWidth / 2),
    y: Number.isFinite(value) ? yOf(value) : Number.NaN,
    value,
  }))

  const baseline = Math.min(Math.max(0, d0), d1)
  return { points, baselineY: yOf(baseline), band, domain }
}

const isDefined = (point) => Number.isFinite(point.y)

export function buildSparklineLinePath(points, curve = curveMonotoneX) {
  return d3Line().defined(isDefined).x((p) => p.x).y((p) => p.y).curve(curve)(points) ?? ''
}

export function buildSparklineAreaPath(points, baselineY, curve = curveMonotoneX) {
  return d3Area().defined(isDefined).x((p) => p.x).y0(baselineY).y1((p) => p.y).curve(curve)(points) ?? ''
}

const round = (value) => Math.round(value * 100) / 100

/** One bar as a path segment, rounding the corners away from the baseline. */
export function buildSparklineBarSegment(cx, barWidth, y, baselineY, radius) {
  const height = Math.abs(baselineY - y)

  if (height === 0 || barWidth <= 0) {
    return ''
  }

  const x0 = round(cx - barWidth / 2)
  const x1 = round(cx + barWidth / 2)
  const r = Math.min(radius, barWidth / 2, height)
  const up = y < baselineY
  const tip = round(y)
  const base = round(baselineY)

  if (r <= 0) {
    return `M${x0},${base}V${tip}H${x1}V${base}Z`
  }

  const dir = up ? 1 : -1
  const rr = round(r)
  const sweep = up ? 1 : 0
  return (
    `M${x0},${base}V${round(tip + dir * r)}`
    + `A${rr},${rr} 0 0 ${sweep} ${round(x0 + r)},${tip}`
    + `H${round(x1 - r)}`
    + `A${rr},${rr} 0 0 ${sweep} ${x1},${round(tip + dir * r)}`
    + `V${base}Z`
  )
}

export function sparklineBarWidth(band, gap) {
  return Math.max(1, band - gap)
}

/**
 * All bars as a single path: one DOM node, however many bars. A bar is at
 * least `minHeight` tall, so a silent slice still shows on the baseline.
 */
export function buildSparklineBarsPath(layout, { gap, radius, minHeight = 0 }) {
  const barWidth = sparklineBarWidth(layout.band, gap)
  const { baselineY } = layout
  let d = ''

  for (const point of layout.points) {
    if (Number.isFinite(point.y)) {
      const y = Math.abs(baselineY - point.y) < minHeight ? baselineY - minHeight : point.y
      d += buildSparklineBarSegment(point.x, barWidth, y, baselineY, radius)
    }
  }

  return d
}

/**
 * Loudness slices merged into `count` longer ones. Each value is an RMS over an
 * equal slice, so a merged value is the RMS of its group: the square root of
 * the mean of the squares. The measurement stays exact; only the slices grow.
 */
export function mergeLevels(values, count) {
  if (count >= values.length) {
    return values
  }

  const merged = []

  for (let i = 0; i < count; i++) {
    const start = Math.floor((i * values.length) / count)
    const end = Math.floor(((i + 1) * values.length) / count)
    let sum = 0
    let n = 0

    for (let j = start; j < end; j++) {
      if (Number.isFinite(values[j])) {
        sum += values[j] * values[j]
        n += 1
      }
    }

    merged.push(n > 0 ? Math.sqrt(sum / n) : Number.NaN)
  }

  return merged
}

/** The trace's height at any x, straight between the two nearest points. */
export function yAtX(layout, x) {
  const { points, baselineY } = layout

  if (points.length === 0) {
    return baselineY
  }

  if (x <= points[0].x) {
    return points[0].y
  }

  for (let i = 1; i < points.length; i++) {
    const right = points[i]

    if (x <= right.x) {
      const left = points[i - 1]
      const t = right.x === left.x ? 0 : (x - left.x) / (right.x - left.x)
      return left.y + (right.y - left.y) * t
    }
  }

  return points[points.length - 1].y
}

/** The height at x of a step-after trace: the value of the last point at or before x. */
export function stepYAtX(layout, x) {
  const { points, baselineY } = layout

  if (points.length === 0) {
    return baselineY
  }

  let y = points[0].y

  for (const point of points) {
    if (point.x > x) {
      break
    }

    y = point.y
  }

  return Number.isFinite(y) ? y : baselineY
}

/** The top of the bar under x, or the baseline where there is none. */
export function barYAtX(layout, x) {
  const { points, band, baselineY } = layout

  if (points.length === 0 || band <= 0) {
    return baselineY
  }

  const index = Math.min(points.length - 1, Math.max(0, Math.floor((x - (points[0].x - band / 2)) / band)))
  const y = points[index].y
  return Number.isFinite(y) ? y : baselineY
}

/**
 * Tween frame between two layouts. Points take the target x; the previous
 * shape is resampled onto the target grid so series of different lengths
 * rise and fall into place. Missing values snap.
 */
export function interpolateSparklineLayout(from, to, t) {
  const m = from.points.length
  const n = to.points.length
  const fromYAt = (i) => {
    if (m === 0) {
      return Number.NaN
    }

    if (m === n) {
      return from.points[i]?.y ?? Number.NaN
    }

    const position = n > 1 ? (i / (n - 1)) * (m - 1) : 0
    const lo = Math.floor(position)
    const a = from.points[lo]?.y ?? Number.NaN
    const b = from.points[Math.min(m - 1, lo + 1)]?.y ?? Number.NaN
    return a + (b - a) * (position - lo)
  }

  return {
    ...to,
    baselineY: from.baselineY + (to.baselineY - from.baselineY) * t,
    points: to.points.map((point, i) => {
      const fromY = fromYAt(i)
      return Number.isFinite(fromY) && Number.isFinite(point.y)
        ? { ...point, y: fromY + (point.y - fromY) * t }
        : point
    }),
  }
}
