import { useRef } from 'react'
import { useInkReach } from './useInkLevel'
import { strokePath } from './vendor/brushStroke'

const TOP = strokePath({ seed: 5, dry: 0.3, taper: 0.35 })
const BOTTOM = strokePath({ seed: 53, dry: 0.42, taper: 0.45 })

/**
 * Side B as the negative of the page: the band stays black (--band-bg) and two white dry-brush strokes lie in its
 * top and bottom padding, at opposite ends, where no text goes. They stretch with the record's loudness like the
 * page's strokes (ambient only).
 */
export default function BandLayer() {
  const ref = useRef(null)

  useInkReach(ref)

  return (
    <div ref={ref} className="di-sunog-band">
      <svg className="di-sunog-band__stroke di-sunog-band__stroke--top" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d={TOP} />
      </svg>
      <svg className="di-sunog-band__stroke di-sunog-band__stroke--bottom" viewBox="0 0 1000 100" preserveAspectRatio="none">
        <path d={BOTTOM} transform="matrix(-1 0 0 1 1000 0)" />
      </svg>
    </div>
  )
}
