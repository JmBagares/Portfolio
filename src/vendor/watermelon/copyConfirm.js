// The Copy button's one lazy chunk (Contact.jsx imports this file only):
// Watermelon UI's label (CopyConfirmLabel.jsx), the timing it gets from the
// site's motion tokens, and Kokonut UI's burst (../kokonut/burst.js). No
// library code of its own; for the licences see those two files.
export { CopyConfirmLabel } from './CopyConfirmLabel'
export { burst } from '../kokonut/burst'

/**
 * The `timing` for the CopyConfirmLabel inside `container`: the record's
 * own --t-move and --ease as they resolve on the letters. index.css hands
 * them over as the letters' animation-duration and animation-timing-function
 * (no animation runs), because --t-move is a calc() that reads back
 * unresolved from the custom property.
 */
export function readLetterTiming(container) {
  const style = getComputedStyle(container.querySelector('.copy-confirm__letters'))
  const duration = parseFloat(style.animationDuration)
  const ease = style.animationTimingFunction.match(/-?[\d.]+/g)?.map(Number)

  return { duration: Number.isFinite(duration) ? duration : 0.42, ease: ease?.length === 4 ? ease : 'easeOut' }
}
