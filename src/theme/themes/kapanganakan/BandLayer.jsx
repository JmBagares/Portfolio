import { useEffect, useRef } from 'react'
import { animate, cubicBezier } from 'animejs'
import useThemeMotion from '../../useThemeMotion'
import { PEN_EASE, inkEdge } from './vendor/markerInk'

// One pen stroke along each long edge of the band, computed once.
const EDGES = [inkEdge(21), inkEdge(34)]
const DRAW_MS = 900
// The bottom edge follows the top one when both come into view together.
const FOLLOW_MS = 120

function Ink({ edge, where }) {
  return (
    <svg className={`kapanganakan-band__ink kapanganakan-band__ink--${where}`} viewBox="0 0 1600 12" preserveAspectRatio="none">
      <path className="kapanganakan-band__halo" d={edge.shape} />
      <path className="kapanganakan-band__pen" d={edge.shape} />
    </svg>
  )
}

/**
 * Side B as the top of one long wall: oxblood stone with khaki bevels and a slate side, edged with sulphur ink. On the
 * full profile each ink edge draws itself in once, left to right, as it comes into view; elsewhere it is simply there.
 */
export default function BandLayer() {
  const ref = useRef(null)
  const { ambient } = useThemeMotion()

  useEffect(() => {
    if (!ambient) {
      return undefined
    }

    // An undrawn edge is clipped away entirely, and the browser then never reports it in view, so the khaki strip
    // beside each edge is watched instead.
    const root = ref.current
    const inkBeside = new Map()
    for (const where of ['top', 'bottom']) {
      const ink = root.querySelector(`.kapanganakan-band__ink--${where}`)
      if (!ink.hasAttribute('data-kapanganakan-drawn')) {
        inkBeside.set(root.querySelector(`.kapanganakan-band__${where}`), ink)
      }
    }
    if (!inkBeside.size) {
      return undefined
    }

    const ease = cubicBezier(...PEN_EASE)
    const draws = []
    const observer = new IntersectionObserver((entries) => {
      const seen = entries.filter((entry) => entry.isIntersecting).map((entry) => entry.target)
      seen.forEach((strip, i) => {
        observer.unobserve(strip)
        const edge = inkBeside.get(strip)
        draws.push(animate(edge, {
          clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'],
          duration: DRAW_MS,
          delay: i * FOLLOW_MS,
          ease,
          onComplete: () => {
            edge.dataset.kapanganakanDrawn = ''
          },
        }))
      })
    }, { rootMargin: '0px 0px -12% 0px' })
    inkBeside.forEach((_, strip) => observer.observe(strip))

    // A finished edge stays drawn through its attribute; one cut short wipes in again when ambient motion returns.
    return () => {
      observer.disconnect()
      for (const draw of draws) {
        draw.revert()
      }
    }
  }, [ambient])

  return (
    <div ref={ref} className="kapanganakan-band">
      <div className="kapanganakan-band__grain" />
      <div className="kapanganakan-band__top" />
      <div className="kapanganakan-band__bottom" />
      <Ink edge={EDGES[0]} where="top" />
      <Ink edge={EDGES[1]} where="bottom" />
    </div>
  )
}
