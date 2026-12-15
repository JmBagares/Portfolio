// Five scroll walls in a 300 x 1000 box, the same on every load (plain maths, no randomness). A wall is a stem
// from an anchor (most of them beyond the outer edge) that turns into an inward curl; dir = 1 curls clockwise on
// screen. These are original shapes: the cover gives only how a wall is built and coloured, never its maze.
export const WALLS = [
  { anchor: [-30, 40], centre: [128, 168], radius: 80, turns: 1.2, dir: 1 },
  { anchor: [-30, 430], centre: [176, 372], radius: 92, turns: 1.25, dir: -1 },
  { anchor: [40, 520], centre: [150, 600], radius: 50, turns: 1.05, dir: 1 },
  { anchor: [-30, 760], centre: [96, 700], radius: 58, turns: 1.1, dir: -1 },
  { anchor: [-30, 975], centre: [170, 880], radius: 86, turns: 1.25, dir: -1 },
]

const bezier = (a, b, c, d, n) => Array.from({ length: n }, (_, i) => {
  const t = i / n
  const u = 1 - t
  return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k])
})

// A curl that starts at angle phi on a circle of the given radius and winds inward to 40% of it.
const curl = (centre, radius, turns, dir, phi) => {
  const sweep = turns * 2 * Math.PI
  const out = []
  for (let th = 0; th <= sweep + 1e-9; th += 0.1) {
    const r = radius * (1 - (0.6 * th) / sweep)
    const a = phi + dir * th
    out.push([centre[0] + r * Math.cos(a), centre[1] + r * Math.sin(a)])
  }
  return out
}

function wallPoints({ anchor, centre, radius, turns, dir }) {
  // The stem arrives heading inward (+x): at the top of a clockwise curl, at the bottom of the other.
  const phi = dir === 1 ? -Math.PI / 2 : Math.PI / 2
  const start = [centre[0], centre[1] + radius * Math.sin(phi)]
  const reach = Math.hypot(start[0] - anchor[0], start[1] - anchor[1]) * 0.45
  const stem = bezier(anchor, [anchor[0] + reach, anchor[1]], [start[0] - reach, start[1]], start, 28)
  return [...stem, ...curl(centre, radius, turns, dir, phi)]
}

const toPath = (points) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`

export const WALL_PATHS = WALLS.map((wall) => toPath(wallPoints(wall)))
