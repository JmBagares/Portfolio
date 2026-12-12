// Adapted from Motion Primitives "Sliding Number"
// (https://motion-primitives.com/docs/sliding-number).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; site classes in index.css instead of Tailwind; whole
// numbers of 0 or more only; no react-use-measure, no layoutId and no motion
// elements: each wheel's spring writes its faces' offsets (a percentage of
// their own height) straight to them, so nothing is measured, no listener is
// added per face, and the current digit is in place from the first paint
// (the original hides every digit until a ResizeObserver reports); a wheel
// turns forwards when the whole reading went up and backwards when it went
// down, so 9 to 0 while counting up is one step on (the original springs to
// the digit itself and spins back through every digit in between); a wheel
// can have fewer than ten faces (the tens of seconds); the wheels are
// aria-hidden and the caller gives the readable value; the spring runs only
// for decorative motion and jumps otherwise (MotionConfig does not reach
// useSpring, and useReducedMotion() ignores MotionConfig).
import { useEffect, useLayoutEffect, useRef } from 'react'
import { useSpring } from 'motion/react'
import useDecorativeMotion from '../../hooks/useDecorativeMotion'

const SPRING = { stiffness: 280, damping: 18, mass: 0.3 }

/**
 * One digit wheel with `base` faces (0 to base - 1). `count` is the whole
 * reading the digit belongs to: when it went up, the wheel turns forwards to
 * the new digit, and when it went down, backwards.
 */
export function SlidingDigit({ digit, count, base = 10 }) {
  const decorative = useDecorativeMotion()
  // The wheel's position in faces. It keeps counting past the last face, so a
  // turn from the last face onto the first is one step.
  const turns = useSpring(digit, SPRING)
  const columnRef = useRef(null)
  const lastRef = useRef({ digit, count, turns: digit })

  useLayoutEffect(() => {
    const faces = columnRef.current.querySelectorAll('.sliding-number__face')
    const place = (latest) => {
      const shown = latest % base
      faces.forEach((face, number) => {
        const offset = (base + number - shown) % base
        face.style.transform = `translateY(${(offset > base / 2 ? offset - base : offset) * 100}%)`
      })
    }

    place(turns.get())
    return turns.on('change', place)
  }, [turns, base])

  useEffect(() => {
    const last = lastRef.current

    if (digit === last.digit) {
      lastRef.current = { ...last, count }
      return
    }

    const steps = count >= last.count
      ? (digit - last.digit + base) % base
      : (digit - last.digit - base) % base
    const next = last.turns + steps
    lastRef.current = { digit, count, turns: next }

    if (decorative) {
      turns.set(next)
    } else {
      turns.jump(next)
    }
  }, [turns, digit, count, base, decorative])

  return (
    <span ref={columnRef} className="sliding-number__column">
      <span className="sliding-number__sizer">0</span>
      {Array.from({ length: base }, (_, number) => (
        <span key={number} className="sliding-number__face">{number}</span>
      ))}
    </span>
  )
}

/**
 * A whole number whose digit wheels roll to each new value, like a tape
 * counter. It is aria-hidden: give the readable value next to it. Use it only
 * for decorative motion; on the lite profile and under reduced motion show
 * plain text.
 */
export function SlidingNumber({ value }) {
  const digits = String(value).split('')

  return (
    <span className="sliding-number" aria-hidden="true">
      {digits.map((digit, index) => (
        <SlidingDigit key={`pos-${digits.length - index}`} digit={Number(digit)} count={value} />
      ))}
    </span>
  )
}
