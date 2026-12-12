// Adapted from Kokonut UI "Throw Deck" (https://kokonutui.com/docs/card/card-stack).
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS with no dependencies (no Motion, lucide icons, cn or
// Tailwind; the .throw-deck rules in index.css style it with the site's tokens);
// the demo cards and the details view are gone: a tap, a click or Enter on the
// top card calls onOpen instead; the flight is paced by --t-open, so it is
// quicker on the lite profile, and under reduced motion the order simply
// changes with no arc; only the left and right arrow keys cycle, from anywhere
// in the deck; a picture cannot be dragged out of a card; refs are written in
// handlers and effects only, and the frame loop lives outside the component.
import { useEffect, useRef, useState } from 'react'
import { prefersReducedMotion, readTime } from '../../performance/motionTier'

// ---------------------------------------------------------------------------
// Physics
// ---------------------------------------------------------------------------

// Resting pose of each slot. The top card sits straight; the ones beneath
// keep a fixed tilt, like a pile squared up by hand.
const TILTS = [0, -2, 1.5, -1]
const SLOT_Y = 9
const SLOT_SCALE = 0.035
const MAX_SLOT = TILTS.length - 1

// Dragging rotates the card up to this many degrees across its own width.
const MAX_DRAG_ROTATION = 18
// A release throws the card when it is this fast (px/ms) or this far (share
// of the card's width). Anything less springs home.
const THROW_VELOCITY = 0.5
const THROW_DISTANCE = 0.35
// Taps that move less than this open the card instead of dragging it.
const TAP_SLOP = 5
// Release velocity is measured over the last stretch of the gesture only.
const VELOCITY_WINDOW = 90

// Springs as stiffness / damping (per second). Home is slightly underdamped
// so a hard release visibly carries through; the flight is looser so a faster
// flick travels further before it turns around.
const HOME = { k: 420, c: 30 }
const FLIGHT = { k: 150, c: 15 }
const RETURN = { k: 240, c: 26 }

// The springs were tuned for an --t-open of 0.6s, the default record's.
const TUNED_OPEN = 600

const TOP_Z = 1000

function slotPose(depth) {
  const d = Math.min(depth, MAX_SLOT)
  return { x: 0, y: d * SLOT_Y, r: TILTS[d] ?? 0, s: 1 - d * SLOT_SCALE }
}

function lerpPose(a, b, t) {
  return {
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    r: a.r + (b.r - a.r) * t,
    s: a.s + (b.s - a.s) * t,
  }
}

function poseTransform({ x, y, r, s }) {
  return `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`
}

function makeBody(depth) {
  const pose = slotPose(depth)
  return { ...pose, vx: 0, vy: 0, vr: 0, vs: 0, phase: 'rest', out: pose, dx: 1, dy: 0, z: null, apexZ: null }
}

function makeDeck(count) {
  return {
    bodies: Array.from({ length: count }, (_, i) => makeBody(i)),
    nodes: [],
    order: Array.from({ length: count }, (_, i) => i),
    drag: null,
    // 0 to 1: how close the current drag is to a throw. The card beneath
    // rises to meet it.
    progress: 0,
    // Simulated seconds per real second divided into the springs: 1 for the
    // default record, less on the lite profile, 0 under reduced motion.
    pace: 1,
    frame: 0,
    last: 0,
    suppressClick: false,
    focusTop: false,
  }
}

function motionPace() {
  if (prefersReducedMotion()) {
    return 0
  }

  return readTime('--t-open', TUNED_OPEN) / TUNED_OPEN
}

function springAxis(value, velocity, target, spring, dt) {
  const accel = -spring.k * (value - target) - spring.c * velocity
  const v = velocity + accel * dt
  return [value + v * dt, v]
}

function stepBody(body, target, dt) {
  let spring = HOME

  if (body.phase === 'out') {
    spring = FLIGHT
  } else if (body.phase === 'return') {
    spring = RETURN
  }

  // Sub-step so a stiff spring stays stable on a slow frame.
  const steps = Math.max(1, Math.ceil(dt * 240))
  const h = dt / steps

  for (let i = 0; i < steps; i++) {
    ;[body.x, body.vx] = springAxis(body.x, body.vx, target.x, spring, h)
    ;[body.y, body.vy] = springAxis(body.y, body.vy, target.y, spring, h)
    ;[body.r, body.vr] = springAxis(body.r, body.vr, target.r, spring, h)
    ;[body.s, body.vs] = springAxis(body.s, body.vs, target.s, spring, h)
  }
}

function isSettled(body, target) {
  return (
    Math.abs(body.x - target.x) < 0.1 &&
    Math.abs(body.y - target.y) < 0.1 &&
    Math.abs(body.r - target.r) < 0.02 &&
    Math.abs(body.s - target.s) < 0.0005 &&
    Math.abs(body.vx) + Math.abs(body.vy) < 2 &&
    Math.abs(body.vr) < 1 &&
    Math.abs(body.vs) < 0.01
  )
}

/** Distance along (ux, uy) at which a w×h card no longer covers the deck. */
function clearance(w, h, ux, uy) {
  const along = Math.min(
    ux === 0 ? Number.POSITIVE_INFINITY : w / Math.abs(ux),
    uy === 0 ? Number.POSITIVE_INFINITY : h / Math.abs(uy),
  )
  return along + 24
}

function releaseVelocity(samples) {
  const last = samples.at(-1)
  const first = samples.find((sample) => last && last.t - sample.t <= VELOCITY_WINDOW)

  if (!(first && last) || last.t - first.t < 8) {
    return { vx: 0, vy: 0 }
  }

  const dt = last.t - first.t
  return { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt }
}

function cardState(phase) {
  if (phase === 'drag') {
    return 'drag'
  }

  return phase === 'rest' ? 'rest' : 'fly'
}

function write(deck, index, depth) {
  const node = deck.nodes[index]
  const body = deck.bodies[index]

  if (!node || !body) {
    return
  }

  node.style.transform = poseTransform(body)
  node.style.zIndex = String(body.z ?? deck.order.length - depth)
  const state = cardState(body.phase)

  if (node.dataset.state !== state) {
    node.dataset.state = state
  }
}

function targetFor(deck, body, depth) {
  if (body.phase === 'out') {
    return body.out
  }

  const pose = slotPose(depth)

  if (depth > 0 && deck.progress > 0) {
    return lerpPose(pose, slotPose(depth - 1), deck.progress * 0.6)
  }

  return pose
}

// Moves one card a frame on. Returns whether it is still moving.
function advance(deck, index, depth, dt) {
  const body = deck.bodies[index]

  if (body.phase === 'drag') {
    write(deck, index, depth)
    return true
  }

  // Reduced motion: no flight, the card is simply in its new place.
  if (deck.pace === 0 && body.phase !== 'rest') {
    body.phase = 'rest'
    body.z = null
  }

  const target = targetFor(deck, body, depth)

  if (deck.pace === 0) {
    Object.assign(body, target, { vx: 0, vy: 0, vr: 0, vs: 0 })
  } else {
    stepBody(body, target, dt / deck.pace)
  }

  // Top of the arc: the card stops travelling outward, swaps to its new layer
  // while it is clear of the deck, and heads home.
  if (body.phase === 'out' && body.vx * body.dx + body.vy * body.dy <= 0) {
    body.phase = 'return'
    body.z = body.apexZ
  }

  const settled = isSettled(body, target)

  // Settled cards land exactly on their pose, not a fraction of a pixel off.
  if (settled && body.phase !== 'out') {
    Object.assign(body, target, { vx: 0, vy: 0, vr: 0, vs: 0 })
    body.phase = 'rest'
    body.z = null
  }

  write(deck, index, depth)
  return !settled
}

function frame(deck, dt) {
  let active = false

  deck.order.forEach((index, depth) => {
    if (advance(deck, index, depth, dt)) {
      active = true
    }
  })

  return active
}

// The loop sleeps whenever every card has settled; anything that moves a card
// wakes it. Under reduced motion there is nothing to animate, so the cards
// are put in place at once.
function run(deck) {
  if (deck.pace === 0) {
    cancelAnimationFrame(deck.frame)
    deck.frame = 0
    frame(deck, 0)
    return
  }

  if (deck.frame) {
    return
  }

  const tick = (now) => {
    const dt = Math.min((now - deck.last) / 1000, 1 / 30)
    deck.last = now
    deck.frame = frame(deck, dt) ? requestAnimationFrame(tick) : 0
  }

  deck.last = performance.now()
  deck.frame = requestAnimationFrame(tick)
}

// Sends the top card flying along (vx, vy) px/ms; it comes back under the
// pile. (fx, fy) is the direction to use when there is no real velocity.
// Returns the new order, or null when there is nothing to throw.
function throwTop(deck, vx, vy, fx, fy) {
  const current = deck.order
  const index = current[0]

  if (index === undefined || current.length < 2) {
    return null
  }

  const body = deck.bodies[index]
  const node = deck.nodes[index]
  const speed = Math.hypot(vx, vy)
  const rawX = speed > 0.05 ? vx : fx
  const rawY = speed > 0.05 ? vy : fy
  const norm = Math.hypot(rawX, rawY) || 1
  const ux = rawX / norm
  const uy = rawY / norm
  const w = node?.offsetWidth ?? 256
  const h = node?.offsetHeight ?? 320
  const distance = clearance(w, h, ux, uy) + Math.min(speed * 50, 90)
  // Keep some speed so a slow but far drag still leaves with intent.
  const launch = Math.max(speed, 0.9) * 1000

  body.phase = 'out'
  body.dx = ux
  body.dy = uy
  body.out = { x: ux * distance, y: uy * distance, r: Math.max(-40, Math.min(40, body.r + ux * 26)), s: 1 }
  body.vx = ux * launch
  body.vy = uy * launch
  body.vr += ux * launch * 0.05
  body.z = TOP_Z
  body.apexZ = null

  return [...current.slice(1), index]
}

// The bottom card slips out to the left, swaps on top at its apex and lands
// as the new top card.
function bringBack(deck) {
  const current = deck.order
  const index = current.at(-1)

  if (index === undefined || current.length < 2) {
    return null
  }

  const body = deck.bodies[index]
  const node = deck.nodes[index]
  const ux = -0.97
  const uy = -0.24
  const w = node?.offsetWidth ?? 256
  const h = node?.offsetHeight ?? 320
  const distance = clearance(w, h, ux, uy) + 20

  body.phase = 'out'
  body.dx = ux
  body.dy = uy
  body.out = { x: ux * distance, y: uy * distance, r: -16, s: 1 }
  body.vx = ux * 1100
  body.vy = uy * 1100
  body.z = 0
  body.apexZ = TOP_Z - 1

  return [index, ...current.slice(0, -1)]
}

function pad(number) {
  return String(number).padStart(2, '0')
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

/**
 * A pile of cards. Drag or flick the top card away and it arcs out and slides
 * back in under the pile, while the next one rises; Previous and Next (and
 * the left and right arrow keys) do the same. A tap, a click or Enter on the
 * top card calls onOpen(index, event).
 *
 * cards  [{ key, label, content }]: label names the card's button
 *
 * The pre-rendered pile has the first card on top. Only the top card takes
 * focus and pointer input; the ones beneath are inert. A vertical swipe over
 * the pile scrolls the page (touch-action: pan-y pinch-zoom in index.css, and
 * the axis lock below); a horizontal drag throws.
 */
export default function ThrowDeck({ cards, onOpen, cardClassName = '', cardProps, previousLabel, nextLabel }) {
  const count = cards.length
  const [order, setOrder] = useState(() => cards.map((_, i) => i))
  const deckRef = useRef(makeDeck(count))

  useEffect(() => {
    const deck = deckRef.current
    return () => cancelAnimationFrame(deck.frame)
  }, [])

  // Keep keyboard focus on whichever card is now on top.
  useEffect(() => {
    const deck = deckRef.current

    if (!deck.focusTop) {
      return
    }

    deck.focusTop = false
    deck.nodes[order[0]]?.focus({ preventScroll: true })
  }, [order])

  const commit = (next) => {
    const deck = deckRef.current

    if (!next) {
      return
    }

    deck.order = next
    setOrder(next)
    run(deck)
  }

  const cycle = (direction) => {
    const deck = deckRef.current
    deck.pace = motionPace()
    commit(direction === 1 ? throwTop(deck, 1.3, -0.35, 1, 0) : bringBack(deck))
  }

  const handlePointerDown = (event, index) => {
    const deck = deckRef.current
    deck.suppressClick = false

    if (deck.drag || deck.order[0] !== index) {
      return
    }

    if (event.pointerType === 'mouse' && event.button !== 0) {
      return
    }

    const body = deck.bodies[index]
    const node = event.currentTarget
    const rect = node.getBoundingClientRect()

    deck.pace = motionPace()
    node.setPointerCapture(event.pointerId)
    deck.drag = {
      pointerId: event.pointerId,
      index,
      startX: event.clientX,
      startY: event.clientY,
      baseX: body.x,
      baseY: body.y,
      width: node.offsetWidth,
      lever: event.clientY - rect.top < rect.height / 2 ? 1 : -1,
      moved: false,
      samples: [{ t: event.timeStamp, x: event.clientX, y: event.clientY }],
    }
  }

  const handlePointerMove = (event) => {
    const deck = deckRef.current
    const current = deck.drag

    if (!current || current.pointerId !== event.pointerId) {
      return
    }

    const dx = event.clientX - current.startX
    const dy = event.clientY - current.startY

    if (!current.moved) {
      if (Math.hypot(dx, dy) < TAP_SLOP) {
        return
      }

      // Axis lock for touch and pen: a mostly vertical swipe is a page
      // scroll, so let go of the card and leave it to the browser.
      if (event.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) {
        deck.drag = null

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId)
        }

        return
      }
    }

    const body = deck.bodies[current.index]
    current.moved = true
    current.samples.push({ t: event.timeStamp, x: event.clientX, y: event.clientY })

    if (current.samples.length > 24) {
      current.samples.shift()
    }

    body.phase = 'drag'
    body.x = current.baseX + dx
    body.y = current.baseY + dy
    body.s = 1
    // Pivot at the bottom edge: grabbing the top half swings the top out,
    // grabbing the bottom half swings it the other way.
    body.r = Math.max(-1, Math.min(1, body.x / current.width)) * MAX_DRAG_ROTATION * current.lever
    body.vx = 0
    body.vy = 0
    body.vr = 0
    body.vs = 0
    deck.progress = Math.min(Math.hypot(body.x, body.y) / (current.width * THROW_DISTANCE), 1)
    run(deck)
  }

  const handlePointerUp = (event, cancelled = false) => {
    const deck = deckRef.current
    const current = deck.drag

    if (!current || current.pointerId !== event.pointerId) {
      return
    }

    deck.drag = null
    deck.progress = 0
    const body = deck.bodies[current.index]

    if (!current.moved) {
      run(deck)
      return
    }

    if (cancelled) {
      // The browser took the gesture (or capture was lost): no throw, no
      // click, just spring home.
      body.phase = 'rest'
      run(deck)
      return
    }

    deck.suppressClick = true
    const { vx, vy } = releaseVelocity(current.samples)
    const speed = Math.hypot(vx, vy)
    const distance = Math.hypot(body.x, body.y)
    // A flick back toward the deck is a change of mind, not a throw.
    const heading = distance > 0 ? (vx * body.x + vy * body.y) / distance : 0
    const fast = speed > THROW_VELOCITY && heading > -0.2
    const far = distance > current.width * THROW_DISTANCE && heading > -0.3

    if (fast || far) {
      // The thrown card turns inert: focus follows the new top card when it
      // was on this one (a mouse press focuses the card in most browsers).
      deck.focusTop = deck.nodes.includes(document.activeElement)
      commit(throwTop(deck, vx, vy, body.x / (distance || 1), body.y / (distance || 1)))
      return
    }

    // Spring home, carrying the release velocity into the spring.
    body.phase = 'rest'
    body.vx = vx * 1000
    body.vy = vy * 1000
    body.vr = ((vx * 1000) / current.width) * MAX_DRAG_ROTATION * current.lever
    run(deck)
  }

  const handleClick = (event, index) => {
    const deck = deckRef.current

    if (deck.suppressClick) {
      deck.suppressClick = false
      return
    }

    if (deck.order[0] === index) {
      onOpen(index, event)
    }
  }

  const handleKeyDown = (event) => {
    const deck = deckRef.current
    // A drag that ended without its click must not swallow Enter or Space.
    deck.suppressClick = false

    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
      return
    }

    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault()
      // Focus follows the new top card when it was on the old one.
      deck.focusTop = deck.nodes.includes(event.target)
      cycle(event.key === 'ArrowRight' ? 1 : -1)
    }
  }

  return (
    <div className="throw-deck" onKeyDown={handleKeyDown}>
      <div className="throw-deck__pile">
        {cards.map((card, index) => {
          const isTop = order[0] === index

          return (
            <button
              key={card.key}
              ref={(node) => {
                deckRef.current.nodes[index] = node
              }}
              type="button"
              className={`${cardClassName} throw-deck__card`.trim()}
              aria-label={card.label}
              {...cardProps}
              tabIndex={isTop ? 0 : -1}
              inert={!isTop}
              data-state="rest"
              style={{ transform: poseTransform(slotPose(index)), zIndex: count - index }}
              onClick={(event) => handleClick(event, index)}
              onDragStart={(event) => event.preventDefault()}
              onPointerDown={(event) => handlePointerDown(event, index)}
              onPointerMove={handlePointerMove}
              onPointerUp={(event) => handlePointerUp(event)}
              onPointerCancel={(event) => handlePointerUp(event, true)}
              onLostPointerCapture={(event) => handlePointerUp(event, true)}
            >
              {card.content}
            </button>
          )
        })}
      </div>

      <div className="throw-deck__controls">
        <button type="button" className="icon-button" aria-label={previousLabel} onClick={() => cycle(-1)}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 3L5 8l5 5" />
          </svg>
        </button>
        <p className="throw-deck__count mono" aria-live="polite">{`${pad(order[0] + 1)} / ${pad(count)}`}</p>
        <button type="button" className="icon-button" aria-label={nextLabel} onClick={() => cycle(1)}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>
      </div>
    </div>
  )
}
