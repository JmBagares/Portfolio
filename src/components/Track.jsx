import { keepInPlace } from '../navigation/goTo'
import { trackEvent } from '../utils/analytics'

/**
 * One track of a tracklist that plays open: a row that unfolds its panel.
 *
 * It is a native <details>, so it opens before the script has loaded, the
 * folded text stays in the page for search and find-in-page, and tracks that
 * share a `group` close each other through the `name` attribute. The section
 * keeps the open track's id in state (`isOpen`, `onOpenChange`), which also
 * gives browsers without `name` support one open track at a time.
 *
 * `aside` is what the row shows beside the title, for example a thumbnail.
 */
export default function Track({
  group,
  id,
  index,
  isOpen,
  onOpenChange,
  number,
  kind,
  title,
  titleClassName = '',
  aside,
  children,
}) {
  // data-toggled marks a track the visitor has opened or closed by hand. The
  // opening animation in index.css waits for it, so the track that is open
  // when the page arrives never animates.
  const handleSummaryClick = (event) => {
    const details = event.currentTarget.parentElement
    const isOpening = !details.open

    details.dataset.toggled = ''
    keepInPlace(event)

    if (isOpening) {
      // Browsers that know <details name> fold the open neighbour themselves.
      // Older ones leave it to the section's state, which acts too late for
      // keepInPlace: the row would jump. Folding it here covers both.
      for (const other of document.querySelectorAll(`details[name="${group}"][open]`)) {
        other.open = false
      }

      // A panel that was open before still holds its finished animation,
      // because browsers do not restyle a folded panel. Taking the mark away
      // for one style pass, in the frame the panel first shows, plays the
      // animation from the start every time.
      requestAnimationFrame(() => {
        delete details.dataset.toggled
        void details.offsetWidth
        details.dataset.toggled = ''
      })
    }
  }

  const handleToggle = (event) => {
    const details = event.currentTarget

    onOpenChange(id, details.open)

    if (details.open && 'toggled' in details.dataset) {
      trackEvent('track_open', { group, track: id })
    }
  }

  return (
    <details
      className="track-fold"
      id={`track-${id}`}
      name={group}
      open={isOpen}
      onToggle={handleToggle}
      data-cue="rise"
      style={{ '--i': index }}
    >
      <summary className="track-fold__summary" onClick={handleSummaryClick}>
        <span className="eyebrow mono track-fold__kind">{`${number} / ${kind}`}</span>
        <h3 className={`feature__title display ${titleClassName}`.trim()}>{title}</h3>
        {aside}
        <span className="track-fold__mark" aria-hidden="true" />
      </summary>
      <div className="track-fold__panel feature">{children}</div>
    </details>
  )
}
