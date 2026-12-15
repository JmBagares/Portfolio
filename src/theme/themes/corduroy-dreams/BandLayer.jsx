import { useEffect, useRef, useState } from 'react'
import cover from '../../../assets/BG/corduroy-dreams.webp'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { pinstripe } from './vendor/pinstripe'
import StutterStrip from './vendor/StutterStrip.jsx'

// Corduroy: Watermelon's double pinstripe turned to 90deg in the band ink (a fine wale every 6px), over dark grooves
// that give the ribs depth. Static. The lightest rib keeps the band text and the focus ring at AA.
const GROOVES = 'repeating-linear-gradient(90deg, transparent 0 2px, #0000002E 3px 4px, transparent 5px 8px, #0000002E 9px 10px, transparent 11px 12px)'
const RIBS = `${pinstripe({ angle: 90, rgb: '227, 247, 222', strong: 0.04, faint: 0.02, period: 12 })}, ${GROOVES}`

/**
 * Side B as the dark green of the shirt and the cat, in corduroy, with the cover's own stuttered strip of bedspread
 * along the bottom edge (in the band's bottom padding, where no text sits). The strip slides only while the record
 * plays, on the full profile, with reduced motion off, the wave over and the band on screen.
 */
export default function BandLayer() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  const { ambient } = useThemeMotion()
  const { isPlaying } = useThemePlayback()

  useEffect(() => {
    const watcher = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting))

    watcher.observe(ref.current)
    return () => watcher.disconnect()
  }, [])

  return (
    <div ref={ref} className="corduroy-dreams-band" style={{ backgroundImage: RIBS }}>
      <StutterStrip src={cover} live={ambient} running={ambient && isPlaying && inView} />
    </div>
  )
}
