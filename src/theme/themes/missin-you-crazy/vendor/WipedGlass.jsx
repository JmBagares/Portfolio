// Adapted from Motion Primitives "Spotlight" (https://motion-primitives.com/docs/spotlight).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; `m` elements inside their own MotionProvider; the spring-follow is kept (stiffness 120,
// damping 20), but the position comes from useThemePointer (the theme's one shared document listener, mouse only)
// instead of listeners on the parent, and moves by transform instead of left and top. The light becomes a patch
// wiped clear in the fogged window: darker glass with the city's lights in focus inside it (a counter-moving view,
// so the patch moves without repainting the page). No blur, no Tailwind. Only for a mouse, with reduced motion
// off, once the theme has settled.
import { useState } from 'react'
import { m, useReducedMotion, useSpring, useTransform } from 'motion/react'
import MotionProvider from '../../../../motion/MotionProvider'
import { useThemeState } from '../../../ThemeContext'
import useThemeMotion from '../../../useThemeMotion'
import useThemePointer from '../../../useThemePointer'
import { BOKEH } from '../lights.js'

const HALF = 160
const SPRING = { stiffness: 120, damping: 20 }

function Patch() {
  const enabled = !useReducedMotion()
  const [moved, setMoved] = useState(false)
  const x = useSpring(0, SPRING)
  const y = useSpring(0, SPRING)
  const viewX = useTransform(x, (value) => HALF - value)
  const viewY = useTransform(y, (value) => HALF - value)

  useThemePointer((point) => {
    if (moved) {
      x.set(point.x)
      y.set(point.y)
      return
    }

    // The first move places the patch under the mouse; after that it trails behind with the spring.
    x.jump(point.x)
    y.jump(point.y)
    setMoved(true)
  }, enabled)

  return (
    <m.div className={`missin-you-crazy-wipe${enabled && moved ? ' missin-you-crazy-wipe--on' : ''}`} style={{ x, y }}>
      <m.div className="missin-you-crazy-wipe__view" style={{ x: viewX, y: viewY }}>
        <svg className="missin-you-crazy-wipe__city" width="100%" height="100%">
          {BOKEH.map((light, index) => (
            <circle
              key={index}
              className={light.warm ? 'missin-you-crazy-point missin-you-crazy-point--warm' : 'missin-you-crazy-point'}
              cx={`${light.left}%`}
              cy={`${light.top}%`}
              r={+(1.4 + light.size / 200).toFixed(2)}
            />
          ))}
        </svg>
      </m.div>
    </m.div>
  )
}

// Mounted only for a mouse and after the theme's wave, so a phone never builds it and the wave's commit stays light.
export default function WipedGlass() {
  const { pointer } = useThemeMotion()
  const { phase } = useThemeState()

  if (!pointer || phase !== 'settled') {
    return null
  }

  return (
    <MotionProvider>
      <Patch />
    </MotionProvider>
  )
}
