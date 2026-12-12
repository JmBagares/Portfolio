// Adapted from Watermelon UI "Copy Confirm"
// (https://ui.watermelon.sh, https://github.com/WatermelonCorp/watermelon-platform).
// MIT License, Copyright (c) 2026 Watermelon Platform Contributors; see THIRD_PARTY_NOTICES.md.
//
// Changes: only the letter swap of the label is kept (no card, settings
// button, icons, colours or full-screen wrapper), so the button keeps the
// site's own .btn styles and wording; plain JS; `m` elements inside their own
// MotionProvider (see MotionProvider.jsx); the leaving letters drop away and tip over
// instead of floating up; the caller passes the timing (the site's motion
// tokens, see readLetterTiming in copyConfirm.js) and without it the words
// swap at once; the word sits in a .visually-hidden span and the letters are
// aria-hidden, so screen readers read it once. AnimatePresence starts with
// initial={false}, so the first render (and the pre-rendered page) shows the
// letters at rest, fully opaque.
import { AnimatePresence, m } from 'motion/react'
import MotionProvider from '../../motion/MotionProvider'

const INSTANT = { duration: 0 }
// A falling letter speeds up as it goes.
const DROP_EASE = [0.55, 0, 1, 0.45]
const STAGGER = 0.03

/**
 * The label of a copy button. When `copied` turns on, the letters the two
 * words share stay where they are (sliding if the word's width changes),
 * the others drop away and the new ones rise in one after another.
 *
 * `timing` is { duration (seconds), ease }. Without it the words swap at
 * once: pass null on the lite profile and under reduced motion.
 */
export function CopyConfirmLabel({ copied, copyText = 'Copy', copiedText = 'Copied', timing = null }) {
  const text = copied ? copiedText : copyText

  return (
    <MotionProvider>
      <span className="copy-confirm">
        <span className="visually-hidden">{text}</span>
        <span className="copy-confirm__letters" aria-hidden="true">
          <AnimatePresence mode="popLayout" initial={false}>
            {text.split('').map((char, index) => (
              <m.span
                key={char + index}
                className="copy-confirm__letter"
                layout={timing ? 'position' : false}
                initial={{ opacity: 0, y: 8, rotate: 0, scale: 0.7 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  rotate: 0,
                  scale: 1,
                  transition: timing ? { ...timing, delay: STAGGER * index } : INSTANT,
                }}
                exit={{
                  opacity: 0,
                  y: 9,
                  rotate: 16,
                  scale: 0.7,
                  transition: timing ? { duration: timing.duration * 0.6, ease: DROP_EASE } : INSTANT,
                }}
                transition={timing ? { layout: timing } : INSTANT}
              >
                {char === ' ' ? ' ' : char}
              </m.span>
            ))}
          </AnimatePresence>
        </span>
      </span>
    </MotionProvider>
  )
}
