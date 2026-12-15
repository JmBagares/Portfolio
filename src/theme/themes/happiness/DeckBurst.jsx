import { useEffect, useRef } from 'react'
import useThemePlayback from '../../useThemePlayback'
import { petalBurst } from './vendor/petalBurst.js'

/**
 * The deck slot: when this record starts playing, a ring of sunflower petals is thrown off the platter's rim and
 * falls away in under a second. A direct response, so it runs on every profile, and not at all under reduced motion.
 */
export default function DeckBurst() {
  const ref = useRef(null)
  const { isPlaying, recordId } = useThemePlayback()
  const wasPlaying = useRef(isPlaying)

  useEffect(() => {
    const started = isPlaying && !wasPlaying.current
    wasPlaying.current = isPlaying

    if (!started || recordId !== 'happiness' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    return petalBurst(ref.current, { lite: document.documentElement.dataset.performance === 'lite' })
  }, [isPlaying, recordId])

  return <div ref={ref} className="happiness-deck" />
}
