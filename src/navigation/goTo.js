import { trackEvent } from '../utils/analytics'

/**
 * In-page jumps: open what hides the target, scroll to it once, move keyboard
 * focus there and mark the landing.
 *
 * Plain functions with no React state, so a jump re-renders nothing. They
 * touch the DOM, so call them only from event handlers and effects.
 */

// The mark's animation takes 1.2s (needle-land in index.css).
const LANDING_MARK_TIME = 1400

let landed = null
let landedTimer = 0

// Drops whatever the last jump is still waiting for. A new jump calls it.
let stopWaiting = () => {}

/** Shows the landing mark on one element. Only one mark exists at a time. */
export function markLanding(element) {
  clearTimeout(landedTimer)

  if (landed) {
    landed.removeAttribute('data-landed')
  }

  if (landed === element) {
    // Reading a layout value lets the same heading play its mark again.
    void element.offsetWidth
  }

  landed = element
  element.setAttribute('data-landed', '')
  landedTimer = setTimeout(() => {
    element.removeAttribute('data-landed')
    landed = null
  }, LANDING_MARK_TIME)
}

// The mark plays when the page arrives: at once when the element is already
// on screen, otherwise when the scroll that brings it there ends. Marked any
// sooner, a long glide would use the mark up before the heading came into
// view. An element that is off screen is certain to be scrolled to, so the
// scrollend event is certain to come.
function markOnArrival(element) {
  const { top, bottom } = element.getBoundingClientRect()
  const isOnScreen = top >= 0 && bottom <= window.innerHeight

  if (isOnScreen || !('onscrollend' in window)) {
    markLanding(element)
    return
  }

  const handleScrollEnd = () => markLanding(element)

  window.addEventListener('scrollend', handleScrollEnd, { once: true })
  stopWaiting = () => window.removeEventListener('scrollend', handleScrollEnd)
}

// Opens every closed <details> from the element up to the page. Siblings that
// share a name close by themselves, and the toggle events tell React.
// data-toggled marks a panel that was opened by an action, not on first paint.
function openDetailsAround(element) {
  for (let node = element; node; node = node.parentElement) {
    if (node.tagName === 'DETAILS' && !node.open) {
      node.open = true
      node.dataset.toggled = ''
    }
  }
}

// What a jump lands on: a track's summary row or a section's own heading.
// Other targets (the page top, main, a list) have neither.
function landingElement(target) {
  if (target.tagName === 'DETAILS') {
    return target.querySelector('summary')
  }

  if (target.tagName === 'SECTION') {
    return target.querySelector('h2')
  }

  return null
}

// Moves keyboard focus to the target, so Tab carries on from there, and marks
// it when it has a heading or summary to mark.
function land(target) {
  const landing = landingElement(target)
  const focusTarget = landing ?? target

  if (!focusTarget.matches('a[href], button, input, select, textarea, summary, [tabindex]')) {
    focusTarget.setAttribute('tabindex', '-1')
  }

  focusTarget.focus({ preventScroll: true })

  if (landing) {
    markOnArrival(landing)
  }
}

// DeferredSection renders an aria-hidden stand-in until the visitor gets near
// the section, then swaps in the real one under the same id.
function isStandIn(target) {
  return target.getAttribute('aria-hidden') === 'true'
}

// The scroll to a stand-in is what makes the real section load. It takes the
// stand-in's place, so the page is already there: only focus and the mark are
// left to do, unless the visitor has moved focus elsewhere in the meantime.
function landWhenLoaded(id, standIn) {
  const focusedAtJump = document.activeElement

  const observer = new MutationObserver(() => {
    const target = document.getElementById(id)

    if (!target || isStandIn(target)) {
      return
    }

    observer.disconnect()

    if (document.activeElement === focusedAtJump || document.activeElement === document.body) {
      land(target)
    }
  })

  observer.observe(standIn.parentNode, { childList: true })
  stopWaiting = () => observer.disconnect()
}

/**
 * Jumps to the element with this id. Returns false, and does nothing, when
 * there is no such element.
 *
 * Pass the click `event` to cancel the browser's own jump. `history: 'none'`
 * leaves the address bar alone.
 */
export function goTo(id, { event, history = 'push' } = {}) {
  const target = document.getElementById(id)

  if (!target) {
    return false
  }

  event?.preventDefault()
  stopWaiting()
  stopWaiting = () => {}
  openDetailsAround(target)

  // The new history entry comes before the scroll. The entry being left keeps
  // the position it has at this moment, so Back returns to where the visitor
  // was, also when the scroll is instant.
  if (history === 'push' && window.location.hash !== `#${id}`) {
    window.history.pushState(null, '', `#${id}`)
  }

  // No behavior option: scroll-behavior on <html> decides, and it is smooth
  // unless the visitor asked for reduced motion.
  target.scrollIntoView({ block: 'start' })

  if (isStandIn(target)) {
    landWhenLoaded(id, target)
  } else {
    land(target)
  }

  trackEvent('nav_jump', { target: id })
  return true
}

/**
 * Keeps a tapped accordion row where it is on screen when a panel above it
 * folds. Call it from the row's click handler, before the panel changes.
 */
export function keepInPlace(event) {
  const row = event.currentTarget
  const top = row.getBoundingClientRect().top

  requestAnimationFrame(() => {
    const delta = row.getBoundingClientRect().top - top

    // 'instant' because <html> has scroll-behavior: smooth.
    if (Math.abs(delta) > 1) {
      window.scrollBy({ top: delta, behavior: 'instant' })
    }
  })
}

/**
 * Sends every in-page link through goTo. The links stay plain <a href="#...">
 * in the HTML and work without this. Returns a cleanup function.
 */
const TAKEOVER_EVENTS = ['wheel', 'touchstart', 'pointerdown', 'keydown']

/**
 * After a page was opened at a hash: scroll to the target once more when the
 * web fonts have loaded. Does nothing if the visitor acted first. Returns a
 * function that calls it off.
 */
function landAgainWhenFontsAreIn(id) {
  let calledOff = false

  const callOff = () => {
    calledOff = true
    TAKEOVER_EVENTS.forEach((type) => window.removeEventListener(type, callOff, true))
  }

  TAKEOVER_EVENTS.forEach((type) => window.addEventListener(type, callOff, { capture: true, passive: true }))

  document.fonts?.ready.then(() => {
    // Two frames: the first lays the page out with the new fonts.
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!calledOff) {
        document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'instant' })
      }

      callOff()
    }))
  })

  return callOff
}

export function initJumps() {
  const hashId = () => window.location.hash.slice(1)

  const handleClick = (event) => {
    const isPlainClick = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

    if (event.defaultPrevented || !isPlainClick || !(event.target instanceof Element)) {
      return
    }

    const link = event.target.closest('a[href^="#"]')

    if (link) {
      goTo(link.getAttribute('href').slice(1), { event })
    }
  }

  // Back and Forward restore the scroll position themselves. A target inside
  // a closed panel still has to be opened again.
  const handlePopState = () => {
    const target = document.getElementById(hashId())

    if (target) {
      openDetailsAround(target)
    }
  }

  document.addEventListener('click', handleClick)
  window.addEventListener('popstate', handlePopState)

  // A page opened at /#section lands the same way a click would. The web
  // fonts arrive after that and can lengthen the page above the target, so
  // the landing is put right once they are in, unless the visitor has
  // already scrolled, tapped or typed.
  let stopSettling = () => {}
  const frame = document.getElementById(hashId())
    ? requestAnimationFrame(() => {
        const id = hashId()
        goTo(id, { history: 'none' })
        stopSettling = landAgainWhenFontsAreIn(id)
      })
    : 0

  return () => {
    cancelAnimationFrame(frame)
    stopSettling()
    stopWaiting()
    document.removeEventListener('click', handleClick)
    window.removeEventListener('popstate', handlePopState)
  }
}
