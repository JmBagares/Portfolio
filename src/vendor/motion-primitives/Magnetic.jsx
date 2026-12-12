// Adapted from Motion Primitives "Magnetic"
// (https://motion-primitives.com/docs/magnetic).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; an `m` element inside its own MotionProvider (see
// MotionProvider.jsx);
// the pull works for a mouse only (a tap never nudges the element), and not
// on the lite profile or under reduced motion; the mousemove listener exists
// only while the pointer is over the element (the original keeps one per
// instance for the life of the page); inline-block wrapper.
import { useEffect, useRef, useState } from 'react'
import { m, useMotionValue, useSpring } from 'motion/react'
import MotionProvider from '../../motion/MotionProvider'
import { allowsDecorativeMotion, hasFinePointer } from '../../performance/motionTier'

const SPRING_CONFIG = { stiffness: 26.7, damping: 4.1, mass: 0.2 }

/**
 * Wraps an element that leans towards the mouse as it comes near and
 * springs back when it leaves. A decorative pointer effect: a mouse on the
 * full profile with reduced motion off.
 */
export function Magnetic({ children, intensity = 0.6, range = 100, springOptions = SPRING_CONFIG, className }) {
  const [isHovered, setIsHovered] = useState(false)
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const springX = useSpring(x, springOptions)
  const springY = useSpring(y, springOptions)

  useEffect(() => {
    if (!isHovered) {
      return undefined
    }

    const pull = (event) => {
      const element = ref.current

      if (!element) {
        return
      }

      const rect = element.getBoundingClientRect()
      const distanceX = event.clientX - (rect.left + rect.width / 2)
      const distanceY = event.clientY - (rect.top + rect.height / 2)
      const distance = Math.hypot(distanceX, distanceY)

      if (distance <= range) {
        const scale = 1 - distance / range
        x.set(distanceX * intensity * scale)
        y.set(distanceY * intensity * scale)
      } else {
        x.set(0)
        y.set(0)
      }
    }

    document.addEventListener('mousemove', pull)
    return () => document.removeEventListener('mousemove', pull)
  }, [isHovered, intensity, range, x, y])

  const handleEnter = (event) => {
    if (event.pointerType === 'mouse' && hasFinePointer() && allowsDecorativeMotion()) {
      setIsHovered(true)
    }
  }

  const handleLeave = () => {
    setIsHovered(false)
    x.set(0)
    y.set(0)
  }

  return (
    <MotionProvider>
      <m.span
        ref={ref}
        className={className}
        style={{ display: 'inline-block', x: springX, y: springY }}
        onPointerEnter={handleEnter}
        onPointerLeave={handleLeave}
      >
        {children}
      </m.span>
    </MotionProvider>
  )
}
