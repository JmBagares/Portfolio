// Adapted from Watermelon UI "Knob Slider" (https://github.com/WatermelonCorp/watermelon-platform).
// Watermelon UI: https://ui.watermelon.sh
// MIT License, Copyright (c) 2026 Watermelon Platform Contributors; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the knob's ring of 72 ticks is kept, as one SVG path string for a run of ticks instead of 72
// <line> elements, placed around any centre and between any two radii (here the turntable's strobe, whose 72
// light wedges the ticks sit on); no knob, pointer, digits, dragging, blur or Tailwind. Display only.

export const TICKS = 72

// The strobe and the mat share this centre, in the deck's own percentages (index.css .deck__strobe, .deck__mat).
const CX = 45
const CY = 53

/** The angle of tick k in radians, clockwise from 12 o'clock: the middle of the strobe's k-th light wedge. */
export function tickAngle(k) {
  return (((k * 360) / TICKS) + 0.8) * (Math.PI / 180)
}

/** Ticks `from` (inclusive) to `to` (exclusive) as radial strokes from radius r1 to r2, in one path. */
export function tickPath(from, to, r1, r2, cx = CX, cy = CY) {
  let d = ''

  for (let k = from; k < to; k++) {
    const a = tickAngle(k)
    const x = Math.sin(a)
    const y = -Math.cos(a)
    d += `M${(cx + r1 * x).toFixed(2)} ${(cy + r1 * y).toFixed(2)}L${(cx + r2 * x).toFixed(2)} ${(cy + r2 * y).toFixed(2)}`
  }

  return d
}

/** Where the outer end of tick k lies, in the same percentages. */
export function tickEnd(k, r, cx = CX, cy = CY) {
  const a = tickAngle(k)
  return { x: cx + r * Math.sin(a), y: cy - r * Math.cos(a), angle: a - Math.PI / 2 }
}
