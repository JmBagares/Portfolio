import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { usePlayer } from '../player/PlayerContext'
import { RESUME_FILENAME, RESUME_URL } from '../data/links'
import useDecorativeMotion from '../hooks/useDecorativeMotion'
import useSectionSpy, { SPY_IDS } from '../hooks/useSectionSpy'
import { hasFinePointer } from '../performance/motionTier'
import { openSheet } from '../sheets/sheetStore'
import { trackEvent } from '../utils/analytics'
import TracklistSheet from './TracklistSheet'

// The chip's letter morph and the pull on Resume are not part of the first
// download. They load once the page runs on the full profile with reduced
// motion off, the pull only for a mouse. Until then, and everywhere else,
// the chip's words change at once and Resume stays put.
const loadHeaderMotion = (withMagnet) => Promise.all([
  import('../vendor/motion-primitives/TextMorph'),
  withMagnet ? import('../vendor/motion-primitives/Magnetic') : null,
]).then(([text, magnet]) => ({ TextMorph: text.TextMorph, Magnetic: magnet?.Magnetic ?? null }))

// If the profile turns lite or reduced motion comes on later.
const INSTANT = { duration: 0 }

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#operations', label: 'Operations' },
  { href: '#experience', label: 'Experience' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

// The word the phone header prints beside the wordmark for each section.
const NOW_LABELS = {
  work: 'Work',
  operations: 'Operations',
  experience: 'Experience',
  about: 'About',
  records: 'Records',
  contact: 'Contact',
}

function RecordDot({ record, isPlaying }) {
  return (
    <span
      className={`record-dot ${isPlaying ? 'is-spinning' : ''}`}
      style={record ? { '--disc-label': record.label } : undefined}
      aria-hidden="true"
    >
      <span />
    </span>
  )
}

export default function SiteHeader() {
  const { loadedRecord, isPlaying, isLoading, play, pause } = usePlayer()
  const activeId = useSectionSpy()
  const navRef = useRef(null)
  const decorative = useDecorativeMotion()
  const [headerMotion, setHeaderMotion] = useState(null)
  const resumeRef = useRef(null)
  const refocusResume = useRef(false)

  const chipLabel = loadedRecord
    ? `${isPlaying ? 'Playing' : 'On deck'}: ${loadedRecord.title}`
    : 'Pick a record'

  useEffect(() => {
    if (!decorative || headerMotion) {
      return undefined
    }

    let current = true
    loadHeaderMotion(hasFinePointer()).then((parts) => {
      if (current) {
        refocusResume.current = document.activeElement === resumeRef.current
        setHeaderMotion(parts)
      }
    }).catch(() => {
      // Not loaded (offline, or a redeploy): the plain chip and Resume stay.
    })

    return () => {
      current = false
    }
  }, [decorative, headerMotion])

  // Moving into Magnetic's wrapper draws Resume anew; a keyboard user who
  // was already on it stays on it.
  useLayoutEffect(() => {
    if (refocusResume.current) {
      refocusResume.current = false
      resumeRef.current?.focus()
    }
  }, [headerMotion])

  const ChipMorph = headerMotion?.TextMorph
  const ResumeMagnet = headerMotion?.Magnetic
  const resumeLink = (
    <a
      ref={resumeRef}
      href={RESUME_URL}
      download={RESUME_FILENAME}
      className="btn btn--primary btn--small site-header__resume"
      onClick={() => trackEvent('cv_download', { location: 'navbar' })}
    >
      Resume
    </a>
  )

  // The needle under the nav is one bar. It slides to the link of the section
  // being read and takes that link's width, or closes up when no link is
  // current. The links change width with the theme's fonts, hence the
  // ResizeObserver.
  useEffect(() => {
    const nav = navRef.current

    const placeNeedle = () => {
      const link = nav.querySelector('a[aria-current]')

      if (link) {
        nav.style.setProperty('--needle-x', link.offsetLeft)
      }

      nav.style.setProperty('--needle-w', link ? link.offsetWidth : 0)
    }

    placeNeedle()

    if (!('ResizeObserver' in window)) {
      return undefined
    }

    const observer = new ResizeObserver(placeNeedle)
    observer.observe(nav)

    return () => observer.disconnect()
  }, [activeId])

  const currentProps = (href) => (href === `#${activeId}` ? { 'aria-current': 'location' } : {})

  // The chip stays a link to "Side B" until the page is hydrated, and in a
  // browser without <dialog>. Otherwise a plain click opens the crate here.
  const handleChipClick = (event) => {
    const isPlainClick = event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

    if (!isPlainClick || !window.HTMLDialogElement?.prototype.showModal) {
      return
    }

    event.preventDefault()
    openSheet('crate')
  }

  return (
    <header className="site-header" style={{ '--spy': (SPY_IDS.indexOf(activeId) + 1) / SPY_IDS.length }}>
      <div className="site-header__inner shell">
        <a href="#top" className="wordmark display">
          <span className="wordmark__full">Jan Manuel Bagares</span>
          <span className="wordmark__short" aria-hidden="true">JM Bagares</span>
        </a>

        {/* The key makes each new word a new element, so its entrance plays. */}
        <span key={activeId} className="site-header__now mono" aria-hidden="true">
          {NOW_LABELS[activeId] ?? ''}
        </span>

        <nav ref={navRef} className="site-nav" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} {...currentProps(link.href)}>{link.label}</a>
          ))}
          <span className="site-nav__needle" aria-hidden="true" />
        </nav>

        <div className="site-header__actions">
          {/* Phones only: under 960px the now-playing bar is not shown.
              aria-disabled, not disabled: a disabled button drops keyboard
              focus. play() itself does nothing while a record loads. */}
          {loadedRecord ? (
            <button
              type="button"
              className="icon-button site-header__transport"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              aria-disabled={!isPlaying && isLoading}
              onClick={isPlaying ? pause : play}
            >
              {isPlaying ? (
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M5.5 3.5v9M10.5 3.5v9" />
                </svg>
              ) : (
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M5 3.2v9.6a.5.5 0 0 0 .77.42l7.4-4.8a.5.5 0 0 0 0-.84l-7.4-4.8A.5.5 0 0 0 5 3.2z" />
                </svg>
              )}
            </button>
          ) : null}
          <a href="#records" className="record-chip mono" aria-label={chipLabel} onClick={handleChipClick}>
            <RecordDot record={loadedRecord} isPlaying={isPlaying} />
            {ChipMorph ? (
              <ChipMorph className="record-chip__label" transition={decorative ? undefined : INSTANT}>{chipLabel}</ChipMorph>
            ) : (
              <span className="record-chip__label">{chipLabel}</span>
            )}
          </a>
          {ResumeMagnet ? (
            <ResumeMagnet className="site-header__magnet" intensity={0.25} range={70}>{resumeLink}</ResumeMagnet>
          ) : (
            resumeLink
          )}
          <button
            type="button"
            className="menu-button"
            aria-label="Open tracklist"
            aria-haspopup="dialog"
            aria-controls="sheet-tracklist"
            onClick={() => openSheet('tracklist')}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M3 6h14M3 10h14M3 14h14" />
            </svg>
          </button>
        </div>
      </div>

      <span className="site-header__groove" aria-hidden="true" />
      <TracklistSheet activeId={activeId} />
    </header>
  )
}
