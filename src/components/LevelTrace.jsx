import { memo, useCallback, useId, useRef, useState } from 'react'
import { Sparkline } from '../vendor/bklit/Sparkline'
import useSparklineWidth from '../vendor/bklit/useSparklineWidth'
import { SlidingDigit, SlidingNumber } from '../vendor/motion-primitives/SlidingNumber'
import { LEVELS } from '../data/levels'
import { usePlayer } from '../player/PlayerContext'
import { useThemeState } from '../theme/ThemeContext'
import useDecorativeMotion from '../hooks/useDecorativeMotion'
import { hasFinePointer, readTime } from '../performance/motionTier'

const FLAT = Array.from({ length: 160 }, () => 0)
const Y_DOMAIN = [0, 1]
const PADDING = { top: 7, right: 0, bottom: 1, left: 0 }
const KEY_STEPS = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -30, PageUp: 30 }
// A finger has to travel this far before the gesture counts as a scrub or a scroll.
const AXIS_LOCK_PX = 8

function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return '0:00'
  }

  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

const clamp01 = (value) => Math.min(Math.max(value, 0), 1)

/* The theme's --ease as cubic-bezier numbers, for the trace's morph. */
function readEase() {
  const match = getComputedStyle(document.documentElement).getPropertyValue('--ease').match(/cubic-bezier\(([^)]+)\)/)
  const numbers = match ? match[1].split(',').map(Number) : []
  return numbers.length === 4 && numbers.every(Number.isFinite) ? numbers : undefined
}

/* A record changing on the deck reshapes the trace: a response to the visitor's own pick, timed by --t-open. */
const morphTiming = () => ({ duration: readTime('--t-open', 600), ease: readEase() })

/*
 * m:ss whose digits roll like a tape counter on the full profile; the colon stays still. Plain text otherwise.
 * The seconds' wheels turn with the whole time, so 0:59 to 1:00 rolls both of them one step on.
 */
export const TapeTime = memo(function TapeTime({ seconds }) {
  const decorative = useDecorativeMotion()
  const text = formatTime(seconds)
  const whole = Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0

  if (!decorative) {
    return <span>{text}</span>
  }

  return (
    <span className="tape">
      <span className="visually-hidden">{text}</span>
      <span className="tape__digits" aria-hidden="true">
        <SlidingNumber value={Math.floor(whole / 60)} />
        <span>:</span>
        <SlidingDigit digit={Math.floor((whole % 60) / 10)} count={whole} base={6} />
        <SlidingDigit digit={whole % 10} count={whole} />
      </span>
    </span>
  )
})

/* The volume as a percentage, rolling on the full profile. */
export function TapePercent({ value, className }) {
  const decorative = useDecorativeMotion()
  const text = `${value}%`

  if (!decorative) {
    return <span className={className}>{text}</span>
  }

  return (
    <span className={`${className} tape`}>
      <span className="visually-hidden">{text}</span>
      <span className="tape__digits" aria-hidden="true">
        <SlidingNumber value={value} />
        <span>%</span>
      </span>
    </span>
  )
}

/**
 * The loaded record's measured loudness as a trace, and the control that
 * seeks in it: press to drop the needle there, drag to scrub, or use the
 * arrow, Page and Home/End keys. The times under it are part of it, so they
 * can follow a scrub before the record is moved. The applied theme picks how
 * the trace is drawn (its manifest's levels.variant); a new style replaces
 * the old one under it while the old one fades out, timed by --t-open.
 */
export default function LevelTrace() {
  const { loadedRecord, progress, currentTime, duration, seek } = usePlayer()
  const { applied } = useThemeState()
  const plotRef = useRef(null)
  const gestureRef = useRef(null)
  const { width, height } = useSparklineWidth(plotRef)
  const decorative = useDecorativeMotion()
  const idPrefix = useId()
  const [scrub, setScrub] = useState(null)
  const [hover, setHover] = useState(null)
  const variant = applied.manifest.levels?.variant ?? 'area'
  const [styles, setStyles] = useState({ variant, leaving: null, changes: 0 })

  if (styles.variant !== variant) {
    setStyles({ variant, leaving: styles.variant, changes: styles.changes + 1 })
  }

  const hasDuration = Number.isFinite(duration) && duration > 0
  const enabled = Boolean(loadedRecord) && hasDuration
  const points = (loadedRecord && LEVELS[loadedRecord.id]?.points) || FLAT
  const shownShare = scrub ?? clamp01(progress)
  const shownTime = scrub !== null ? scrub * duration : currentTime
  const playX = shownShare * width
  const hoverX = enabled && hover !== null && scrub === null ? hover * width : null
  // The time tag sits on the side of the crosshair away from the playhead, and flips inwards at the ends.
  const tagOnLeft = hoverX !== null && (hoverX < playX ? hoverX > 48 : hoverX > width - 48)

  const shareAt = useCallback((clientX) => {
    const box = plotRef.current?.getBoundingClientRect()
    return box && box.width > 0 ? clamp01((clientX - box.left) / box.width) : 0
  }, [])

  const handlePointerDown = (event) => {
    if (!enabled || (event.pointerType === 'mouse' && event.button !== 0)) {
      return
    }

    const share = shareAt(event.clientX)

    if (event.pointerType === 'mouse') {
      // A mouse press drops the needle at once; dragging then scrubs. The press itself focuses the slider, as
      // mouse focus, so no keyboard focus ring appears.
      event.currentTarget.setPointerCapture(event.pointerId)
      gestureRef.current = { id: event.pointerId, mode: 'scrub', moved: false }
      setHover(null)
      setScrub(share)
      seek(share * duration)
      return
    }

    // A finger waits to see which way it goes: sideways scrubs, up or down scrolls the page.
    gestureRef.current = { id: event.pointerId, mode: 'pending', x: event.clientX, y: event.clientY, moved: false }
  }

  const handlePointerMove = (event) => {
    const gesture = gestureRef.current

    if (gesture && gesture.id === event.pointerId) {
      if (gesture.mode === 'pending') {
        const dx = Math.abs(event.clientX - gesture.x)
        const dy = Math.abs(event.clientY - gesture.y)

        if (dx < AXIS_LOCK_PX && dy < AXIS_LOCK_PX) {
          return
        }

        if (dy >= dx) {
          gestureRef.current = null
          return
        }

        gesture.mode = 'scrub'
        event.currentTarget.setPointerCapture(event.pointerId)
      }

      gesture.moved = true
      setScrub(shareAt(event.clientX))
      return
    }

    if (enabled && event.pointerType === 'mouse' && hasFinePointer()) {
      setHover(shareAt(event.clientX))
    }
  }

  const handlePointerUp = (event) => {
    const gesture = gestureRef.current

    if (!gesture || gesture.id !== event.pointerId) {
      return
    }

    gestureRef.current = null
    setScrub(null)

    // A tap, or the end of a drag: the needle drops where the pointer is. A mouse press already dropped it.
    if (gesture.mode === 'pending' || gesture.moved) {
      seek(shareAt(event.clientX) * duration)
    }
  }

  const handlePointerCancel = (event) => {
    if (gestureRef.current?.id === event.pointerId) {
      gestureRef.current = null
      setScrub(null)
    }
  }

  const handleKeyDown = (event) => {
    if (!enabled) {
      return
    }

    let target = null

    if (event.key in KEY_STEPS) {
      target = currentTime + KEY_STEPS[event.key]
    } else if (event.key === 'Home') {
      target = 0
    } else if (event.key === 'End') {
      target = duration
    }

    if (target === null) {
      return
    }

    event.preventDefault()
    seek(target)
  }

  const valueNow = enabled ? Math.floor(shownTime) : 0

  return (
    <>
      <div
        ref={plotRef}
        className={`screen__progress levels ${scrub !== null ? 'is-scrubbing' : ''}`}
        role="slider"
        tabIndex={0}
        aria-label="Playback position"
        aria-valuemin={0}
        aria-valuemax={enabled ? Math.floor(duration) : 0}
        aria-valuenow={valueNow}
        aria-valuetext={`${formatTime(enabled ? shownTime : 0)} of ${formatTime(enabled ? duration : 0)}`}
        aria-disabled={enabled ? undefined : 'true'}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') {
            setHover(null)
          }
        }}
        onKeyDown={handleKeyDown}
      >
        <Sparkline
          key={styles.variant}
          variant={styles.variant}
          className="levels__trace"
          data={points}
          width={width}
          height={height}
          yDomain={Y_DOMAIN}
          padding={PADDING}
          played={enabled ? shownShare : 0}
          hoverX={hoverX}
          springHover={decorative}
          getTransition={morphTiming}
          idPrefix={`${idPrefix}-${styles.variant}`}
        />
        {styles.leaving ? (
          <Sparkline
            key={`leaving-${styles.changes}`}
            variant={styles.leaving}
            className="levels__trace levels__trace--leaving"
            data={points}
            width={width}
            height={height}
            yDomain={Y_DOMAIN}
            padding={PADDING}
            played={enabled ? shownShare : 0}
            getTransition={morphTiming}
            idPrefix={`${idPrefix}-leaving-${styles.changes}`}
            onAnimationEnd={(event) => {
              if (event.target === event.currentTarget) {
                setStyles((current) => ({ ...current, leaving: null }))
              }
            }}
          />
        ) : null}
        {enabled ? (
          <span className="levels__head" style={{ transform: `translateX(${playX.toFixed(2)}px)` }} aria-hidden="true" />
        ) : null}
        {hoverX !== null ? (
          <span
            className={`levels__tag mono ${tagOnLeft ? 'levels__tag--left' : ''}`}
            style={{ transform: `translateX(${hoverX.toFixed(2)}px)` }}
            aria-hidden="true"
          >
            {formatTime(hover * duration)}
          </span>
        ) : null}
      </div>
      <div className="screen__times mono">
        <TapeTime seconds={enabled ? shownTime : currentTime} />
        <TapeTime seconds={duration} />
      </div>
    </>
  )
}
