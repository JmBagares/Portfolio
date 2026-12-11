import { useState } from 'react'
import { FEATURED_OPERATIONS, MORE_OPERATIONS } from '../data/operations'
import { trackNumber } from '../data/trackNumber'
import useMediaQuery from '../hooks/useMediaQuery'
import useReveal from '../hooks/useReveal'
import { keepInPlace } from '../navigation/goTo'
import { trackEvent } from '../utils/analytics'
import Pipeline from './Pipeline'
import Track from './Track'

// From this width "Also in the session" is a table with every row open.
// index.css switches its layout at the same width.
const WIDE_SCREEN = '(min-width: 760px)'

const MORE_GROUP = 'session-more'

// Opening one track or row closes its neighbour, and the browser reports the
// two changes in either order. Written this way the result is the same.
const afterToggle = (id, open) => (current) => (open ? id : current === id ? null : current)

function FeaturedOperation({ project, index, isOpen, onOpenChange }) {
  return (
    <Track
      group="session"
      id={project.id}
      index={index}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      number={project.number}
      kind={project.kind}
      title={project.title}
      titleClassName="feature__title--long"
      aside={<span className="stack mono track-fold__aside">{project.flow.caption}</span>}
    >
      <Pipeline flow={project.flow} />
      <div className="feature__body">
        <p className="feature__summary">{project.summary}</p>
        <ul className="bullets">
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="stack mono">{project.stack}</p>
        {project.caseStudy ? (
          <div className="feature__links">
            <a
              href={project.caseStudy.href}
              className="btn btn--primary"
              onClick={() => trackEvent('project_link_click', { project: project.id, link: project.caseStudy.label })}
            >
              {project.caseStudy.label}
            </a>
          </div>
        ) : null}
      </div>
    </Track>
  )
}

/**
 * One row of "Also in the session". Under 760px it is a row that opens its
 * sentence and tags, one row at a time. From 760px every row is open and
 * cannot be folded: the CSS shows the folded text from the first paint, and
 * `isWide` then sets `open` for browsers the CSS does not reach.
 */
function SessionRow({ track, number, index, isWide, isOpen, onOpenChange }) {
  const handleClick = (event) => {
    if (isWide) {
      event.preventDefault()
      return
    }

    const details = event.currentTarget.parentElement

    keepInPlace(event)

    if (!details.open) {
      // As in Track.jsx: fold the open neighbour now, for browsers that do
      // not know <details name>, or the row would jump.
      for (const other of document.querySelectorAll(`details[name="${MORE_GROUP}"][open]`)) {
        other.open = false
      }

      trackEvent('track_open', { group: MORE_GROUP, track: track.id })
    }
  }

  // Wide screens open every row at once, which is not the visitor's choice.
  const handleToggle = (event) => {
    if (!isWide) {
      onOpenChange(track.id, event.currentTarget.open)
    }
  }

  return (
    <li className="track-row" data-cue="rise" style={{ '--i': index }}>
      <details
        className="track-fold track-fold--row"
        name={isWide ? undefined : MORE_GROUP}
        open={isWide || isOpen}
        onToggle={handleToggle}
      >
        <summary className="track-row__summary" onClick={handleClick} tabIndex={isWide ? -1 : undefined}>
          <span className="track__number mono">{number}</span>
          <span className="track__title display">{track.title}</span>
          <span className="track-fold__mark" aria-hidden="true" />
        </summary>
        <div className="track-fold__body">
          <span className="track__summary">{track.summary}</span>
          <span className="track__meta mono">{track.meta}</span>
        </div>
      </details>
    </li>
  )
}

export default function Operations() {
  const headerRef = useReveal()
  const listRef = useReveal()
  const tracklistRef = useReveal()
  const isWide = useMediaQuery(WIDE_SCREEN)
  const [openId, setOpenId] = useState(FEATURED_OPERATIONS[0].id)
  const [moreOpenId, setMoreOpenId] = useState(MORE_OPERATIONS[0].id)

  const handleOpenChange = (id, open) => setOpenId(afterToggle(id, open))
  const handleMoreOpenChange = (id, open) => setMoreOpenId(afterToggle(id, open))

  return (
    <section id="operations" data-spy="operations" className="section shell" aria-labelledby="operations-title">
      <div ref={headerRef} className="work__header">
        <div className="section-title" data-cue="rise">
          <p className="eyebrow mono">Session work</p>
          <h2 id="operations-title" className="display h2 h2--large">Operations and automation</h2>
        </div>
        <p className="work__intro" data-cue="rise">
          What I set up and run for a US website-rental company. The employer and its clients
          stay anonymous.
        </p>
      </div>

      <div ref={listRef} className="track-list track-list--session">
        {FEATURED_OPERATIONS.map((project, index) => (
          <FeaturedOperation
            key={project.id}
            project={project}
            index={index}
            isOpen={openId === project.id}
            onOpenChange={handleOpenChange}
          />
        ))}
      </div>

      <div ref={tracklistRef} id="operations-more" className="tracklist">
        <div className="tracklist__header">
          <h3 className="display tracklist__title">Also in the session</h3>
          <p className="stack mono">
            {`Tracks ${trackNumber(FEATURED_OPERATIONS.length + 1)} to ${trackNumber(FEATURED_OPERATIONS.length + MORE_OPERATIONS.length)}`}
          </p>
        </div>
        <ol className="tracklist__rows">
          {MORE_OPERATIONS.map((track, index) => (
            <SessionRow
              key={track.id}
              track={track}
              number={trackNumber(FEATURED_OPERATIONS.length + index + 1)}
              index={index}
              isWide={isWide}
              isOpen={moreOpenId === track.id}
              onOpenChange={handleMoreOpenChange}
            />
          ))}
        </ol>
      </div>
    </section>
  )
}
