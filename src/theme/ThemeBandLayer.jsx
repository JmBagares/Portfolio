import ErrorBoundary from '../components/ErrorBoundary'
import { useThemeState } from './ThemeContext'

/**
 * Art of the applied record theme inside the Side B band, behind its content:
 * the band's first child, absolutely filling it. Decorative: hidden from
 * assistive technology and from the pointer. Empty for themes without a
 * BandLayer.
 */
export default function ThemeBandLayer() {
  const { applied } = useThemeState()
  const { BandLayer } = applied

  return (
    <div className="theme-band-layer" aria-hidden="true">
      {BandLayer ? (
        <ErrorBoundary key={applied.id} fallback={null}>
          <BandLayer />
        </ErrorBoundary>
      ) : null}
    </div>
  )
}
