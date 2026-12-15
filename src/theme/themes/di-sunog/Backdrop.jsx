import { useRef } from 'react'
import { useInkReach } from './useInkLevel'
import { raggedColumn, strokePath } from './vendor/brushStroke'

// Laid out once, when the theme loads, from fixed seeds: the same strokes on every visit.
const STROKES = [
  { n: 1, side: 'left', d: strokePath({ seed: 11, dry: 0.38, taper: 0.4 }) },
  { n: 2, side: 'right', d: strokePath({ seed: 23, dry: 0.45, taper: 0.5 }) },
  { n: 3, side: 'left', d: strokePath({ seed: 37, dry: 0.5, taper: 0.55 }) },
]
const VELLUM = { clipPath: raggedColumn() }

/**
 * The page background: white paper, three black dry-brush strokes coming in from the edges of the screen, and a
 * sheet of white vellum with torn sides over the text column, so inside the column the ink reads as soft grey.
 * Mounted in the fixed .theme-backdrop host (src/theme/ThemeBackdrop.jsx) inside the theme wave; decorative.
 * While the record plays, the strokes stretch from their heads with its measured loudness (ambient only).
 */
export default function Backdrop() {
  const ref = useRef(null)

  useInkReach(ref)

  return (
    <div ref={ref} className="di-sunog-backdrop">
      {STROKES.map((stroke) => (
        <svg
          key={stroke.n}
          className={`di-sunog-stroke di-sunog-stroke--${stroke.n} di-sunog-stroke--${stroke.side}`}
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
        >
          <path d={stroke.d} transform={stroke.side === 'right' ? 'matrix(-1 0 0 1 1000 0)' : undefined} />
        </svg>
      ))}
      <div className="di-sunog-vellum" style={VELLUM} />
    </div>
  )
}
