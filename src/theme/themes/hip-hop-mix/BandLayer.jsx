import { useEffect, useRef } from 'react'
import { createTimeline, cubicBezier } from 'animejs'
import { LEVELS } from '../../../data/levels'
import { useThemeState } from '../../ThemeContext'
import useThemeMotion from '../../useThemeMotion'
import useThemePlayback from '../../useThemePlayback'
import { mulberry32 } from '../../seeded'
import HatchBox from './vendor/HatchBox'
import { hash, strokesFor } from './vendor/markerStrokes'

// ── Marble: the composition book's cover, one tile of blobs repeated over the band ──────────────────────────────
const TILE_W = 520
const TILE_H = 360
const random = mulberry32(1318)
const f = (n) => Math.round(n)

function blob(cx, cy, r) {
  const count = 7 + Math.floor(random() * 4)
  const stretch = 0.45 + random() * 0.6
  const turn = random() * Math.PI
  const points = []
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2 + random() * 0.5
    const reach = r * (0.55 + random() * 0.6)
    const x = Math.cos(a) * reach
    const y = Math.sin(a) * reach * stretch
    points.push([cx + x * Math.cos(turn) - y * Math.sin(turn), cy + x * Math.sin(turn) + y * Math.cos(turn)])
  }
  return { points, reach: r * 1.2 }
}

// A closed Catmull-Rom curve through the points, moved by (dx, dy).
function closedCurve(points, dx, dy) {
  const n = points.length
  const at = (i) => points[(i + n) % n]
  let d = `M${f(at(0)[0] + dx)} ${f(at(0)[1] + dy)}`
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6 + dx)} ${f(p1[1] + (p2[1] - p0[1]) / 6 + dy)} `
      + `${f(p2[0] - (p3[0] - p1[0]) / 6 + dx)} ${f(p2[1] - (p3[1] - p1[1]) / 6 + dy)} ${f(p2[0] + dx)} ${f(p2[1] + dy)}`
  }
  return `${d}Z`
}

const BLOBS = [
  ...Array.from({ length: 14 }, () => blob(random() * TILE_W, random() * TILE_H, 18 + random() * 26)),
  ...Array.from({ length: 22 }, () => blob(random() * TILE_W, random() * TILE_H, 4 + random() * 9)),
]
// A blob that crosses the tile's edge is drawn again on the other side, so the tiles meet without a seam.
const MARBLE = BLOBS.flatMap(({ points, reach }) => {
  const [cx, cy] = points.reduce(([x, y], p) => [x + p[0] / points.length, y + p[1] / points.length], [0, 0])
  const copies = []
  for (const dx of [-TILE_W, 0, TILE_W]) {
    for (const dy of [-TILE_H, 0, TILE_H]) {
      if (cx + dx + reach > 0 && cx + dx - reach < TILE_W && cy + dy + reach > 0 && cy + dy - reach < TILE_H) {
        copies.push(closedCurve(points, dx, dy))
      }
    }
  }
  return copies
}).join('')

// ── Minute boxes: one per minute of the mix, hatched in as it plays ─────────────────────────────────────────────
const MINUTES = Math.ceil(LEVELS['hip-hop-mix'].duration / 60)
// Each box sits a little off true, as if drawn by hand.
const TILTS = Array.from({ length: MINUTES }, () => `${((random() - 0.5) * 7).toFixed(1)}deg`)

// ── Pen marks on the Side B heading ─────────────────────────────────────────────────────────────────────────────
const CIRCLED = 'record'
const UNDERLINED = 'Restyle the site.'
const UNDERLINE_SLOTS = 3
const PEN_WIDTH = 4
// Kokonut MarkerText's pen: a hand speeds into a stroke and eases out of it.
const PEN_EASE = cubicBezier(0.45, 0.05, 0.25, 1)

// The line boxes of a range, merged per line, relative to `origin`.
function lineBoxes(rects, origin) {
  const lines = []
  for (const rect of rects) {
    if (rect.width <= 1) {
      continue
    }
    const box = {
      left: rect.left - origin.left,
      top: rect.top - origin.top,
      right: rect.right - origin.left,
      bottom: rect.bottom - origin.top,
    }
    const line = lines.find((other) => Math.abs(other.top - box.top) < 4)
    if (line) {
      line.left = Math.min(line.left, box.left)
      line.right = Math.max(line.right, box.right)
      line.bottom = Math.max(line.bottom, box.bottom)
    } else {
      lines.push(box)
    }
  }
  return lines.sort((a, b) => a.top - b.top)
}

function phraseBoxes(heading, phrase, origin) {
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const at = node.data.indexOf(phrase)
    if (at >= 0) {
      const range = document.createRange()
      range.setStart(node, at)
      range.setEnd(node, at + phrase.length)
      return lineBoxes(range.getClientRects(), origin)
    }
  }
  return []
}

// Measures the heading's two phrases and writes the marks' ink into the paths. If a phrase is gone (the wording
// changed), the heading's last line is underlined instead; no words are ever added.
function placeMarks(root) {
  const band = root.closest('.band')
  const heading = band?.querySelector('[data-band-title]') ?? band?.querySelector('.section-title h2')
  const circle = root.querySelector('.hip-hop-mix-mark--circle')
  const underlines = root.querySelectorAll('.hip-hop-mix-mark--underline')
  const origin = root.getBoundingClientRect()
  let circled = []
  let underlined = []

  if (heading) {
    circled = phraseBoxes(heading, CIRCLED, origin).slice(0, 1)
    underlined = phraseBoxes(heading, UNDERLINED, origin)
    if (!circled.length && !underlined.length) {
      const range = document.createRange()
      range.selectNodeContents(heading)
      underlined = lineBoxes(range.getClientRects(), origin).slice(-1)
    }
  }

  const ring = circled.length ? strokesFor({ type: 'circle', strokeWidth: PEN_WIDTH }, circled, hash(`${CIRCLED}0`), 0) : []
  const lines = underlined.length
    ? strokesFor({ type: 'underline', strokeWidth: PEN_WIDTH }, underlined.slice(-UNDERLINE_SLOTS), hash(`${UNDERLINED}1`), 1)
    : []

  circle.setAttribute('d', ring[0]?.shape ?? '')
  underlines.forEach((path, i) => path.setAttribute('d', lines[i]?.shape ?? ''))
}

function readSeconds(value) {
  const number = parseFloat(value)
  if (!Number.isFinite(number)) {
    return 0
  }
  return value.trim().endsWith('ms') ? number / 1000 : number
}

// The pen goes round "record", then under "Restyle the site.", line by line, uncovered by a clip-path wipe. The pace
// follows the motion tokens: quicker on the lite profile, at once under reduced motion (--t-open is 0s there).
function drawMarks(root) {
  const style = getComputedStyle(root)
  const reveal = readSeconds(style.getPropertyValue('--reveal-time'))
  const pace = reveal > 0 ? readSeconds(style.getPropertyValue('--t-open')) / reveal : 0
  const circle = root.querySelector('.hip-hop-mix-mark--circle')
  const lines = [...root.querySelectorAll('.hip-hop-mix-mark--underline')].filter((path) => path.getAttribute('d'))
  const marks = [circle, ...lines]

  if (pace <= 0) {
    marks.forEach((path) => path.style.setProperty('--hip-hop-mix-wipe', '0%'))
    return { timeline: null, end: performance.now() }
  }

  marks.forEach((path) => path.style.setProperty('--hip-hop-mix-wipe', '100%'))
  const timeline = createTimeline({ defaults: { ease: PEN_EASE } })
  timeline.add(circle, { '--hip-hop-mix-wipe': ['100%', '0%'], duration: 600 * pace })
  lines.forEach((line, i) => {
    timeline.add(line, { '--hip-hop-mix-wipe': ['100%', '0%'], duration: 450 * pace }, `+=${(i === 0 ? 120 : 60) * pace}`)
  })

  return { timeline, end: performance.now() + timeline.duration }
}

/**
 * Side B as a marbled composition notebook. A red pen circles "record" and underlines "Restyle the site." in the
 * heading (Kokonut UI MarkerText strokes) when the theme settles and again whenever the record starts playing. In the
 * band's top padding, one small box per minute of the 13-minute mix is hatched in as it plays (Watermelon UI Stats-4
 * hatching), read from the deck's clock once a second.
 */
export default function BandLayer() {
  const rootRef = useRef(null)
  const drawRef = useRef(null)
  const { phase } = useThemeState()
  const { ambient } = useThemeMotion()
  const { recordId, isPlaying, readTime } = useThemePlayback()

  // The layer mounts inside the theme wave's commit, where any style or layout read would restyle the whole page
  // (document.fonts.ready does too), so all its work starts once the theme has settled.

  // Measure the heading again whenever the band changes size or a font arrives.
  useEffect(() => {
    if (phase !== 'settled') {
      return undefined
    }
    const root = rootRef.current
    const fonts = document.fonts
    const measure = () => placeMarks(root)
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    fonts?.addEventListener?.('loadingdone', measure)

    return () => {
      observer.disconnect()
      fonts?.removeEventListener?.('loadingdone', measure)
    }
  }, [phase])

  // The pen marks the heading once the theme has settled, and again each time the record starts playing (unless a
  // draw has only just ended).
  useEffect(() => {
    if (phase !== 'settled') {
      return
    }
    const last = drawRef.current
    if (last && !(isPlaying && performance.now() > last.end + 1500)) {
      return
    }
    last?.timeline?.pause()
    placeMarks(rootRef.current)
    drawRef.current = drawMarks(rootRef.current)
  }, [phase, isPlaying])

  useEffect(() => () => drawRef.current?.timeline?.revert(), [])

  // Minute boxes, once a second from the deck's clock; a seek shows at the next tick. With ambient motion off
  // (lite, reduced motion, a hidden page) only whole minutes are hatched, so the art stays still between them.
  useEffect(() => {
    if (phase !== 'settled') {
      return undefined
    }
    const boxes = rootRef.current.querySelectorAll('.hip-hop-mix-hatch')
    const update = () => {
      const time = recordId === 'hip-hop-mix' ? readTime() : 0
      boxes.forEach((box, i) => {
        const part = Math.min(1, Math.max(0, (time - i * 60) / 60))
        const shown = ambient ? part : Math.floor(part)
        box.style.setProperty('--hip-hop-mix-left', `${((1 - shown) * 100).toFixed(2)}%`)
      })
    }
    update()
    // A plain interval: an anime.js timer would keep its engine asking for every frame to run this once a second.
    const timer = setInterval(update, 1000)

    return () => clearInterval(timer)
  }, [phase, ambient, recordId, readTime])

  return (
    <div ref={rootRef} className="hip-hop-mix-band">
      <svg className="hip-hop-mix-marble" width="100%" height="100%">
        <defs>
          <pattern id="hip-hop-mix-marble-tile" width={TILE_W} height={TILE_H} patternUnits="userSpaceOnUse">
            <path className="hip-hop-mix-marble__blobs" d={MARBLE} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#hip-hop-mix-marble-tile)" />
      </svg>
      <div className="hip-hop-mix-spine" />
      <svg className="hip-hop-mix-pen" width="100%" height="100%">
        <path className="hip-hop-mix-mark hip-hop-mix-mark--circle" />
        {Array.from({ length: UNDERLINE_SLOTS }, (_, i) => (
          <path key={i} className="hip-hop-mix-mark hip-hop-mix-mark--underline" />
        ))}
      </svg>
      <div className="hip-hop-mix-minutes">
        {TILTS.map((tilt, i) => (
          <HatchBox key={i} tilt={tilt} />
        ))}
      </div>
    </div>
  )
}
