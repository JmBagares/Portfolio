// The theme's drawings as SVG pieces, shared by the page background and the Side B band. Decorative only: the hosts
// hide them from assistive technology and the pointer.
import { BEE, BEE_FLIGHTS, CLOUDS, INK, SUNFLOWER, round } from './art'

/** One sunflower head, 100 units across, centred on (0, 0); place copies with <Head>. */
export function SunflowerSymbol({ id }) {
  return (
    <symbol id={id} viewBox="-50 -50 100 100" overflow="visible">
      <path d={SUNFLOWER.back} fill={INK.petalDeep} />
      <path d={SUNFLOWER.front} fill={INK.petal} />
      <circle r="17.5" fill={INK.seedLit} />
      <circle r="13" fill={INK.seed} />
      <path d={SUNFLOWER.seeds} fill={INK.petalShade} opacity="0.55" />
    </symbol>
  )
}

/** A head centred on (x, y), `size` units across. */
export function Head({ symbol, x, y, size }) {
  return <use href={`#${symbol}`} x={round(x - size / 2)} y={round(y - size / 2)} width={size} height={size} />
}

/**
 * A bee seen from above, facing +x, as a small layer of its own: an svg `width` percent as wide as its drawing,
 * inside a box with that drawing's proportions (.happiness-air), placed by a transform in percents of its own box.
 * It rests at the start of its round (art.js, BEE_FLIGHTS); motion.js flies it round on the compositor, so a frame
 * never lays out or redraws anything.
 */
export function Bee({ flight, width }) {
  return (
    <svg
      className="happiness-bee"
      data-flight={flight}
      viewBox="-13 -11 26 22"
      style={{ width: `${round(width)}%`, transform: BEE_FLIGHTS[flight][0].transform }}
    >
      <ellipse rx={BEE.rx} ry={BEE.ry} fill={INK.beeGold} />
      <path d={BEE.dark} fill={INK.beeDark} />
      <path d={BEE.wings} fill={INK.wing} opacity="0.82" />
    </svg>
  )
}

/**
 * The lit-cloud gradient, top to bottom of a cloud's 200 x 110 box. In user space, so one definition serves every
 * cloud.
 */
export function CloudLight({ id }) {
  return (
    <linearGradient id={id} x1="0" y1="6" x2="0" y2="104" gradientUnits="userSpaceOnUse">
      <stop offset="0" stopColor={INK.cloudLight} />
      <stop offset="0.55" stopColor={INK.cloud} />
      <stop offset="1" stopColor={INK.cloudShade} />
    </linearGradient>
  )
}

/**
 * A cumulus cloud in a 200 x 110 box: lit cream on top, the cover's warm shade underneath, and that shade printed
 * again a few units off, like a second ink plate.
 */
export function Cloud({ shape, light, flip = false }) {
  return (
    <g transform={flip ? 'matrix(-1 0 0 1 200 0)' : undefined}>
      <path d={CLOUDS[shape]} transform="translate(7 6)" fill={INK.cloudShade} opacity="0.7" />
      <path d={CLOUDS[shape]} fill={`url(#${light})`} />
    </g>
  )
}
