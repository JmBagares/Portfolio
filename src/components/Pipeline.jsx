import { useEffect, useId, useRef, useState } from 'react'
import usePipelineInk from '../hooks/usePipelineInk'
import useScrollStage from '../hooks/useScrollStage'

const KEY_STEPS = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }

// The stage number in the caption. A new number rolls up into place (see
// count-roll in index.css). The number the page arrives with stands still,
// which is why this remembers whether the stage has changed yet.
function StageCount({ stage }) {
  const [shown, setShown] = useState(stage)
  const [hasChanged, setHasChanged] = useState(false)

  if (shown !== stage) {
    setShown(stage)
    setHasChanged(true)
  }

  return (
    <span className="flow__count">
      <span key={stage} data-roll={hasChanged ? '' : undefined}>{stage + 1}</span>
    </span>
  )
}

/**
 * A pipeline printed stage by stage, each stage with its note under it.
 *
 * One stage carries the marker. The marker follows the page as the visitor
 * scrolls through the list, and a tap, a click or an arrow key pins it to a
 * stage until the panel leaves the screen. Nothing runs on a timer, and every
 * note is ordinary text whichever stage is marked.
 */
export default function Pipeline({ flow }) {
  const { steps } = flow
  const panelRef = useRef(null)
  const listRef = useRef(null)
  const noteId = useId()
  const [pinned, setPinned] = useState(null)
  const scrolled = useScrollStage(listRef)
  // On the full profile the rail under the marked stage follows the scroll
  // (index.css reads it only while nothing is pinned).
  usePipelineInk(listRef)

  // Nothing is pinned or measured on the server or in the first browser
  // render, so both mark stage 1.
  const active = pinned ?? Math.max(scrolled, 0)

  // The pin lasts while the panel is on screen. Leaving the screen lets go of
  // it, also when the track around the panel folds. The first report only
  // says where the panel is, so a stage pinned while off screen stays pinned.
  useEffect(() => {
    const panel = panelRef.current

    if (!panel || !('IntersectionObserver' in window)) {
      return undefined
    }

    let wasOnScreen = false

    const observer = new IntersectionObserver((entries) => {
      const isOnScreen = entries[entries.length - 1].isIntersecting

      if (wasOnScreen && !isOnScreen) {
        setPinned(null)
      }

      wasOnScreen = isOnScreen
    })

    observer.observe(panel)

    return () => observer.disconnect()
  }, [])

  // One tab stop for the whole pipeline: the arrow keys, Home and End move
  // the marker and the focus together.
  const handleKeys = (event) => {
    const buttons = [...listRef.current.querySelectorAll('.flow__button')]
    const focused = buttons.indexOf(event.target)

    if (focused === -1 || event.altKey || event.ctrlKey || event.metaKey) {
      return
    }

    let next

    if (event.key in KEY_STEPS) {
      next = focused + KEY_STEPS[event.key]
    } else if (event.key === 'Home') {
      next = 0
    } else if (event.key === 'End') {
      next = buttons.length - 1
    } else {
      return
    }

    event.preventDefault()
    next = Math.min(Math.max(next, 0), buttons.length - 1)
    setPinned(next)
    buttons[next].focus()
  }

  return (
    <div ref={panelRef} className={`feature__media feature__media--flow feature__media--flow-${flow.tone}`}>
      <p className="flow__caption mono">
        <span>{flow.caption}</span>
        <span aria-hidden="true">
          {'Stage '}
          <StageCount stage={active} />
          {` of ${steps.length}`}
        </span>
      </p>
      <ol
        className="flow__steps"
        ref={listRef}
        onKeyDown={handleKeys}
        data-pinned={pinned === null ? undefined : ''}
      >
        {steps.map((step, index) => {
          const state = index === active ? 'is-active' : index < active ? 'is-done' : ''

          return (
            <li key={step.label} className={`flow__step ${state}`}>
              <button
                type="button"
                className="flow__button display"
                tabIndex={index === active ? 0 : -1}
                aria-current={pinned === index ? 'step' : undefined}
                aria-describedby={`${noteId}-${index}`}
                onClick={() => setPinned(index)}
              >
                {step.label}
              </button>
              <p id={`${noteId}-${index}`} className="flow__note">{step.note}</p>
              <span className="flow__ink" aria-hidden="true" />
            </li>
          )
        })}
      </ol>
    </div>
  )
}
