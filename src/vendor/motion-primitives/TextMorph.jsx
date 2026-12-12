// Adapted from Motion Primitives "Text Morph"
// (https://motion-primitives.com/docs/text-morph).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; `m` elements inside their own MotionProvider (see
// MotionProvider.jsx); no cn(); the real text sits in a .visually-hidden span and the letters are
// aria-hidden, so screen readers get the words once and not letter by
// letter; the letters cannot wrap. AnimatePresence starts with
// initial={false}, so the first render (and the pre-rendered page) shows the
// text as it is, fully opaque.
import { useId, useMemo } from 'react'
import { AnimatePresence, m } from 'motion/react'
import MotionProvider from '../../motion/MotionProvider'

const DEFAULT_VARIANTS = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
}

const DEFAULT_TRANSITION = { type: 'spring', stiffness: 280, damping: 18, mass: 0.3 }

/**
 * Text whose letters move to their new places when the text changes:
 * letters the old and new text share slide across, the others fade out or
 * in. `children` must be a string.
 *
 * Use it for labels that change because the visitor did something (a tap,
 * a click, a record starting). Under reduced motion and on the lite profile
 * MotionConfig stops the sliding and only the quick fade remains.
 */
export function TextMorph({ children, as: Component = 'span', className, style, variants, transition }) {
  const uniqueId = useId()

  const characters = useMemo(() => {
    const charCounts = {}

    return children.split('').map((char) => {
      const lowerChar = char.toLowerCase()
      charCounts[lowerChar] = (charCounts[lowerChar] || 0) + 1

      return {
        id: `${uniqueId}-${lowerChar}${charCounts[lowerChar]}`,
        label: char === ' ' ? ' ' : char,
      }
    })
  }, [children, uniqueId])

  return (
    <MotionProvider>
      <Component className={className} style={style}>
        <span className="visually-hidden">{children}</span>
        <span aria-hidden="true" style={{ whiteSpace: 'nowrap' }}>
          <AnimatePresence mode="popLayout" initial={false}>
            {characters.map((character) => (
              <m.span
                key={character.id}
                layoutId={character.id}
                style={{ display: 'inline-block' }}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={variants || DEFAULT_VARIANTS}
                transition={transition || DEFAULT_TRANSITION}
              >
                {character.label}
              </m.span>
            ))}
          </AnimatePresence>
        </span>
      </Component>
    </MotionProvider>
  )
}
