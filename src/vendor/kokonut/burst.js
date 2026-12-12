// Adapted from Kokonut UI "Particle Button"
// (https://kokonutui.com, https://github.com/kokonut-labs/kokonutui): its Burst only.
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: a plain function with no dependencies instead of a React
// component: it puts its own canvas into the element it is given and removes
// it when the burst is over; the chips take the canvas's CSS colour (the
// caller's class sets it), not the button's fill; the button, its labels,
// spinner, icons and shake are not used. Decorative: call it only when
// allowsDecorativeMotion() is true.

const PARTICLE_COUNT = 18
const GRAVITY = 0.0016 // px per ms²
const DRAG = 0.0022 // fraction of velocity lost per ms
const LIFETIME = 650
const BLEED = 64 // room around the element the canvas can draw into

function createParticles(originX, width) {
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    // Spread across the top edge, biased toward the press point.
    const spread = (Math.random() - 0.5) * Math.min(width, 120)
    const x = Math.min(Math.max(originX + spread, 4), width - 4)
    const side = x < width / 2 ? -1 : 1
    const speed = 0.18 + Math.random() * 0.22
    const angle = -Math.PI / 2 + side * Math.random() * 0.9
    const isChip = i % 3 === 0

    return {
      x,
      y: 0,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      angle: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.02,
      w: isChip ? 5 : 3,
      h: isChip ? 2 : 3,
    }
  })
}

/**
 * Small chips fly off the top edge of `host` from `originX` (px from its
 * left edge; its centre when null), with gravity, drag and spin, and fade
 * out over 650ms. `host` must be a positioned element; the canvas gets
 * `className`, aria-hidden and the size of the host plus a margin.
 */
export function burst(host, { originX = null, className } = {}) {
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return
  }

  const dpr = window.devicePixelRatio || 1
  const width = host.offsetWidth
  const cssW = width + BLEED * 2
  const cssH = host.offsetHeight + BLEED * 2

  canvas.className = className
  canvas.setAttribute('aria-hidden', 'true')
  Object.assign(canvas.style, { left: `${-BLEED}px`, top: `${-BLEED}px`, width: `${cssW}px`, height: `${cssH}px` })
  canvas.width = Math.round(cssW * dpr)
  canvas.height = Math.round(cssH * dpr)
  host.append(canvas)
  ctx.scale(dpr, dpr)
  ctx.fillStyle = getComputedStyle(canvas).color

  const particles = createParticles(originX ?? width / 2, width)
  const start = performance.now()
  let last = start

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

    for (const p of particles) {
      p.vx *= 1 - DRAG * dt
      p.vy = p.vy * (1 - DRAG * dt) + GRAVITY * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.angle += p.spin * dt
      ctx.save()
      ctx.translate(p.x + BLEED, p.y + BLEED)
      ctx.rotate(p.angle)
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h)
      ctx.restore()
    }

    requestAnimationFrame(tick)
  }

  requestAnimationFrame(tick)
}
