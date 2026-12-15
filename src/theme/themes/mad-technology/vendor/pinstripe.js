// Adapted from Watermelon UI "Stats 1" (https://github.com/WatermelonCorp/watermelon-platform).
// Watermelon UI: https://ui.watermelon.sh
// MIT License, Copyright (c) 2026 Watermelon Platform Contributors; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the cards' double pinstripe background (a strong and a faint hairline in every period, as a
// repeating-linear-gradient) is kept, as a function of its angle, colour, strengths and period instead of three
// fixed strings; no cards, icons, ratings or Tailwind. Here it prints the cover's line tone and crosshatch.

/**
 * A CSS background-image: in every `period` px along `angle`, a 1px line of `rgb` at alpha `strong`, then half a
 * period later a 1px line at alpha `faint`. `rgb` is "r, g, b".
 */
export function pinstripe({ angle, rgb, strong, faint, period }) {
  const half = period / 2

  return `repeating-linear-gradient(${angle}deg, rgba(${rgb}, ${strong}) 0 1px, transparent 1px ${half}px, `
    + `rgba(${rgb}, ${faint}) ${half}px ${half + 1}px, transparent ${half + 1}px ${period}px)`
}
