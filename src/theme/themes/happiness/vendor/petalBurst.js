// Adapted from Kokonut UI "Particle Button" (https://kokonutui.com/docs/buttons/particle-button).
// Source: https://github.com/kokonut-labs/kokonutui; its Burst only, as in the site's src/vendor/kokonut/burst.js.
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: a plain function, as in burst.js: it puts its own canvas into the element it is given and removes it
// when the burst is over. The chips are sunflower petals in the cover's four golds, thrown outward from the rim
// of the platter instead of off a button's top edge, turning as they fall; anime.js createSeededRandom replaces
// Math.random, so every burst is the same; the canvas is at most 2x its CSS size (1.5x on the lite profile).
import { createSeededRandom } from 'animejs'

const COUNT = 36
const GRAVITY = 0.0007 // px per ms²
const DRAG = 0.0016 // fraction of velocity lost per ms
const LIFETIME = 900
const BLEED = 110 // room round the deck the petals can fly into
const COLOURS = ['#F2BC35', '#E69F22', '#D38417', '#FDB52C']

/**
 * Petals fly off the rim of the record on the deck (`host` is the deck's size and positioned) and fade out over
 * 900 ms. Returns a function that stops the burst early and removes its canvas.
 */
export function petalBurst(host, { lite = false } = {}) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return () => {}
  }

  const dpr = Math.min(window.devicePixelRatio || 1, lite ? 1.5 : 2)
  const width = host.offsetWidth
  const height = host.offsetHeight
  const cssW = width + BLEED * 2
  const cssH = height + BLEED * 2

  canvas.className = 'happiness-burst'
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { left: `${-BLEED}px`, top: `${-BLEED}px`, width: `${cssW}px`, height: `${cssH}px` })
  canvas.width = Math.round(cssW * dpr)
  canvas.height = Math.round(cssH * dpr)
  host.append(canvas)
  ctx.scale(dpr, dpr)

  // The record's centre and rim on the deck (index.css: .deck__record is 70.52% wide at 9.74%, 17.74%).
  const random = createSeededRandom(17)
  const cx = width * 0.45 + BLEED
  const cy = height * 0.53 + BLEED
  const rim = width * 0.37
  const petals = Array.from({ length: COUNT }, (_, i) => {
    const angle = (i / COUNT) * Math.PI * 2 + random() * 0.25
    const speed = 0.12 + random() * 0.16
    return {
      x: cx + Math.cos(angle) * rim,
      y: cy + Math.sin(angle) * rim,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.06,
      turn: angle,
      spin: (random() - 0.5) * 0.01,
      length: 10 + random() * 7,
      width: 3.4 + random() * 2,
      colour: COLOURS[i % COLOURS.length],
    }
  })

  const start = performance.now()
  let last = start
  let frame = 0

  const stop = () => {
    cancelAnimationFrame(frame)
    canvas.remove()
  }

  const tick = (now) => {
    const dt = Math.min(now - last, 32)
    last = now
    const t = (now - start) / LIFETIME
    ctx.clearRect(0, 0, cssW, cssH)

    if (t >= 1) {
      stop()
      return
    }

    ctx.globalAlpha = 1 - t * t

    for (const p of petals) {
      p.vx *= 1 - DRAG * dt
      p.vy = p.vy * (1 - DRAG * dt) + GRAVITY * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.turn += p.spin * dt
      ctx.fillStyle = p.colour
      ctx.beginPath()
      ctx.ellipse(p.x, p.y, p.length, p.width, p.turn, 0, Math.PI * 2)
      ctx.fill()
    }

    frame = requestAnimationFrame(tick)
  }

  frame = requestAnimationFrame(tick)
  return stop
}
