// Adapted from Kokonut UI "Card Flip" (https://kokonutui.com/docs/cards/card-flip).
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// The spring and the drag of CardFlip.jsx, which loads this file after the
// page starts. Changes: plain JS outside React (the original kept them in
// hooks, wrote refs during render and had the frame loop call itself before
// it was declared); y axis only; no hover tilt; a drag first decides its
// axis, so a vertical swipe scrolls the page and never turns the card; the
// spring is timed from --t-open (so it is quicker on the lite profile), and
// under reduced motion the face swaps at once with no rotation, also after a
// drag; the shadow and the light go back to the stylesheet on a face.
import { prefersReducedMotion, readTime } from '../../performance/motionTier'

// Degrees of turn per px of drag.
const DEG_PER_PX = 0.6
// The spring that lands the card on a face, at the full profile's --t-open.
const STIFFNESS = 170
const DAMPING = 20
const BASE_OPEN = 600
// How far ahead (in seconds of release velocity) the landing face is picked.
const PROJECTION = 0.22
// A release faster than this (deg/s) always turns at least one face.
const FLICK_SPEED = 450
// Never spin more than this many half turns from one flick.
const MAX_HALF_TURNS = 6
// Movement below this (px) is a tap, not a drag.
const DRAG_SLOP = 6
// How far the card lifts toward the viewer at 90°, in px.
const LIFT = 36
const SUBSTEP = 1 / 240
// Release velocity is read from the last this-many ms of the drag.
const VELOCITY_WINDOW = 80

const INTERACTIVE = 'button, a, input, select, textarea, [data-no-flip]'

const mod2 = (n) => ((n % 2) + 2) % 2
const sideOf = (angle) => mod2(Math.round(angle / 180)) === 1
const nearestFace = (angle) => Math.round(angle / 180) * 180

function releaseVelocity(samples, now) {
  const last = samples.at(-1)

  if (!last || now - last.t > VELOCITY_WINDOW) {
    return 0
  }

  const first = samples.find((p) => last.t - p.t <= VELOCITY_WINDOW)

  if (!first || last.t <= first.t) {
    return 0
  }

  return ((last.a - first.a) / (last.t - first.t)) * 1000
}

/**
 * Writes the turn to the DOM directly. `nodes` are the elements it moves;
 * onFace(showsBack) is called when the face toward the viewer changes (at
 * 90°), onSide(isFlipped) when the side the card is heading for changes.
 */
export function createTurner(nodes, { onFace, onSide }) {
  const s = {
    angle: 0,
    velocity: 0,
    target: 0,
    raf: 0,
    last: 0,
    stiffness: STIFFNESS,
    damping: DAMPING,
    instant: false,
    showsBack: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startAngle: 0,
    dragging: false,
    samples: [],
  }

  // Read when a turn starts: the motion setting and the token can change
  // while the page is open.
  const readPace = () => {
    const open = readTime('--t-open', BASE_OPEN)
    s.instant = open <= 0 || prefersReducedMotion()

    if (!s.instant) {
      const pace = BASE_OPEN / open
      s.stiffness = STIFFNESS * pace * pace
      s.damping = DAMPING * pace
    }
  }

  const paint = () => {
    const rad = (s.angle * Math.PI) / 180
    const sin = Math.sin(rad)
    const turn = Math.abs(sin)
    const facing = Math.abs(Math.cos(rad))
    const isTurned = turn > 0.001

    nodes.card.style.transform = `translateZ(${(turn * LIFT).toFixed(2)}px) rotateY(${s.angle.toFixed(2)}deg)`
    nodes.shadow.style.transform = isTurned ? `scaleX(${(0.16 + 0.84 * facing).toFixed(3)})` : ''
    nodes.shadow.style.opacity = isTurned ? (1 - turn * 0.45).toFixed(3) : ''

    // A flat band of light sweeps across the face that shows, and the face
    // dims as it turns away from the light.
    const band = isTurned ? `translateX(${(sin * 140).toFixed(1)}%) rotate(18deg)` : ''
    for (const node of nodes.bands) {
      node.style.opacity = isTurned ? (turn * 0.12).toFixed(3) : ''
      node.style.transform = band
    }
    for (const node of nodes.shades) {
      node.style.opacity = isTurned ? (turn * 0.14).toFixed(3) : ''
    }

    const showsBack = sideOf(s.angle)

    if (showsBack !== s.showsBack) {
      s.showsBack = showsBack
      onFace(showsBack)
    }
  }

  const step = (now) => {
    const dt = Math.min(0.05, (now - s.last) / 1000)
    s.last = now
    const n = Math.max(1, Math.ceil(dt / SUBSTEP))
    const h = dt / n

    for (let i = 0; i < n; i++) {
      const force = -s.stiffness * (s.angle - s.target) - s.damping * s.velocity
      s.velocity += force * h
      s.angle += s.velocity * h
    }

    if (Math.abs(s.angle - s.target) < 0.05 && Math.abs(s.velocity) < 0.5) {
      // Settled: park on 0 or 180 so the numbers never grow, then sleep.
      s.target = sideOf(s.target) ? 180 : 0
      s.angle = s.target
      s.velocity = 0
      s.raf = 0
      paint()
      return
    }

    paint()
    s.raf = requestAnimationFrame(step)
  }

  const settle = () => {
    if (s.instant) {
      cancelAnimationFrame(s.raf)
      s.raf = 0
      s.target = sideOf(s.target) ? 180 : 0
      s.angle = s.target
      s.velocity = 0
      paint()
      return
    }

    if (!s.raf) {
      s.last = performance.now()
      s.raf = requestAnimationFrame(step)
    }
  }

  // Point the spring at a face and report a change of side.
  const aim = (target) => {
    const wasFlipped = sideOf(s.target)
    s.target = target
    const isFlipped = sideOf(target)

    if (isFlipped !== wasFlipped) {
      onSide(isFlipped)
    }

    settle()
  }

  const turnBy = (direction) => {
    readPace()
    aim(nearestFace(s.target) + 180 * direction)
  }

  const endDrag = () => {
    s.pointerId = null
    s.dragging = false
    delete nodes.root.dataset.dragging
  }

  return {
    turnBy,

    down(event) {
      // One pointer at a time, the main button only, and never from a link
      // or button on a face: those keep their own click.
      if (s.pointerId !== null || event.button !== 0 || event.target.closest(INTERACTIVE)) {
        return
      }

      readPace()
      s.pointerId = event.pointerId
      s.startX = event.clientX
      s.startY = event.clientY
      s.startAngle = s.angle
      s.dragging = false
      s.samples = [{ t: event.timeStamp, a: s.angle }]
      event.currentTarget.setPointerCapture?.(event.pointerId)
    },

    move(event) {
      if (s.pointerId !== event.pointerId) {
        return
      }

      const dx = event.clientX - s.startX
      const dy = event.clientY - s.startY

      if (!s.dragging) {
        if (Math.hypot(dx, dy) < DRAG_SLOP) {
          return
        }

        // Mostly vertical: the visitor is scrolling. Let the gesture go.
        if (Math.abs(dy) > Math.abs(dx)) {
          endDrag()
          event.currentTarget.releasePointerCapture?.(event.pointerId)
          return
        }

        s.dragging = true
        nodes.root.dataset.dragging = ''
        cancelAnimationFrame(s.raf)
        s.raf = 0
        s.velocity = 0
      }

      // One to one: the card stays under the finger. Under reduced motion
      // the angle is only counted, and the face swaps when the drag ends.
      s.angle = s.startAngle + dx * DEG_PER_PX
      s.samples.push({ t: event.timeStamp, a: s.angle })

      if (s.samples.length > 8) {
        s.samples.shift()
      }

      if (!s.instant) {
        paint()
      }
    },

    up(event, cancelled) {
      if (s.pointerId !== event.pointerId) {
        return
      }

      const wasDragging = s.dragging
      endDrag()

      if (!wasDragging) {
        if (!cancelled) {
          // A tap pushes the half you pressed away from you.
          const r = event.currentTarget.getBoundingClientRect()
          turnBy(event.clientX > r.left + r.width / 2 ? 1 : -1)
        }
        return
      }

      const velocity = cancelled ? 0 : releaseVelocity(s.samples, event.timeStamp)
      const from = nearestFace(s.startAngle)
      let target = nearestFace(s.angle + velocity * PROJECTION)

      if (Math.abs(velocity) > FLICK_SPEED && target === from) {
        target = from + 180 * Math.sign(velocity)
      }

      const limit = MAX_HALF_TURNS * 180
      s.velocity = velocity
      aim(Math.max(from - limit, Math.min(from + limit, target)))
    },

    destroy() {
      cancelAnimationFrame(s.raf)
      s.raf = 0
    },
  }
}
