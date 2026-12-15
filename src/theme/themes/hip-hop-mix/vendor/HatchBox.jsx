// Adapted from Watermelon UI "Stats-4" (https://ui.watermelon.sh).
// Source: https://github.com/WatermelonCorp/watermelon-platform, the stats-4 block's GlowingBorderCard.
// MIT License, Copyright (c) 2026 Watermelon Platform Contributors; see THIRD_PARTY_NOTICES.md.
//
// Changes: only GlowingBorderCard's frame and the repeating-gradient texture inside it are kept, shrunk to a 12px box
// for the minute row in Side B: the border ring is a 1px pen outline and the texture (its ::before) is the card's
// 45-degree stripe recipe re-coloured as pen hatching (the rules are under "Minute boxes" in theme-hip-hop-mix.css).
// No glow, no mouse tracking, no content, no Tailwind. The hatching is uncovered from the left by
// clip-path: inset(0 X 0 0), with X read from the --hip-hop-mix-left variable that the caller writes on the box.
export default function HatchBox({ tilt }) {
  return <span className="hip-hop-mix-hatch" style={{ rotate: tilt }} />
}
