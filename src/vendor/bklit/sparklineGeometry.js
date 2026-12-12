// Adapted from Bklit UI "Sparkline" geometry (https://github.com/bklit/bklit-ui).
// MIT License, Copyright (c) 2026 uixmat; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; only the line and area helpers the site uses (no bars,
// no screen-reader summary, no dataKey lookup: the data is plain numbers),
// and only the monotone curve; yAtX added, so a crosshair can sit anywhere on
// the trace and not only on a data point.
import { curveMonotoneX, area as d3Area, line as d3Line } from 'd3-shape'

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

export function computeSparklineLayout(values, { width, height, padding, domain }) {
  const innerWidth = Math.max(0, width - padding.left - padding.right)
  const innerHeight = Math.max(0, height - padding.top - padding.bottom)
  const [d0, d1] = domain
  const yOf = (value) => padding.top + innerHeight - ((value - d0) / (d1 - d0)) * innerHeight
  const n = values.length
  const step = n > 1 ? innerWidth / (n - 1) : 0

  const points = values.map((value, i) => ({
    x: padding.left + (n > 1 ? step * i : innerWidth / 2),
    y: Number.isFinite(value) ? yOf(value) : Number.NaN,
    value,
  }))

  const baseline = Math.min(Math.max(0, d0), d1)
  return { points, baselineY: yOf(baseline), domain }
}

const isDefined = (point) => Number.isFinite(point.y)

export function buildSparklineLinePath(points) {
  return d3Line().defined(isDefined).x((p) => p.x).y((p) => p.y).curve(curveMonotoneX)(points) ?? ''
}

export function buildSparklineAreaPath(points, baselineY) {
  return d3Area().defined(isDefined).x((p) => p.x).y0(baselineY).y1((p) => p.y).curve(curveMonotoneX)(points) ?? ''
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
