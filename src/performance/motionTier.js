/**
 * The motion tiers for animation driven from JavaScript (anime.js and
 * Motion). They are the same tiers the CSS follows (see "Motion" in
 * README.md):
 *
 *   - decorative motion only on the full profile with reduced motion off;
 *   - a direct response to a tap or click on every profile, timed by the
 *     tokens (--t-tap, --t-move, --t-open), which are 0s under reduced
 *     motion and shorter on the lite profile;
 *   - pointer effects only for a mouse: (hover: hover) and (pointer: fine).
 *
 * These read the browser, so call them from effects and event handlers,
 * never during render. In render, use useDecorativeMotion().
 */
export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function allowsDecorativeMotion() {
  return document.documentElement.dataset.performance === 'full' && !prefersReducedMotion()
}

export function hasFinePointer() {
  return window.matchMedia('(hover: hover) and (pointer: fine)').matches
}

/** A time token such as --t-open ('0.6s' or '420ms') in milliseconds. */
export function readTime(name, fallback = 0) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const number = parseFloat(value)

  if (!Number.isFinite(number)) {
    return fallback
  }

  return value.endsWith('ms') ? number : number * 1000
}
