import { useEffect, useRef } from 'react'
import { createAnimatable, createTimer } from 'animejs'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { BAND_PATHS, ROCKS } from './art'
import { flare, ID, onPulse } from './pulse'
import { swayTongues } from './sway'
import { pinstripe } from './vendor/pinstripe'

// The cover's cross-hatching: teal lines in two directions over the rubble's sage.
const HATCH = {
  backgroundImage: [140, 40]
    .map((angle) => pinstripe({ angle, rgb: '35, 75, 86', strong: 0.09, faint: 0.043, period: 8 }))
    .join(', '),
}

/**
 * Side B as the cover's jade rubble: crosshatched sage, and along the band's bottom edge (inside its padding,
 * under no text) a row of faceted rocks with flames licking up behind them. The rocks never move; the flames sway
 * while the theme is on and, while the record plays, rise and fall with it and spike on its hits.
 */
export default function BandLayer() {
  const ref = useRef(null)
  const sways = useRef([])
  const group = useRef(null)
  const onScreen = useRef(true)
  const { ambient } = useThemeMotion()
  const { recordId, isPlaying } = useThemePlayback()
  const playing = isPlaying && recordId === ID

  // Ambient: the flames sway; their animations pause while the band is off screen.
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const root = ref.current
    const list = swayTongues([...root.querySelectorAll('.mad-technology-flame')], 12)
    const animatable = createAnimatable(root.querySelector('.mad-technology-band__flames'), { scaleY: 600, ease: 'out(3)' })
    const observer = new IntersectionObserver(([entry]) => {
      onScreen.current = entry.isIntersecting
      list.forEach((sway) => (entry.isIntersecting ? sway.resume() : sway.pause()))
    })

    sways.current = list
    group.current = animatable
    observer.observe(root)

    return () => {
      observer.disconnect()
      list.forEach((sway) => sway.revert())
      animatable.revert()
      sways.current = []
      group.current = null
      onScreen.current = true
    }
  }, [ambient])

  useEffect(() => {
    sways.current.forEach((sway) => {
      sway.speed = playing ? 1 : 0.5
    })
  }, [ambient, playing])

  // Ambient, while the record plays: the flames' height follows the Backdrop's clock.
  useEffect(() => {
    const flames = group.current

    if (!ambient || !playing || !flames) {
      return undefined
    }

    let settle = null
    const off = onPulse(({ index, impact }) => {
      if (!onScreen.current) {
        return
      }

      if (impact) {
        flames.scaleY(1.2, 90)
        settle?.revert()
        settle = createTimer({ duration: 90, onComplete: () => flames.scaleY(flare(index), 500) })
      } else if (!settle || settle.completed) {
        flames.scaleY(flare(index))
      }
    })

    return () => {
      off()
      settle?.revert()
      flames.scaleY(1, 400)
    }
  }, [ambient, playing])

  return (
    <div ref={ref} className="mad-technology-band" style={HATCH}>
      <svg className="mad-technology-band__strip" viewBox="0 0 3200 90" preserveAspectRatio="xMinYMax slice">
        <g className="mad-technology-band__flames">
          {BAND_PATHS.map((d, i) => <path key={i} className="mad-technology-flame" d={d} />)}
        </g>
        {ROCKS.map((rock, i) => (
          <g key={i}>
            <path className="mad-technology-rock__mid" d={rock.mid} />
            <path className="mad-technology-rock__lit" d={rock.lit} />
            <path className="mad-technology-rock__shadow" d={rock.shadow} />
            <path className="mad-technology-rock__outline" d={rock.outline} />
            <path className="mad-technology-rock__lines" d={rock.lines} />
          </g>
        ))}
      </svg>
    </div>
  )
}
