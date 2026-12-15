// Adapted from Motion Primitives "GlowEffect" (https://motion-primitives.com/docs/glow-effect).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; only its "breathe" mode, as the scale of an `m.div` inside its own MotionProvider (see
// src/motion/MotionProvider.jsx), keeping the original's willChange and backfaceVisibility. The scale is a motion
// value the caller drives (the deck ring: the record's measured loudness through useSpring) instead of a fixed
// repeating loop. No gradients, colours, blur or Tailwind classes.
import { m } from 'motion/react'
import MotionProvider from '../../../../motion/MotionProvider'

export default function BreatheRing({ ref, scale, className, children }) {
  return (
    <MotionProvider>
      <m.div ref={ref} className={className} style={{ scale, willChange: 'transform', backfaceVisibility: 'hidden' }}>
        {children}
      </m.div>
    </MotionProvider>
  )
}
