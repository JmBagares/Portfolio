// Adapted from Kokonut UI "Card Flip" (https://kokonutui.com/docs/cards/card-flip).
// MIT License, Copyright (c) 2025 kokonutUI; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; the demo ticket faces, cn(), Tailwind classes and dark:
// colours are gone (index.css styles .card-flip*); y axis only; no hover
// tilt of its own (the page tilts the element around it); not a tab stop and
// no hint text of its own: a button outside the card turns it through the
// `ref` handle (turn()), and the card reports each change of side through
// onFlippedChange; the spring and the drag are in cardFlipTurner.js, loaded
// after the page starts, so the first download only carries the markup (a
// press or tap made before it arrives is kept and played then); the browser's
// own drag of a picture on a face is turned off; focus in a face that turns
// away moves to the control that turns the card.
import { useEffect, useImperativeHandle, useRef, useState } from 'react'

// Card thickness: stacked slices between the two faces.
const THICKNESS = 6
const SLICES = 7
const SLICE_DEPTHS = Array.from({ length: SLICES }, (_, i) => -THICKNESS / 2 + (THICKNESS * (i + 0.5)) / SLICES)

/**
 * A card with two faces that the visitor turns over: drag or flick it
 * sideways and it spins on a spring, with its thickness, a band of light
 * and a floor shadow; a tap turns it toward the half that was pressed. The
 * face turned away is inert. `ref` receives { turn() } for a button outside
 * the card; give that button aria-controls={id}, and it also takes the focus
 * from a face that turns away.
 */
export function CardFlip({ ref, id, front, back, onFlippedChange, className }) {
  const [backVisible, setBackVisible] = useState(false)
  const rootRef = useRef(null)
  const cardRef = useRef(null)
  const shadowRef = useRef(null)
  const frontRef = useRef(null)
  const backRef = useRef(null)
  const frontBandRef = useRef(null)
  const backBandRef = useRef(null)
  const frontShadeRef = useRef(null)
  const backShadeRef = useRef(null)
  const turner = useRef(null)
  // Turns asked for before cardFlipTurner.js has arrived.
  const waiting = useRef(0)
  const onSide = useRef(onFlippedChange)

  useEffect(() => {
    onSide.current = onFlippedChange
  }, [onFlippedChange])

  useEffect(() => {
    const nodes = {
      root: rootRef.current,
      card: cardRef.current,
      shadow: shadowRef.current,
      bands: [frontBandRef.current, backBandRef.current],
      shades: [frontShadeRef.current, backShadeRef.current],
    }
    const faces = [frontRef.current, backRef.current]
    let isCurrent = true

    // An inert face drops the focus it holds to the page, so focus in the
    // face that turns away goes to the control that turns the card first.
    const showFace = (showsBack) => {
      if (faces[showsBack ? 0 : 1].contains(document.activeElement)) {
        document.querySelector(`[aria-controls="${nodes.root.id}"]`)?.focus({ preventScroll: true })
      }

      setBackVisible(showsBack)
    }

    import('./cardFlipTurner.js').then(({ createTurner }) => {
      if (!isCurrent) {
        return
      }

      turner.current = createTurner(nodes, {
        onFace: showFace,
        onSide: (isFlipped) => onSide.current?.(isFlipped),
      })

      // Two turns would bring the card back to where it is.
      if (waiting.current % 2 === 1) {
        turner.current.turnBy(1)
      }

      waiting.current = 0
    })

    return () => {
      isCurrent = false
      turner.current?.destroy()
      turner.current = null
    }
  }, [])

  useImperativeHandle(
    ref,
    () => ({
      turn: () => {
        if (turner.current) {
          turner.current.turnBy(1)
        } else {
          waiting.current += 1
        }
      },
    }),
    [],
  )

  // Once the turner is there it handles taps itself, from the pointer events.
  const handleClick = (event) => {
    if (!turner.current && !event.target.closest('a, button')) {
      waiting.current += 1
    }
  }

  return (
    <div
      ref={rootRef}
      id={id}
      className={className ? `card-flip ${className}` : 'card-flip'}
      onClick={handleClick}
      // A press on the card would drop the focus to the page before the
      // card turns; kept, showFace can hand it to the button.
      onMouseDown={(event) => {
        if (!event.target.closest('a, button')) {
          event.preventDefault()
        }
      }}
      onPointerDown={(event) => turner.current?.down(event)}
      onPointerMove={(event) => turner.current?.move(event)}
      onPointerUp={(event) => turner.current?.up(event, false)}
      onPointerCancel={(event) => turner.current?.up(event, true)}
      onLostPointerCapture={(event) => turner.current?.up(event, true)}
      // A mouse drag on a face picture would start the browser's own drag of
      // the image, which cancels the pointer and so the turn.
      onDragStart={(event) => event.preventDefault()}
    >
      {/* Floor shadow: narrows and fades as the card turns edge-on. */}
      <div ref={shadowRef} className="card-flip__shadow" aria-hidden="true" />

      <div className="card-flip__tilt">
        <div ref={cardRef} className="card-flip__card" style={{ transform: 'translateZ(0px) rotateY(0deg)' }}>
          {/* The edge: thin slices stacked between the two faces. */}
          {SLICE_DEPTHS.map((z) => (
            <div key={z} className="card-flip__edge" aria-hidden="true" style={{ transform: `translateZ(${z.toFixed(3)}px)` }} />
          ))}

          <div
            ref={frontRef}
            className="card-flip__face"
            aria-hidden={backVisible || undefined}
            inert={backVisible}
            style={{ transform: `translateZ(${THICKNESS / 2}px)` }}
          >
            {front}
            <LightBand bandRef={frontBandRef} shadeRef={frontShadeRef} />
          </div>

          <div
            ref={backRef}
            className="card-flip__face card-flip__face--back"
            aria-hidden={!backVisible || undefined}
            inert={!backVisible}
            style={{ transform: `rotateY(180deg) translateZ(${THICKNESS / 2}px)` }}
          >
            {back}
            <LightBand bandRef={backBandRef} shadeRef={backShadeRef} />
          </div>
        </div>
      </div>
    </div>
  )
}

function LightBand({ bandRef, shadeRef }) {
  return (
    <div className="card-flip__light" aria-hidden="true">
      <div ref={shadeRef} className="card-flip__shade" />
      <div ref={bandRef} className="card-flip__band" />
    </div>
  )
}
