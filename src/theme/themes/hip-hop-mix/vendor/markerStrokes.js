// Adapted from Kokonut UI "Marker Text" (https://kokonutui.com/docs/texts/marker-text).
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the stroke geometry is kept (strokesFor with the circle and underline marks, and the helpers they
// use), as plain JS; no React, context, masks, lucide icon, cn or Tailwind. A stroke is returned as its ink outline
// alone: the pen path and the stroke-dashoffset mask that drew it are gone, because this theme uncovers each mark
// with a clip-path wipe (BandLayer.jsx). Nothing else changed, so a phrase gets the same wobble as upstream.

/** Deterministic noise, so a resize redraws the same wobble. */
function random(seed) {
  let n = seed
  return () => {
    n += 1
    const x = Math.sin(n * 12.9898 + seed * 78.233) * 43_758.5453
    return x - Math.floor(x)
  }
}

export function hash(text) {
  let h = 7
  for (const char of text) {
    h = (h * 31 + (char.codePointAt(0) ?? 0)) % 1_000_003
  }
  return h
}

const r1 = (n) => Math.round(n * 10) / 10

function polyline(points) {
  return points.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${r1(x)} ${r1(y)}`).join('')
}

/**
 * A pen stroke as a filled shape: the centre line offset to both sides by half the width at each point, with round
 * ends. Unlike an SVG stroke, the width can change along the way, which is what makes it read as ink.
 */
function outline(points, widths) {
  const left = []
  const right = []
  const last = points.length - 1
  for (let i = 0; i <= last; i++) {
    const prev = points[Math.max(0, i - 1)]
    const next = points[Math.min(last, i + 1)]
    const dx = next[0] - prev[0]
    const dy = next[1] - prev[1]
    const len = Math.hypot(dx, dy) || 1
    const half = widths[i] / 2
    const nx = (-dy / len) * half
    const ny = (dx / len) * half
    left.push([points[i][0] + nx, points[i][1] + ny])
    right.push([points[i][0] - nx, points[i][1] - ny])
  }
  const endCap = r1(widths[last] / 2)
  const startCap = r1(widths[0] / 2)
  const back = right.reverse()
  return `${polyline(left)}A${endCap} ${endCap} 0 0 0 ${r1(back[0][0])} ${r1(back[0][1])}${polyline(back).replace('M', 'L')}A${startCap} ${startCap} 0 0 0 ${r1(left[0][0])} ${r1(left[0][1])}Z`
}

/** Pressure along a stroke: the pen lands, presses, then lifts off. */
function pressure(t, base) {
  const land = Math.min(1, t / 0.1)
  const lift = Math.min(1, (1 - t) / 0.18)
  return base * (0.45 + 0.55 * Math.sin((land * Math.PI) / 2)) * (0.55 + 0.45 * lift)
}

/** A slow, uneven wave for edges that should look hand drawn. */
function wobble(rand, amp) {
  const p1 = rand() * Math.PI * 2
  const p2 = rand() * Math.PI * 2
  const f1 = 1 + rand() * 1.5
  const f2 = 3 + rand() * 3
  return (t) => amp * (0.7 * Math.sin(t * f1 * Math.PI + p1) + 0.3 * Math.sin(t * f2 * Math.PI + p2))
}

function sample(count, at) {
  const points = []
  for (let i = 0; i <= count; i++) {
    points.push(at(i / count))
  }
  return points
}

function penStroke(points, width, key) {
  const widths = points.map((_, i) => pressure(i / (points.length - 1), width))
  return { key, shape: outline(points, widths) }
}

function circleStroke(box, rand, width, key) {
  const cx = (box.left + box.right) / 2
  const cy = (box.top + box.bottom) / 2
  const rx = (box.right - box.left) / 2 + 8
  const ry = (box.bottom - box.top) / 2 + 4
  const tilt = ((rand() - 0.5) * 6 * Math.PI) / 180
  const start = -Math.PI * (0.62 + rand() * 0.12)
  // A hand never closes a loop exactly: it runs past the start and drifts outward, so the two ends cross instead of
  // meeting.
  const sweep = Math.PI * 2 + 0.45 + rand() * 0.2
  const drift = 0.05 + rand() * 0.04
  const wave = wobble(rand, 0.025)
  const steps = Math.max(48, Math.round((rx + ry) / 3))
  const points = sample(steps, (t) => {
    const a = start + sweep * t
    const grow = 1 - drift / 2 + drift * t + wave(t)
    const x = Math.cos(a) * rx * grow
    const y = Math.sin(a) * ry * grow
    return [cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt)]
  })
  return penStroke(points, width, key)
}

/**
 * The ink of one mark round the line boxes of a phrase (relative to the layer the marks are drawn in): one stroke
 * per line. `type` is 'circle' or 'underline'.
 */
export function strokesFor(entry, lines, seed, index) {
  const rand = random(seed)
  const lineHeight = lines[0].bottom - lines[0].top
  const width = entry.strokeWidth ?? Math.min(4.5, Math.max(1.6, lineHeight * 0.085))

  if (entry.type === 'underline') {
    return lines.map((line, i) => {
      const h = line.bottom - line.top
      const bow = (rand() - 0.5) * 3
      const slope = (rand() - 0.5) * 2.4
      const wave = wobble(rand, 0.5)
      const x0 = line.left - 2 - rand() * 3
      const x1 = line.right + 2 + rand() * 4
      const y = line.bottom + Math.max(1, h * 0.04)
      const steps = Math.max(8, Math.round((x1 - x0) / 6))
      const points = sample(steps, (t) => [
        x0 + (x1 - x0) * t,
        y + Math.sin(t * Math.PI) * bow + slope * (t - 0.5) + wave(t),
      ])
      return penStroke(points, width, `${index}-${i}`)
    })
  }

  // Circles don't wrap upstream either, but if the phrase is longer than a line anyway, each line gets its own.
  return lines.map((line, i) => circleStroke(line, rand, width, `${index}-${i}`))
}
