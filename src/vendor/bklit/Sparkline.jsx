// Adapted from Bklit UI "Sparkline", the area, line and bar variants (https://github.com/bklit/bklit-ui).
// MIT License, Copyright (c) 2026 uixmat; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; no motion elements and no LazyMotion of its own; no
// cn(), Tailwind classes or role=img (the caller owns the semantics: here the
// trace is the inside of a slider). One component draws the four styles a
// theme can pick (`variant`): "area" (monotone line over a gradient area),
// "line" and "steps" (natural and step-after lines; their area is drawn but
// hidden unless a theme shows it) and "bars" (all bars in one path, Bklit's
// bar sparkline, with the levels merged to about one bar per 4px). The caller
// sizes the box and passes its measured width and height (useSparklineWidth).
// The series is drawn twice, a "rest" layer and a "played" layer clipped to
// `played` (0 to 1), so one trace can show how far a record has got. The
// crosshair is controlled by the caller in pixels and can sit between data
// points (a seek control must not snap to them); it follows on Bklit's spring
// only when the caller allows it, and snaps otherwise. The data-change morph
// reads its duration and easing from the caller when it starts (the site's
// motion tokens), and snaps under reduced motion. No enter animation, no
// series dimming or highlight band. Colours are CSS variables
// (--chart-line-primary, --chart-line-rest, --chart-crosshair,
// --chart-background) set by the site's stylesheet.
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, useSpring } from 'motion/react'
import { prefersReducedMotion } from '../../performance/motionTier'
import {
  SPARKLINE_CURVES,
  barYAtX,
  buildSparklineAreaPath,
  buildSparklineBarsPath,
  buildSparklineLinePath,
  computeSparklineDomain,
  computeSparklineLayout,
  interpolateSparklineLayout,
  mergeLevels,
  resolveSparklinePadding,
  stepYAtX,
  yAtX,
} from './sparklineGeometry'

const DATA_TRANSITION_EASE = [0.85, 0, 0.15, 1]
const HOVER_SPRING = { stiffness: 300, damping: 30 }
// Bars: one per this many pixels, at least this many, Bklit's gap and corner,
// and a 1px stub where the record is silent (or nothing is loaded).
const BAR_PITCH = 4
const MIN_BARS = 16
const BAR_SHAPE = { gap: 1.5, radius: 1, minHeight: 1 }

/** True when two layouts draw the same shape (e.g. a re-created `data` array). */
function sameShape(a, b) {
  if (a === b) {
    return true
  }

  if (a.points.length !== b.points.length || a.baselineY !== b.baselineY) {
    return false
  }

  return a.points.every((point, i) => {
    const other = b.points[i]
    return other !== undefined && Object.is(point.y, other.y) && point.x === other.x
  })
}

/**
 * Morphs the paths when the data changes, writing `d` straight to the DOM
 * each frame so React doesn't re-render. First paint and resizes snap.
 */
function useDataTransition(layout, width, getTransition, draw) {
  const displayed = useRef(null)
  const prevWidth = useRef(width)
  const running = useRef(false)
  const drawRef = useRef(draw)
  const transitionRef = useRef(getTransition)

  useLayoutEffect(() => {
    drawRef.current = draw
    transitionRef.current = getTransition
  })

  useLayoutEffect(() => {
    const from = displayed.current
    const resized = prevWidth.current !== width
    prevWidth.current = width
    displayed.current = layout
    const snaps = !from || sameShape(from, layout) || resized
    // The timing is read from computed styles, so only when a morph may run: a trace of another style mounts
    // inside the theme wave's callback, where a read would force a style recalculation of the whole page.
    const { duration, ease } = snaps ? { duration: 0 } : transitionRef.current()

    if (snaps || duration <= 0 || prefersReducedMotion()) {
      // An interrupted tween may have left the DOM mid-frame.
      if (running.current) {
        running.current = false
        drawRef.current(layout)
      }
      return undefined
    }

    const frame = (t) => {
      displayed.current = interpolateSparklineLayout(from, layout, t)
      drawRef.current(displayed.current)
    }
    running.current = true
    frame(0)
    const control = animate(0, 1, {
      duration: duration / 1000,
      ease: [...(ease ?? DATA_TRANSITION_EASE)],
      onUpdate: frame,
      onComplete: () => {
        running.current = false
        displayed.current = layout
        drawRef.current(layout)
      },
    })

    return () => control.stop()
  }, [layout, width])
}

function CrosshairView({ x, y, height, padding, lineRef, dotRef }) {
  return (
    <>
      <line
        ref={lineRef}
        className="sparkline__crosshair"
        strokeDasharray="2 2"
        strokeWidth={1}
        x1={x}
        x2={x}
        y1={padding.top / 2}
        y2={height - padding.bottom / 2}
      />
      <circle ref={dotRef} className="sparkline__dot" cx={x} cy={y} r={3} strokeWidth={1.5} />
    </>
  )
}

/**
 * Crosshair and dot on the spring of Bklit's tooltip. Only mounted while
 * hovering. React draws them once where they start; the springs move them.
 */
function SpringCrosshair({ x, y, ...rest }) {
  const springX = useSpring(x, HOVER_SPRING)
  const springY = useSpring(y, HOVER_SPRING)
  const [start] = useState({ x, y })
  const lineRef = useRef(null)
  const dotRef = useRef(null)

  useLayoutEffect(() => {
    const draw = () => {
      lineRef.current?.setAttribute('x1', springX.get())
      lineRef.current?.setAttribute('x2', springX.get())
      dotRef.current?.setAttribute('cx', springX.get())
      dotRef.current?.setAttribute('cy', springY.get())
    }
    const stopX = springX.on('change', draw)
    const stopY = springY.on('change', draw)

    return () => {
      stopX()
      stopY()
    }
  }, [springX, springY])

  useLayoutEffect(() => {
    springX.set(x)
    springY.set(y)
  }, [springX, springY, x, y])

  return <CrosshairView x={start.x} y={start.y} lineRef={lineRef} dotRef={dotRef} {...rest} />
}

function Layer({ className, paths, areaRef, lineRef, barsRef, gradientId, width, height, style }) {
  return (
    <svg className={`sparkline__layer ${className}`} width={width} height={height} style={style} aria-hidden="true" focusable="false">
      {paths.bars !== undefined ? (
        <path ref={barsRef} className="sparkline__bars" d={paths.bars} />
      ) : (
        <>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop className="sparkline__stop sparkline__stop--top" offset="0" />
              <stop className="sparkline__stop sparkline__stop--bottom" offset="1" />
            </linearGradient>
          </defs>
          <path ref={areaRef} className="sparkline__area" d={paths.area} fill={`url(#${gradientId})`} />
          <path ref={lineRef} className="sparkline__line" d={paths.line} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  )
}

function drawPaths(layout, variant) {
  if (variant === 'bars') {
    return { bars: buildSparklineBarsPath(layout, BAR_SHAPE) }
  }

  const curve = SPARKLINE_CURVES[variant] ?? SPARKLINE_CURVES.area
  return {
    line: buildSparklineLinePath(layout.points, curve),
    area: buildSparklineAreaPath(layout.points, layout.baselineY, curve),
  }
}

function heightAt(layout, variant, x) {
  if (variant === 'bars') {
    return barYAtX(layout, x)
  }

  return variant === 'steps' ? stepYAtX(layout, x) : yAtX(layout, x)
}

/**
 * The trace with a played part, an optional crosshair, and a morph when the
 * data changes. Draws nothing until the size is known. `variant` is "area",
 * "line", "steps" or "bars" and is fixed for the life of the component: the
 * caller swaps components to change it. `getTransition` returns the morph's
 * { duration (ms), ease (cubic-bezier numbers, optional) }.
 */
export function Sparkline({
  variant = 'area',
  data,
  width,
  height,
  yDomain,
  padding: paddingProp,
  played = 0,
  hoverX = null,
  springHover = false,
  getTransition,
  idPrefix,
  className,
  onAnimationEnd,
}) {
  const { top, right, bottom, left } = resolveSparklinePadding(paddingProp, 4)
  const padding = useMemo(() => ({ top, right, bottom, left }), [top, right, bottom, left])
  const yMin = yDomain?.[0]
  const yMax = yDomain?.[1]
  const isBars = variant === 'bars'
  const barCount = Math.max(MIN_BARS, Math.floor(Math.max(0, width - left - right) / BAR_PITCH))

  const layout = useMemo(() => {
    const values = isBars ? mergeLevels(data, barCount) : data
    return computeSparklineLayout(values, {
      width,
      height,
      padding,
      domain: computeSparklineDomain(values, { yDomain: [yMin, yMax] }),
      kind: isBars ? 'band' : 'point',
    })
  }, [data, isBars, barCount, width, height, padding, yMin, yMax])
  const paths = useMemo(() => drawPaths(layout, variant), [layout, variant])

  const restArea = useRef(null)
  const restLine = useRef(null)
  const restBars = useRef(null)
  const playedArea = useRef(null)
  const playedLine = useRef(null)
  const playedBars = useRef(null)

  useDataTransition(layout, width, getTransition, (frame) => {
    const next = drawPaths(frame, variant)

    if (next.bars !== undefined) {
      restBars.current?.setAttribute('d', next.bars)
      playedBars.current?.setAttribute('d', next.bars)
      return
    }

    restLine.current?.setAttribute('d', next.line)
    playedLine.current?.setAttribute('d', next.line)
    restArea.current?.setAttribute('d', next.area)
    playedArea.current?.setAttribute('d', next.area)
  })

  const share = Math.min(Math.max(played, 0), 1)
  const crosshairX = hoverX === null || width <= 0 ? null : Math.min(Math.max(hoverX, 0), width)
  const crosshair = crosshairX === null ? null : {
    x: crosshairX,
    y: heightAt(layout, variant, crosshairX),
    height,
    padding,
  }

  return (
    <div className={`sparkline sparkline--${variant} ${className ?? ''}`} onAnimationEnd={onAnimationEnd}>
      {width > 0 && height > 0 ? (
        <>
          <Layer
            className="sparkline__layer--rest"
            paths={paths}
            areaRef={restArea}
            lineRef={restLine}
            barsRef={restBars}
            gradientId={`${idPrefix}-rest`}
            width={width}
            height={height}
          />
          <Layer
            className="sparkline__layer--played"
            paths={paths}
            areaRef={playedArea}
            lineRef={playedLine}
            barsRef={playedBars}
            gradientId={`${idPrefix}-played`}
            width={width}
            height={height}
            style={{ clipPath: `inset(0 ${((1 - share) * 100).toFixed(3)}% 0 0)` }}
          />
          {crosshair ? (
            <svg className="sparkline__layer sparkline__layer--hover" width={width} height={height} aria-hidden="true" focusable="false">
              {springHover ? <SpringCrosshair {...crosshair} /> : <CrosshairView {...crosshair} />}
            </svg>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
