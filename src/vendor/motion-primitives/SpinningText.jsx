// Adapted from Motion Primitives "Spinning Text"
// (https://motion-primitives.com/docs/spinning-text).
// MIT License, Copyright (c) 2024 ibelick; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS and no Motion: the ring has no animation of its own and
// turns with whatever it is set on; each letter carries its place as CSS
// custom properties (--i of --letters) and the stylesheet turns it there, so
// the radius and size follow the element it sits in and the pre-rendered
// HTML stays small; the whole ring is aria-hidden, for a parent that already
// has these words as its name (the original added a visually hidden copy);
// no cn().

/**
 * Letters set round a circle, evenly spaced: best with a monospaced font.
 * `children` must be a string; repeat it to fill the circle.
 */
export function SpinningText({ children, className }) {
  const letters = [...children]

  return (
    <span className={className} aria-hidden="true" style={{ '--letters': letters.length }}>
      {letters.map((letter, index) => (
        <span key={`${index}-${letter}`} style={{ '--i': index }}>
          {letter}
        </span>
      ))}
    </span>
  )
}
