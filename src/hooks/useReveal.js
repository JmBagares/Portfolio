import { useEffect, useRef } from 'react'

/**
 * Fade-and-rise entrance for a block as it scrolls into view.
 *
 * The element is only hidden once this hook has confirmed it is below the
 * fold and that motion is welcome, so content never depends on the animation
 * to become readable.
 */
export default function useReveal() {
  const ref = useRef(null)

  useEffect(() => {
    const element = ref.current

    if (!element || !('IntersectionObserver' in window)) {
      return undefined
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isLite = document.documentElement.dataset.performance === 'lite'

    if (prefersReducedMotion || isLite) {
      return undefined
    }

    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) {
      return undefined
    }

    element.classList.add('reveal')

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.classList.add('is-visible')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )

    observer.observe(element)

    return () => {
      observer.disconnect()
      element.classList.remove('reveal', 'is-visible')
    }
  }, [])

  return ref
}
