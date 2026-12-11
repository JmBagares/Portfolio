import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import Sheet from '../sheets/Sheet'
import { closeSheet, getSnapshot, openSheet, subscribe } from '../sheets/sheetStore'

const isLightboxOpen = () => getSnapshot().open === 'lightbox'
const closedOnTheServer = () => false

// The store holds which screenshot is showing, so every way of stepping
// (the two buttons and the arrow keys) goes through it.
function showShot(payload, index) {
  if (index >= 0 && index < payload.shots.length) {
    openSheet('lightbox', { ...payload, index })
  }
}

// A dialog gives its first focus to the element that has the autofocus
// attribute. React does not write this attribute for an element it creates
// in the browser.
function takeFirstFocus(node) {
  node?.setAttribute('autofocus', '')
}

/* The stage and the screenshot on it. A press on the picture switches
   between the picture fitted to the window and the picture at its natural
   size, which scrolls both ways inside the stage.

   The button and the picture stay the same elements from one screenshot to
   the next, so keyboard focus on the picture survives a step. */
function Stage({ payload }) {
  const shot = payload.shots[payload.index]
  const stageRef = useRef(null)
  const imageRef = useRef(null)
  const pressRef = useRef(null)
  const [largeFiles, setLargeFiles] = useState([])
  // Every opening and every step brings a new payload. Remembering which one
  // was enlarged means the next picture, and the same picture opened again,
  // start fitted.
  const [zoomedPayload, setZoomedPayload] = useState(null)
  const zoomed = zoomedPayload === payload
  const { full } = shot

  // The page already has the small file, so that is what shows first. The
  // large one loads behind it and takes its place once it can be drawn.
  useEffect(() => {
    if (!full) {
      return undefined
    }

    let isCurrent = true
    const large = new Image()

    large.src = full
    large.decode().then(
      () => {
        if (isCurrent) {
          setLargeFiles((files) => (files.includes(full) ? files : [...files, full]))
        }
      },
      () => {},
    )

    return () => {
      isCurrent = false
    }
  }, [full])

  const handleZoom = (event) => {
    const stage = stageRef.current.getBoundingClientRect()
    const image = imageRef.current.getBoundingClientRect()
    // A press from the keyboard has no position: it counts as the middle.
    const x = event.detail ? event.clientX : stage.left + stage.width / 2
    const y = event.detail ? event.clientY : stage.top + stage.height / 2

    pressRef.current = {
      x,
      y,
      across: (x - image.left) / image.width,
      down: (y - image.top) / image.height,
    }
    setZoomedPayload(zoomed ? null : payload)
  }

  // Enlarging keeps the spot that was pressed where it was on the screen.
  useLayoutEffect(() => {
    const press = pressRef.current

    if (!zoomed || !press) {
      return
    }

    const image = imageRef.current.getBoundingClientRect()

    stageRef.current.scrollBy({
      left: image.left + press.across * image.width - press.x,
      top: image.top + press.down * image.height - press.y,
      behavior: 'instant',
    })
  }, [zoomed])

  return (
    <div ref={stageRef} className={`lightbox__stage ${zoomed ? 'is-zoomed' : ''}`.trim()}>
      {/* The label names the button, so the picture's own text is given as
          its description. */}
      <button
        type="button"
        className="lightbox__zoom"
        aria-label="Zoom"
        aria-pressed={zoomed}
        aria-describedby="lightbox-shot"
        onClick={handleZoom}
      >
        <img
          ref={imageRef}
          id="lightbox-shot"
          src={largeFiles.includes(full) ? full : shot.src}
          alt={shot.alt}
          width={shot.width}
          height={shot.height}
          decoding="async"
        />
      </button>
    </div>
  )
}

/* Mounted the first time a screenshot is enlarged. `payload` is what the
   screenshot gave to openSheet: its project, that project's screenshots and
   which of them to show. */
function LightboxBody({ payload }) {
  const isOpen = useSyncExternalStore(subscribe, isLightboxOpen, closedOnTheServer)
  const { shots, index } = payload

  // The arrow keys step from anywhere in the viewer: whichever control has
  // focus, and also when none has (Safari does not focus a clicked button).
  useEffect(() => {
    if (!isOpen) {
      return undefined
    }

    const handleKey = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
        return
      }

      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
        // Otherwise the same key would also scroll an enlarged picture.
        event.preventDefault()
        showShot(payload, payload.index + (event.key === 'ArrowLeft' ? -1 : 1))
      }
    }

    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [isOpen, payload])

  return (
    <>
      <div className="lightbox__bar">
        <button ref={takeFirstFocus} type="button" className="icon-button" aria-label="Close" onClick={() => closeSheet('lightbox')}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>

      <Stage payload={payload} />

      {/* aria-disabled, not disabled: a disabled button drops keyboard focus
          out of the viewer. showShot does nothing past either end. */}
      <div className="lightbox__bar lightbox__bar--steps">
        <button
          type="button"
          className="icon-button"
          aria-label="Previous screenshot"
          aria-disabled={index === 0}
          onClick={() => showShot(payload, index - 1)}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 3L5 8l5 5" />
          </svg>
        </button>
        <p className="lightbox__count mono" aria-live="polite">{`${index + 1} / ${shots.length}`}</p>
        <button
          type="button"
          className="icon-button"
          aria-label="Next screenshot"
          aria-disabled={index === shots.length - 1}
          onClick={() => showShot(payload, index + 1)}
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 3l5 5-5 5" />
          </svg>
        </button>
      </div>
    </>
  )
}

/**
 * The screenshot viewer: one screenshot of a project at a time, filling the
 * window on the band colour. A screenshot in "Selected work" opens it with
 * openSheet('lightbox', { project, shots, index }).
 */
export default function Lightbox() {
  return (
    <Sheet name="lightbox" className="sheet--lightbox" label="Screenshots">
      {(payload) => (payload?.shots ? <LightboxBody payload={payload} /> : null)}
    </Sheet>
  )
}
