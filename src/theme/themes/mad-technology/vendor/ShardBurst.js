// Adapted from Kokonut UI "Particle Button" (https://kokonutui.com/docs/buttons/particle-button).
// Kokonut UI: https://github.com/kokonut-labs/kokonutui. Its Burst only, by way of src/vendor/kokonut/burst.js.
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: 14 faceted rock shards (triangles of 4 to 9 px in the cover's three jade tones, with an ink outline)
// instead of 18 chips; launched outward from a point at a given angle (±35°) instead of up from a button's edge;
// seeded with anime.js's createSeededRandom, so a hit always throws the same shards; a lighter fall and a
// stronger drag, so they settle within the canvas's 24 px margin (never over the console's text); 800 ms instead
// of 650; returns a function that stops the burst at once. Decorative: call it only on the ambient tier.
import { createSeededRandom } from 'animejs'

const COUNT = 14
const SPREAD = (35 * Math.PI) / 180
const MIN_SPEED = 0.14 // px per ms
const MAX_SPEED = 0.26
const GRAVITY = 0.0004 // px per ms²
const DRAG = 0.005 // fraction of velocity lost per ms
const LIFETIME = 800
const BLEED = 24 // room around the host the canvas can draw into
const FILLS = ['#B5D09A', '#639477', '#234B56']
const INK = '#0E090C'

/**
 * Throws shards from (x, y), px from the top left of `host` (a positioned element), outward along `angle`
 * (radians, 0 = right, clockwise). The canvas is the host's size plus 24 px all round and removes itself after
 * 800 ms. Returns stop(), which removes it at once.
 */
export function shardBurst(host, { x, y, angle, seed = 1 }) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return () => {}
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const cssW = host.offsetWidth + BLEED * 2
  const cssH = host.offsetHeight + BLEED * 2

  canvas.className = 'mad-technology-shards'
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { left: `${-BLEED}px`, top: `${-BLEED}px`, width: `${cssW}px`, height: `${cssH}px` })
  canvas.width = Math.round(cssW * dpr)
  canvas.height = Math.round(cssH * dpr)
  host.append(canvas)
  ctx.scale(dpr, dpr)
  ctx.lineWidth = 1.25
  ctx.lineJoin = 'round'
  ctx.strokeStyle = INK

  const random = createSeededRandom(seed, 0, 1, 6)
  const shards = Array.from({ length: COUNT }, (_, i) => {
    const direction = angle + (random() - 0.5) * 2 * SPREAD
    const speed = MIN_SPEED + random() * (MAX_SPEED - MIN_SPEED)
    const size = 4 + random() * 5
    // An irregular triangle around its centre.
    const corners = [0, 1, 2].map((k) => {
      const turn = (k / 3) * Math.PI * 2 + random() * 0.9
      const reach = (size / 2) * (0.7 + random() * 0.6)
      return [Math.cos(turn) * reach, Math.sin(turn) * reach]
    })

    return {
      x: x + BLEED,
      y: y + BLEED,
      vx: Math.cos(direction) * speed,
      vy: Math.sin(direction) * speed,
      rotation: random() * Math.PI,
      spin: (random() - 0.5) * 0.03,
      corners,
      fill: FILLS[i % FILLS.length],
    }
  })

  const start = performance.now()
  let last = start
  let frame = 0

  const tick = (now) => {
    const dt = Math.min(now - last, 32)
    last = now
    const t = (now - start) / LIFETIME
    ctx.clearRect(0, 0, cssW, cssH)

    if (t >= 1) {
      canvas.remove()
      return
    }

    ctx.globalAlpha = 1 - t * t

    for (const s of shards) {
      s.vx *= 1 - DRAG * dt
      s.vy = s.vy * (1 - DRAG * dt) + GRAVITY * dt
      s.x += s.vx * dt
      s.y += s.vy * dt
      s.rotation += s.spin * dt
      ctx.save()
      ctx.translate(s.x, s.y)
      ctx.rotate(s.rotation)
      ctx.beginPath()
      ctx.moveTo(s.corners[0][0], s.corners[0][1])
      ctx.lineTo(s.corners[1][0], s.corners[1][1])
      ctx.lineTo(s.corners[2][0], s.corners[2][1])
      ctx.closePath()
      ctx.fillStyle = s.fill
      ctx.fill()
      ctx.stroke()
      ctx.restore()
    }

    frame = requestAnimationFrame(tick)
  }

  frame = requestAnimationFrame(tick)

  return function stop() {
    cancelAnimationFrame(frame)
    canvas.remove()
  }
}
