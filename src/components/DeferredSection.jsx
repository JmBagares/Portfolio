import { Suspense, useEffect, useRef, useState } from 'react'
import { usePerformanceMode } from '../performance/PerformanceContext'

function SectionPlaceholder({ id, minHeight, observerRef }) {
  return (
    <section
      id={id}
      ref={observerRef}
      className="deferred-section"
      style={{ minHeight }}
      aria-hidden="true"
    >
      <div className="deferred-section__placeholder" />
    </section>
  )
}

export default function DeferredSection({
  children,
  id,
  minHeight = '60vh',
  preloadDistance = 800,
}) {
  const { isConstrained } = usePerformanceMode()
  const observerRef = useRef(null)
  const [shouldRender, setShouldRender] = useState(false)

  useEffect(() => {
    if (shouldRender) {
      return undefined
    }

    const target = observerRef.current
    if (!target || !('IntersectionObserver' in window)) {
      setShouldRender(true)
      return undefined
    }

    const distance = isConstrained ? Math.min(preloadDistance, 320) : preloadDistance
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldRender(true)
          observer.disconnect()
        }
      },
      { rootMargin: `0px 0px ${distance}px 0px` },
    )

    observer.observe(target)
    return () => observer.disconnect()
  }, [isConstrained, preloadDistance, shouldRender])

  if (!shouldRender) {
    return <SectionPlaceholder id={id} minHeight={minHeight} observerRef={observerRef} />
  }

  return (
    <Suspense fallback={<SectionPlaceholder id={id} minHeight={minHeight} />}>
      {children}
    </Suspense>
  )
}

export function IdleMount({ children, timeout = 1800 }) {
  const [isReady, setIsReady] = useState(false)

  useEffect(() => {
    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(() => setIsReady(true), { timeout })
      return () => window.cancelIdleCallback(idleId)
    }

    const timeoutId = window.setTimeout(() => setIsReady(true), Math.min(timeout, 900))
    return () => window.clearTimeout(timeoutId)
  }, [timeout])

  return isReady ? children : null
}
