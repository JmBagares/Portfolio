import { BEE_SCALE, INK, leafPath } from './art'
import { Bee, Head } from './drawings.jsx'

// Three sunflowers on a hillock, with two bees (or one: `bees`), in a 200 x 640 box standing on its bottom edge.
// Drawn for the margins beside the page's column, where nothing is written. Stems and leaves are one path each; the
// heads are copies of a sunflower symbol the parent defines. The flowers are one layer, which the parent leans whole
// while the record plays (`className`); the bees fly over them in a box of the same proportions (`hiveClassName`),
// each on a layer of its own, so the flowers never redraw.
const STEMS = 'M72 640C60 520 92 380 80 262M150 640C157 560 138 462 146 372M30 640C23 580 45 500 36 440'
const LEAVES = [[74, 480, 48, -28], [78, 404, 40, 208], [150, 520, 40, -24], [142, 470, 34, 200], [32, 560, 30, -36]]
  .map((leaf) => leafPath(...leaf))
  .join('')
const HEADS = [[80, 262, 96], [146, 372, 76], [36, 440, 60]]
const MIRROR = 'matrix(-1 0 0 1 200 0)'
const BEE_WIDTH = (26 * BEE_SCALE.meadow * 100) / 200

export default function Meadow({ className, hiveClassName, symbol, stem = INK.leaf, flip = false, bees = 2 }) {
  const side = flip ? '-flip' : ''

  return (
    <>
      <svg className={className} viewBox="0 0 200 640" preserveAspectRatio="xMidYMax meet">
        <g transform={flip ? MIRROR : undefined}>
          <path d="M-10 640L-10 562C50 522 122 532 210 576L210 640Z" fill={INK.hill} />
          <path className="happiness-stem" d={STEMS} stroke={stem} strokeWidth="5" />
          <path d={LEAVES} fill={INK.leafLit} />
          {HEADS.map(([x, y, size]) => (
            <Head key={x} symbol={symbol} x={x} y={y} size={size} />
          ))}
          <path d="M-10 640L-10 604C70 576 150 600 210 612L210 640Z" fill={INK.hillShade} />
        </g>
      </svg>
      <div className={hiveClassName}>
        <div className="happiness-air happiness-air--meadow">
          <Bee flight={`meadow-0${side}`} width={BEE_WIDTH} />
          {bees > 1 && <Bee flight={`meadow-1${side}`} width={BEE_WIDTH} />}
        </div>
      </div>
    </>
  )
}
