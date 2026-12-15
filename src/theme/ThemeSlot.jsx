import ErrorBoundary from '../components/ErrorBoundary'
import { useThemeState } from './ThemeContext'

/**
 * A named place where the applied record theme may add decoration: `deck`
 * (around the platter), `screen` (over the turntable screen) and `bandTitle`
 * (beside the Side B title). The theme exports `slots = { deck, screen,
 * bandTitle }` (any of them). Each renders in an absolutely placed overlay
 * that is hidden from assistive technology and from the pointer; nothing is
 * rendered when the theme has no component for the slot.
 */
export default function ThemeSlot({ name }) {
  const { applied } = useThemeState()
  const Slot = applied.slots?.[name]

  if (!Slot) {
    return null
  }

  return (
    <div className={`theme-slot theme-slot--${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`} aria-hidden="true">
      <ErrorBoundary key={applied.id} fallback={null}>
        <Slot />
      </ErrorBoundary>
    </div>
  )
}
