import { useEffect, useRef } from 'react'
import { useThemeState } from '../../ThemeContext'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { Cloud, CloudLight, SunflowerSymbol } from './drawings.jsx'
import Meadow from './Meadow.jsx'
import { drift, flyBees, lean, useMusicLevel, useSkyCovered, useWide } from './motion.js'
import SunGlow from './vendor/SunGlow.jsx'

// The clouds: shape, mirrored or not, and how far and how slowly each drifts (px, ms).
const CLOUDS = [
  { shape: 0, flip: false, drift: 46, period: 61000 },
  { shape: 2, flip: true, drift: -38, period: 73000 },
  { shape: 1, flip: false, drift: -52, period: 89000 },
  { shape: 2, flip: false, drift: 34, period: 67000 },
]

/** The music in the sky: the clouds swell, the sun's glow brightens, the margins' flowers lean with the sway. */
function swaySky(root, music) {
  for (const cloud of root.querySelectorAll('.happiness-cloud')) {
    cloud.style.scale = music ? (1 + music.level * 0.06).toFixed(3) : ''
  }

  for (const glow of root.querySelectorAll('.happiness-glow')) {
    glow.style.opacity = music ? (0.55 + music.level * 0.35).toFixed(3) : ''
  }

  root.querySelectorAll('.happiness-lean').forEach((meadow, i) => {
    meadow.style.transform = lean(music && (i ? music.late : music.sway) * -3)
  })
}

/**
 * The page background: the cover's sky from marigold to tangerine, the low sun's glow and four cream clouds, drawn
 * in the wave. Once the wave is over, where the margins beside the column are wide enough, a hillock of sunflowers
 * with bees rises in each bottom corner. Ambient motion (the drift, the bees, the sway and swell with the music)
 * runs only while useThemeMotion().ambient is true, and holds still while Side B fills the window and hides the
 * sky; cancelling it puts everything back.
 */
export default function Backdrop() {
  const ref = useRef(null)
  const clouds = useRef([])
  const bees = useRef([])
  const { phase } = useThemeState()
  const { ambient } = useThemeMotion()
  const { isPlaying, recordId, readTime, readDuration } = useThemePlayback()
  const meadows = useWide() && phase === 'settled'
  const covered = useSkyCovered(ambient)

  useMusicLevel(ref, ambient && !covered && recordId === 'happiness', isPlaying, readTime, readDuration, swaySky)

  // The clouds drift.
  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    const animations = [...ref.current.querySelectorAll('.happiness-cloud')].map((cloud, i) =>
      drift(cloud, 'translateX(0px)', `translateX(${CLOUDS[i].drift}px)`, CLOUDS[i].period),
    )
    clouds.current = animations
    return () => {
      animations.forEach((animation) => animation.cancel())
      clouds.current = []
    }
  }, [ambient])

  // The bees fly, while the meadows show.
  useEffect(() => {
    if (!ambient || !meadows) {
      return undefined
    }

    const animations = flyBees(ref.current, [11000, 8600, 9800, 12400])
    bees.current = animations
    return () => {
      animations.forEach((animation) => animation.cancel())
      bees.current = []
    }
  }, [ambient, meadows])

  // Paused where they are, not cancelled, so nothing jumps at the edge of Side B's clear top strip.
  useEffect(() => {
    for (const animation of [...clouds.current, ...bees.current]) {
      if (covered) {
        animation.pause()
      } else {
        animation.play()
      }
    }
  }, [covered, ambient, meadows])

  return (
    <div ref={ref} className="happiness-backdrop">
      <svg className="happiness-defs" width="0" height="0">
        <defs>
          <CloudLight id="happiness-cloud-light" />
          <SunflowerSymbol id="happiness-flower-sky" />
        </defs>
      </svg>
      <SunGlow />
      {CLOUDS.map(({ shape, flip }, i) => (
        <svg key={i} className={`happiness-cloud happiness-cloud--${i + 1}`} viewBox="0 0 200 110">
          <Cloud shape={shape} flip={flip} light="happiness-cloud-light" />
        </svg>
      ))}
      {meadows && (
        <>
          <Meadow
            className="happiness-gutter happiness-gutter--left happiness-lean"
            hiveClassName="happiness-gutter happiness-gutter--left happiness-hive"
            symbol="happiness-flower-sky"
          />
          <Meadow
            className="happiness-gutter happiness-gutter--right happiness-lean"
            hiveClassName="happiness-gutter happiness-gutter--right happiness-hive"
            symbol="happiness-flower-sky"
            flip
          />
        </>
      )}
    </div>
  )
}
