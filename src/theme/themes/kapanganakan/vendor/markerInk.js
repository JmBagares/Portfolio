// Adapted from Kokonut UI "Marker Text" (https://kokonutui.com/docs/texts/marker-text).
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; only the pen: the seeded noise (random), the pressure-varying ink outline (outline, pressure),
// the hand-drawn wobble, sample, penStroke and the pen's easing (PEN_EASE, as cubic-bezier numbers for anime.js). No
// words are marked: the theme draws one long stroke along each edge of Side B (inkEdge). No React, no lucide, no
// Tailwind, no IntersectionObserver or mask of its own (the theme's band wipes the ink in with clip-path).

// A hand accelerates into a stroke and eases out of it.
export const PEN_EASE = [0.45, 0.05, 0.25, 1]

/** Deterministic noise, so every visit draws the same wobble. */
export function random(seed) {
  let n = seed
  return () => {
    n += 1
    const x = Math.sin(n * 12.9898 + seed * 78.233) * 43_758.5453
    return x - Math.floor(x)
  }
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

function penStroke(points, width) {
  const widths = points.map((_, i) => pressure(i / (points.length - 1), width))
  return { shape: outline(points, widths), pen: polyline(points) }
}

/**
 * One pen stroke across a 1600 x 12 box, along its middle: it lands thin at the left, presses, and lifts off at the
 * right. `seed` picks the wobble.
 */
export function inkEdge(seed) {
  const wave = wobble(random(seed), 1.1)
  return penStroke(sample(96, (t) => [t * 1600, 6 + wave(t)]), 3.4)
}
