// Adapted from Watermelon UI "Stats 1" (https://github.com/WatermelonCorp/watermelon-platform).
// MIT License, Copyright (c) 2026 Watermelon Platform Contributors; see THIRD_PARTY_NOTICES.md.
// Also published at https://ui.watermelon.sh.
//
// Changes: only the card's double pinstripe is kept (no card, icons, metrics or Tailwind), as a function. Upstream
// writes it out per card: repeating-linear-gradient(135deg, c/.08 0 1px, transparent 1px 6px, c/.04 6px 7px,
// transparent 7px 12px). Here the angle, the colour, both strengths and the period are arguments, and every stop
// scales with the period, so the same recipe can turn to 90deg and become corduroy wales.

/**
 * A double pinstripe: a strong hairline at the start of every period and a faint one halfway, as one CSS
 * `repeating-linear-gradient` string. `rgb` is "r, g, b"; `strong` and `faint` are alphas.
 */
export function pinstripe({ angle = 135, rgb, strong = 0.08, faint = 0.04, period = 12 }) {
  const unit = period / 12
  const px = (value) => `${Math.round(value * unit * 100) / 100}px`
  const ink = (alpha) => `rgba(${rgb}, ${alpha})`

  return `repeating-linear-gradient(${angle}deg, ${ink(strong)} 0px, ${ink(strong)} ${px(1)}, transparent ${px(1)}, transparent ${px(6)}, ${ink(faint)} ${px(6)}, ${ink(faint)} ${px(7)}, transparent ${px(7)}, transparent ${px(12)})`
}
