import { useEffect, useRef, useState } from 'react'
import { FEATURED_WORK, MORE_WORK } from '../data/work'
import { trackNumber } from '../data/trackNumber'
import useReveal from '../hooks/useReveal'
import { openSheet } from '../sheets/sheetStore'
import { trackEvent } from '../utils/analytics'
import ThrowDeck from '../vendor/kokonut/ThrowDeck'
import Track from './Track'

const SIGNSENSE_COVER = '/projects/signsense/cover.svg'

function externalProps(isExternal) {
  return isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}
}

function trackProjectLink(project, label) {
  trackEvent('project_link_click', { project, link: label })
}

function FeaturedMedia({ project }) {
  const { media, shots = [] } = project

  if (media === 'cover') {
    return (
      <div className="feature__media feature__media--cover">
        <img src={SIGNSENSE_COVER} alt="SignSense cover: real-time ASL recognition and air drawing" width="1200" height="800" loading="lazy" decoding="async" />
      </div>
    )
  }

  // Each screenshot opens in the viewer (Lightbox.jsx), which steps through
  // the rest of the project's screenshots from there.
  const enlarge = (event, index) => {
    // Safari does not focus a button that is clicked, and the viewer gives
    // focus back to whatever had it when it opened.
    event.currentTarget.focus({ preventScroll: true })
    // The viewer stops the page from scrolling, which takes a desktop
    // scrollbar away. The page keeps the scrollbar's width as padding (see
    // .sheet--lightbox in index.css), so nothing moves sideways.
    const root = document.documentElement
    root.style.setProperty('--page-scrollbar', `${Math.max(0, window.innerWidth - root.clientWidth)}px`)
    trackEvent('shot_enlarge', { project: project.id })
    openSheet('lightbox', { project: project.id, shots, index })
  }

  // Phone screenshots lie in a pile of prints to flick through, the first
  // one on top; the top print opens in the viewer.
  if (media === 'phones') {
    return (
      <div className="feature__media feature__media--phones">
        <ThrowDeck
          cards={shots.map((shot) => ({
            key: shot.src,
            label: `Enlarge: ${shot.alt}`,
            content: <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" />,
          }))}
          cardClassName="shot"
          cardProps={{ 'aria-haspopup': 'dialog' }}
          previousLabel="Previous screenshot"
          nextLabel="Next screenshot"
          onOpen={(index, event) => enlarge(event, index)}
        />
      </div>
    )
  }

  // Browser screenshots overlap.
  return (
    <div className="feature__media feature__media--browsers">
      {shots.map((shot, index) => (
        <button
          key={shot.src}
          type="button"
          className="shot"
          aria-label={`Enlarge: ${shot.alt}`}
          aria-haspopup="dialog"
          onClick={(event) => enlarge(event, index)}
        >
          <img src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" />
        </button>
      ))}
    </div>
  )
}

// The closed row shows the track's first image again, small.
function TrackThumb({ project }) {
  const image = project.media === 'cover'
    ? { src: SIGNSENSE_COVER, width: 1200, height: 800 }
    : project.shots[0]

  return (
    <img className="track-fold__thumb" src={image.src} alt="" width={image.width} height={image.height} loading="lazy" decoding="async" />
  )
}

function FeaturedProject({ project, number, index, isOpen, onOpenChange }) {
  return (
    <Track
      group="side-a"
      id={project.id}
      index={index}
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      number={number}
      kind={project.kind}
      title={project.title}
      aside={<TrackThumb project={project} />}
    >
      <FeaturedMedia project={project} />
      <div className="feature__body">
        <p className="feature__summary">{project.summary}</p>
        <ul className="bullets">
          {project.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
        <p className="stack mono">{project.stack}</p>
        <div className="feature__links">
          <a
            href={project.primary.href}
            className="btn btn--primary"
            onClick={() => trackProjectLink(project.id, project.primary.label)}
            {...externalProps(project.primary.external)}
          >
            {project.primary.label}
          </a>
          {project.links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-link"
              onClick={() => trackProjectLink(project.id, link.label)}
              {...externalProps(link.external)}
            >
              {link.label}
            </a>
          ))}
        </div>
        {project.note ? <p className="feature__note">{project.note}</p> : null}
      </div>
    </Track>
  )
}

function TrackRow({ track, number, index }) {
  const content = (
    <>
      <span className="track__number mono">{number}</span>
      <img className="track__thumb" src={track.thumb} alt="" width="288" height="180" loading="lazy" decoding="async" />
      <span className="track__title display">{track.title}</span>
      <span className="track__summary">{track.summary}</span>
      <span className="track__meta mono">{track.meta}</span>
      {track.link
        ? <span className="track__action">{track.link.label}</span>
        : <span className="track__action track__action--note">{track.note}</span>}
    </>
  )

  if (!track.link) {
    return (
      <li className="track" data-preview={track.thumb} data-cue="rise" style={{ '--i': index }}>
        {content}
      </li>
    )
  }

  return (
    <li data-cue="rise" style={{ '--i': index }}>
      <a
        className="track track--link"
        data-preview={track.thumb}
        href={track.link.href}
        onClick={() => trackProjectLink(track.id, track.link.label)}
        {...externalProps(track.link.external)}
      >
        {content}
      </a>
    </li>
  )
}

export default function SelectedWorks() {
  const headerRef = useReveal()
  const listRef = useReveal()
  const tracklistRef = useReveal()
  const previewRef = useRef(null)
  const frameRef = useRef(0)
  const [preview, setPreview] = useState({ src: '', isVisible: false })
  const [openId, setOpenId] = useState('qwaib')

  // Opening one track closes its neighbour, and the browser reports the two
  // changes in either order. Written this way the result is the same.
  const handleOpenChange = (id, open) => {
    setOpenId((current) => (open ? id : current === id ? null : current))
  }

  useEffect(() => () => cancelAnimationFrame(frameRef.current), [])

  // Desktop only: a larger copy of the row's thumbnail follows the mouse.
  // The CSS keeps it hidden on touch screens and narrow windows.
  const handlePreviewMove = (event) => {
    if (event.pointerType !== 'mouse') {
      return
    }

    const row = event.target.closest('[data-preview]')

    if (!row) {
      setPreview((current) => (current.isVisible ? { ...current, isVisible: false } : current))
      return
    }

    const src = row.dataset.preview
    setPreview((current) => (
      current.src === src && current.isVisible ? current : { src, isVisible: true }
    ))

    const { clientX, clientY } = event

    cancelAnimationFrame(frameRef.current)
    frameRef.current = requestAnimationFrame(() => {
      const node = previewRef.current

      if (!node) {
        return
      }

      const x = Math.min(clientX + 24, window.innerWidth - node.offsetWidth - 16)
      const y = Math.min(clientY + 24, window.innerHeight - node.offsetHeight - 16)
      node.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`
    })
  }

  const hidePreview = () => {
    setPreview((current) => (current.isVisible ? { ...current, isVisible: false } : current))
  }

  return (
    <section id="work" data-spy="work" className="section shell" aria-labelledby="work-title">
      <div ref={headerRef} className="work__header">
        <div className="section-title" data-cue="rise">
          <p className="eyebrow mono">Side A</p>
          <h2 id="work-title" className="display h2 h2--large">Selected work</h2>
        </div>
        <p className="work__intro" data-cue="rise">
          Four projects I would walk you through first. Five more sit in the tracklist below.
        </p>
      </div>

      <div ref={listRef} className="track-list">
        {FEATURED_WORK.map((project, index) => (
          <FeaturedProject
            key={project.id}
            project={project}
            number={trackNumber(index + 1)}
            index={index}
            isOpen={openId === project.id}
            onOpenChange={handleOpenChange}
          />
        ))}
      </div>

      <div ref={tracklistRef} id="work-more" className="tracklist">
        <div className="tracklist__header">
          <h3 className="display tracklist__title">Also on the record</h3>
          <p className="stack mono">
            {`Tracks ${trackNumber(FEATURED_WORK.length + 1)} to ${trackNumber(FEATURED_WORK.length + MORE_WORK.length)}`}
          </p>
        </div>
        <ol className="tracklist__rows" onPointerMove={handlePreviewMove} onPointerLeave={hidePreview}>
          {MORE_WORK.map((track, index) => (
            <TrackRow key={track.id} track={track} number={trackNumber(FEATURED_WORK.length + index + 1)} index={index} />
          ))}
        </ol>
      </div>

      {/* Outside the tracklist rows on purpose: a row that rises in would
          otherwise become the containing block for this fixed element. */}
      <div
        ref={previewRef}
        className={`track-preview ${preview.isVisible ? 'is-visible' : ''}`}
        aria-hidden="true"
      >
        {preview.src ? <img src={preview.src} alt="" width="288" height="180" /> : null}
      </div>
    </section>
  )
}
