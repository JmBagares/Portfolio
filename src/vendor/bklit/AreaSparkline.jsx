// Adapted from Bklit UI "Sparkline", the area variant (https://github.com/bklit/bklit-ui).
// MIT License, Copyright (c) 2026 uixmat; see THIRD_PARTY_NOTICES.md.
//
// Changes: plain JS; no motion elements and no LazyMotion of its own; no
// cn(), Tailwind classes or role=img (the caller owns the semantics: here the
// trace is the inside of a slider); the monotone curve only. The caller sizes
// the box and passes its measured width and height (useSparklineWidth). The series is drawn twice, a "rest" layer
// and a "played" layer clipped to `played` (0 to 1), so one trace can show
// how far a record has got. The crosshair is controlled by the caller in
// pixels and can sit between data points (a seek control must not snap to
// them); it follows on Bklit's spring only when the caller allows it, and
// snaps otherwise. The data-change morph reads its duration and easing from
// the caller when it starts (the site's motion tokens), and snaps under
// reduced motion. No enter animation, no series dimming or highlight band.
// Colours are CSS variables (--chart-line-primary, --chart-line-rest,
// --chart-crosshair, --chart-background) set by the site's stylesheet.
import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import { animate, useSpring } from 'motion/react'
import { prefersReducedMotion } from '../../performance/motionTier'
import {
  buildSparklineAreaPath,
  buildSparklineLinePath,
  computeSparklineDomain,
  computeSparklineLayout,
  interpolateSparklineLayout,
  resolveSparklinePadding,
  yAtX,
} from './sparklineGeometry'

const DATA_TRANSITION_EASE = [0.85, 0, 0.15, 1]
const HOVER_SPRING = { stiffness: 300, damping: 30 }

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
    const { duration, ease } = transitionRef.current()

    if (!from || sameShape(from, layout) || resized || duration <= 0 || prefersReducedMotion()) {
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

function Layer({ className, areaPath, linePath, areaRef, lineRef, gradientId, width, height, style }) {
  return (
    <svg className={`sparkline__layer ${className}`} width={width} height={height} style={style} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop className="sparkline__stop sparkline__stop--top" offset="0" />
          <stop className="sparkline__stop sparkline__stop--bottom" offset="1" />
        </linearGradient>
      </defs>
      <path ref={areaRef} className="sparkline__area" d={areaPath} fill={`url(#${gradientId})`} />
      <path ref={lineRef} className="sparkline__line" d={linePath} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * Area trace with a played part, an optional crosshair, and a morph when the
 * data changes. Draws nothing until the size is known. `getTransition`
 * returns the morph's { duration (ms), ease (cubic-bezier numbers, optional) }.
 */
export function AreaSparkline({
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
}) {
  const { top, right, bottom, left } = resolveSparklinePadding(paddingProp, 4)
  const padding = useMemo(() => ({ top, right, bottom, left }), [top, right, bottom, left])
  const yMin = yDomain?.[0]
  const yMax = yDomain?.[1]

  const layout = useMemo(
    () => computeSparklineLayout(data, {
      width,
      height,
      padding,
      domain: computeSparklineDomain(data, { yDomain: [yMin, yMax] }),
    }),
    [data, width, height, padding, yMin, yMax],
  )
  const linePath = useMemo(() => buildSparklineLinePath(layout.points), [layout])
  const areaPath = useMemo(() => buildSparklineAreaPath(layout.points, layout.baselineY), [layout])

  const restArea = useRef(null)
  const restLine = useRef(null)
  const playedArea = useRef(null)
  const playedLine = useRef(null)

  useDataTransition(layout, width, getTransition, (frame) => {
    const line = buildSparklineLinePath(frame.points)
    const area = buildSparklineAreaPath(frame.points, frame.baselineY)
    restLine.current?.setAttribute('d', line)
    playedLine.current?.setAttribute('d', line)
    restArea.current?.setAttribute('d', area)
    playedArea.current?.setAttribute('d', area)
  })

  const share = Math.min(Math.max(played, 0), 1)
  const crosshair = hoverX === null || width <= 0 ? null : {
    x: Math.min(Math.max(hoverX, 0), width),
    y: yAtX(layout, Math.min(Math.max(hoverX, 0), width)),
    height,
    padding,
  }

  return (
    <div className={`sparkline ${className ?? ''}`}>
      {width > 0 && height > 0 ? (
        <>
          <Layer
            className="sparkline__layer--rest"
            areaPath={areaPath}
            linePath={linePath}
            areaRef={restArea}
            lineRef={restLine}
            gradientId={`${idPrefix}-rest`}
            width={width}
            height={height}
          />
          <Layer
            className="sparkline__layer--played"
            areaPath={areaPath}
            linePath={linePath}
            areaRef={playedArea}
            lineRef={playedLine}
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
