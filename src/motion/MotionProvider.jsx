import { LazyMotion, MotionConfig } from 'motion/react'
import { usePerformanceMode } from '../performance/PerformanceContext'

const loadFeatures = () => import('./features.js').then((module) => module.default)

/**
 * Settings for a Motion component. Each component that renders `m`
 * elements (TextMorph, Magnetic, CopyConfirmLabel) wraps itself in one,
 * instead of one provider around the whole app: those components load
 * lazily, so with no Motion import left in the main bundle none of Motion's
 * code is in the page's first download.
 *
 * LazyMotion keeps Motion's features out of that chunk too: components
 * use the small `m` elements (import { m } from 'motion/react', never
 * `motion`), and the features arrive in their own chunk once the page runs.
 * Until then an `m` element renders and holds its current values, so
 * nothing is hidden or moved before the features load.
 *
 * MotionConfig switches transform and layout animation off on the lite
 * profile and under reduced motion. It does not reach values driven by
 * useSpring, and useReducedMotion() ignores it: components check
 * useReducedMotionConfig() or useDecorativeMotion() for those.
 */
export default function MotionProvider({ children }) {
  const { isConstrained } = usePerformanceMode()

  return (
    <LazyMotion features={loadFeatures}>
      <MotionConfig reducedMotion={isConstrained ? 'always' : 'user'}>
        {children}
      </MotionConfig>
    </LazyMotion>
  )
}
