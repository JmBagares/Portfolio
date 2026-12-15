// Adapted from Watermelon UI "CTA 1" (https://ui.watermelon.sh).
// Source: https://github.com/WatermelonCorp/watermelon-platform (registry item cta-1).
// MIT License, Copyright (c) 2026 Watermelon Platform Contributors; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the CTA's two decorative blobs are kept (no section, card, heading or button): the same clip-path
// polygon and its 577 x 310 shape, a soft gradient from one colour to the same colour at 60%, blurred, aria-hidden.
// Here they are the low sun's glow and its haze behind the clouds of the page's sky. Tailwind (aspect, width,
// gradient, opacity, blur-2xl, transform-gpu) became the theme's own CSS (.happiness-glow); the colours are the
// cover's lit cloud cream. The blur sits between the wrapper and the clipped shape, so it softens the shape's
// edges and is drawn into the wrapper's layer once; only the wrapper's opacity changes, with the music.

export const CTA_BLOB =
  'polygon(74.8% 41.9%, 97.2% 73.2%, 100% 34.9%, 92.5% 0.4%, 87.5% 0%, 75% 28.6%, 58.5% 54.6%, 50.1% 56.8%, 46.9% 44%, 48.3% 17.4%, 24.7% 53.9%, 0% 27.9%, 11.9% 74.2%, 24.9% 54.1%, 68.6% 100%, 74.8% 41.9%)'

const SHAPE = { clipPath: CTA_BLOB }

/** The two glows, as the CTA places its blobs: one high on the right (the sun), one low on the left (haze). */
export default function SunGlow() {
  return (
    <>
      <div className="happiness-glow happiness-glow--sun">
        <div className="happiness-glow__blur">
          <div className="happiness-glow__shape" style={SHAPE} />
        </div>
      </div>
      <div className="happiness-glow happiness-glow--haze">
        <div className="happiness-glow__blur">
          <div className="happiness-glow__shape" style={SHAPE} />
        </div>
      </div>
    </>
  )
}
