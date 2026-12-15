// Adapted from Motion Primitives "GlowEffect" (https://motion-primitives.com/docs/glow-effect).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the "pulse" mode, as plain functions with no Motion and no React: the radial gradient from the colour
// to transparent, and the pulse's swell in scale (1 to 1.1) and opacity, driven by the song's own beat and loudness
// from the theme's frame loop instead of a 5 s mirrored loop; no blur classes, no Tailwind, no will-change on the
// element (the theme's CSS owns that).

/** The glow's fill: one colour fading to transparent, as in the pulse mode (closest-side, so it never shows a box). */
export function glowGradient(color) {
  return `radial-gradient(closest-side, ${color}, ${color}00)`
}

/**
 * One frame of the pulse for a beat level from 0 to 1 (the beat's swell times the song's loudness): the opacity
 * rises from `rest` by up to `swing`, and the glow grows by up to 10%, the original's scale range.
 */
export function pulseFrame(level, rest, swing) {
  return { opacity: rest + swing * level, scale: 1 + 0.1 * level }
}

/** Writes a frame to the glow element (opacity and transform only, so it stays on the compositor). */
export function drawPulse(element, frame) {
  element.style.opacity = frame.opacity.toFixed(3)
  element.style.transform = `scale(${frame.scale.toFixed(3)})`
}

/** Back to the resting glow of the stylesheet. */
export function clearPulse(element) {
  element.style.removeProperty('opacity')
  element.style.removeProperty('transform')
}
