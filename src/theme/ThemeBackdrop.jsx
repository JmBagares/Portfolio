import ErrorBoundary from '../components/ErrorBoundary'
import { useThemeState } from './ThemeContext'

/**
 * The page background of the applied record theme, behind everything (fixed,
 * z-index -1; see "Theme hosts" in index.css). It is in the pre-rendered page,
 * empty. The theme's Backdrop mounts here in the same commit that flips
 * data-theme inside the theme wave, so the wave reveals the new background
 * together with the new colours. Decorative: hidden from assistive technology
 * and from the pointer.
 */
export default function ThemeBackdrop() {
  const { applied } = useThemeState()
  const { Backdrop } = applied

  return (
    <div className="theme-backdrop" aria-hidden="true">
      {Backdrop ? (
        <ErrorBoundary key={applied.id} fallback={null}>
          <Backdrop />
        </ErrorBoundary>
      ) : null}
    </div>
  )
}
