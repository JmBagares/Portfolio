import { useEffect, useRef } from 'react'
import { useThemeState } from '../../ThemeContext'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { BEE_SCALE, INK, flowerRow, leafPath, ridge, round } from './art'
import { Bee, Head, SunflowerSymbol } from './drawings.jsx'
import Meadow from './Meadow.jsx'
import { flyBees, lean, useMusicLevel, useOnScreen, useWide } from './motion.js'

// Side B as the field under the sky. Three ridges of hills stand in the clear strip above the heading (brick far
// off, olive nearer, the field's own olive last); they are drawn in the wave. Once it is over, sunflowers rise along
// the bottom edge, a dim row behind a bright one, with two bees working them, and where the page is wide enough
// taller sunflowers stand in the side margins, one bee to each hill. (Side B keeps fewer bees and back-row heads
// than the sky's margins: it is where the record plays, so its running cost is kept low.)
const FAR = ridge(11, 2400, 30, 26, 100, 190)
const MID = ridge(23, 2400, 50, 22, 100, 150)
const NEAR = ridge(37, 2400, 70, 14, 100, 120)
const BACK = flowerRow(41, 16, 2400, 52, 34, 10)
const FRONT = flowerRow(5, 20, 2400, 66, 56, 12)
const STEMS = FRONT.map(([x, y, , dir]) => `M${x} ${y}C${round(x + dir * 5)} ${round(y + 14)} ${round(x - dir * 7)} ${round(y + 26)} ${round(x - dir * 3)} 106`).join('')
const LEAVES = FRONT.map(([x, y, size, dir]) => leafPath(x - dir * 2, y + size * 0.32, size * 0.42, dir > 0 ? -24 : 204)).join('')
const BEE_WIDTH = (26 * BEE_SCALE.field * 100) / 2400
// Each bee's period round its flight: the margins' two (when they show), then the field's two.
const PERIODS = [10400, 9700, 7400, 9100]

/** The music on Side B: each row and each margin's flowers lean with the sway, the back row a beat behind. */
function swayField(root, music) {
  root.querySelectorAll('.happiness-lean').forEach((meadow, i) => {
    meadow.style.transform = lean(music && (i ? music.late : music.sway) * -3)
  })

  for (const [selector, part] of [['.happiness-field--back', 'late'], ['.happiness-field--front', 'sway']]) {
    const row = root.querySelector(selector)
    if (row) {
      row.style.transform = lean(music && music[part] * -9)
    }
  }
}

export default function BandLayer() {
  const ref = useRef(null)
  const { phase } = useThemeState()
  const { ambient } = useThemeMotion()
  const { isPlaying, recordId, readTime, readDuration } = useThemePlayback()
  const wide = useWide()
  const live = useOnScreen(ref) && ambient
  const grown = phase === 'settled'

  useMusicLevel(ref, live && grown && recordId === 'happiness', isPlaying, readTime, readDuration, swayField)

  // The bees fly while the band is on screen.
  useEffect(() => {
    if (!live || !grown) {
      return undefined
    }

    const bees = flyBees(ref.current, wide ? PERIODS : PERIODS.slice(2))
    return () => bees.forEach((animation) => animation.cancel())
  }, [live, grown, wide])

  return (
    <div ref={ref} className="happiness-band">
      <div className="happiness-cover" />
      <svg className="happiness-hills" viewBox="0 0 2400 100" preserveAspectRatio="xMidYMax slice">
        <path d={FAR} fill={INK.farHill} />
        <path d={MID} fill={INK.hill} />
        <path className="happiness-hills__near" d={NEAR} />
      </svg>
      {grown && (
        <>
          <svg className="happiness-defs" width="0" height="0">
            <defs>
              <SunflowerSymbol id="happiness-flower-field" />
            </defs>
          </svg>
          {wide && (
            <>
              <Meadow
                className="happiness-band-gutter happiness-band-gutter--left happiness-lean"
                hiveClassName="happiness-band-gutter happiness-band-gutter--left happiness-hive"
                symbol="happiness-flower-field"
                stem={INK.hillLit}
                bees={1}
              />
              <Meadow
                className="happiness-band-gutter happiness-band-gutter--right happiness-lean"
                hiveClassName="happiness-band-gutter happiness-band-gutter--right happiness-hive"
                symbol="happiness-flower-field"
                stem={INK.hillLit}
                bees={1}
                flip
              />
            </>
          )}
          <svg className="happiness-field happiness-field--back" viewBox="0 0 2400 100" preserveAspectRatio="xMidYMax slice">
            {BACK.map(([x, y, size]) => (
              <Head key={x} symbol="happiness-flower-field" x={x} y={y} size={size} />
            ))}
          </svg>
          <svg className="happiness-field happiness-field--front" viewBox="0 0 2400 100" preserveAspectRatio="xMidYMax slice">
            <path className="happiness-stem" d={STEMS} stroke={INK.leafLit} strokeWidth="4" />
            <path d={LEAVES} fill={INK.hillLit} />
            {FRONT.map(([x, y, size]) => (
              <Head key={x} symbol="happiness-flower-field" x={x} y={y} size={size} />
            ))}
          </svg>
          <div className="happiness-field happiness-field--air happiness-hive">
            <div className="happiness-air happiness-air--field">
              <Bee flight="field-0" width={BEE_WIDTH} />
              <Bee flight="field-1" width={BEE_WIDTH} />
            </div>
          </div>
        </>
      )}
    </div>
  )
}
