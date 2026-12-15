// Adapted from Motion Primitives "Infinite Slider" (https://motion-primitives.com/docs/infinite-slider).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; an `m` element inside its own MotionProvider (see src/motion/MotionProvider.jsx), never
// `motion`, and no layout props; a ResizeObserver on its own element in place of react-use-measure; no hover speed and
// no gap (the strip is decoration and takes no pointer events); the two copies are not children but one picture each,
// the record cover's own stuttered column of bedspread (x 0-37, y 572-640 of the 640px cover) repeated edge to edge by
// a CSS border image; it moves only while `running`, stops where it is when that turns false, and goes on from there
// when it turns true again (upstream's hover branch: the remaining distance first, then the loop). Until `live` (the
// theme's ambient motion is allowed) the same strip is plain markup, so the theme wave, the lite profile and reduced
// motion never run the Motion code.
import { useEffect, useRef, useState } from 'react'
import { animate, m, useMotionValue } from 'motion/react'
import MotionProvider from '../../../../motion/MotionProvider'

const SPEED = 14 // px per second

function Copies({ src }) {
  const picture = { borderImageSource: `url("${src}")` }

  return (
    <>
      <div className="corduroy-dreams-hem__copy" style={picture} />
      <div className="corduroy-dreams-hem__copy" style={picture} />
    </>
  )
}

function Track({ src, running }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))

    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!running || !width) {
      return undefined
    }

    let controls = null
    const loop = () => {
      controls = animate(x, [0, -width], { ease: 'linear', duration: width / SPEED, repeat: Infinity, repeatType: 'loop' })
    }
    const from = x.get()

    if (from >= 0 || from <= -width) {
      x.set(0)
      loop()
    } else {
      controls = animate(x, [from, -width], { ease: 'linear', duration: (from + width) / SPEED, onComplete: loop })
    }

    return () => controls?.stop()
  }, [running, width, x])

  return (
    <div ref={ref} className="corduroy-dreams-hem">
      <m.div className="corduroy-dreams-hem__track" style={{ x }}>
        <Copies src={src} />
      </m.div>
    </div>
  )
}

export default function StutterStrip({ src, live, running }) {
  if (!live) {
    return (
      <div className="corduroy-dreams-hem">
        <div className="corduroy-dreams-hem__track">
          <Copies src={src} />
        </div>
      </div>
    )
  }

  return (
    <MotionProvider>
      <Track src={src} running={running} />
    </MotionProvider>
  )
}
