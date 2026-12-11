import { useEffect, useState } from 'react'
import { usePlayer } from '../player/PlayerContext'
import { RESUME_FILENAME, RESUME_URL } from '../data/links'
import { trackEvent } from '../utils/analytics'

const NAV_LINKS = [
  { href: '#work', label: 'Work' },
  { href: '#operations', label: 'Operations' },
  { href: '#experience', label: 'Experience' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

// Sections in page order. "records" has no nav link, so no link is marked
// while the turntable is on screen.
const SPY_IDS = ['work', 'operations', 'experience', 'about', 'records', 'contact']

function RecordDot() {
  return (
    <span className="record-dot" aria-hidden="true">
      <span />
    </span>
  )
}

export default function SiteHeader() {
  const { loadedRecord, isPlaying } = usePlayer()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isStuck, setIsStuck] = useState(false)
  const [activeId, setActiveId] = useState('')

  const chipLabel = loadedRecord
    ? `${isPlaying ? 'Playing' : 'On deck'}: ${loadedRecord.title}`
    : 'Pick a record'

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isMenuOpen])

  useEffect(() => {
    let frame = 0

    const update = () => {
      frame = 0
      setIsStuck(window.scrollY > 8)

      // The current section is the last one whose top has passed a line a
      // third of the way down the screen.
      const line = window.innerHeight * 0.35
      let current = ''

      for (const id of SPY_IDS) {
        const section = document.getElementById(id)

        if (section && section.getBoundingClientRect().top <= line) {
          current = id
        }
      }

      const atPageEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4

      setActiveId(current && atPageEnd ? 'contact' : current)
    }

    const handleScroll = () => {
      if (!frame) {
        frame = requestAnimationFrame(update)
      }
    }

    handleScroll()
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('resize', handleScroll)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('resize', handleScroll)
    }
  }, [])

  const currentProps = (href) => (href === `#${activeId}` ? { 'aria-current': 'location' } : {})

  const closeMenu = () => setIsMenuOpen(false)

  return (
    <header className={`site-header ${isStuck ? 'is-stuck' : ''}`}>
      <div className="site-header__inner shell">
        <a href="#top" className="wordmark display" onClick={closeMenu}>
          <span className="wordmark__full">Jan Manuel Bagares</span>
          <span className="wordmark__short" aria-hidden="true">JM Bagares</span>
        </a>

        <nav className="site-nav" aria-label="Main">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} {...currentProps(link.href)}>{link.label}</a>
          ))}
        </nav>

        <div className="site-header__actions">
          <a href="#records" className="record-chip mono" aria-label={chipLabel} onClick={closeMenu}>
            <RecordDot />
            <span className="record-chip__label">{chipLabel}</span>
          </a>
          <a
            href={RESUME_URL}
            download={RESUME_FILENAME}
            className="btn btn--primary btn--small site-header__resume"
            onClick={() => trackEvent('cv_download', { location: 'navbar' })}
          >
            Resume
          </a>
          <button
            type="button"
            className="menu-button"
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              {isMenuOpen
                ? <path d="M5 5l10 10M15 5L5 15" />
                : <path d="M3 6h14M3 10h14M3 14h14" />}
            </svg>
          </button>
        </div>
      </div>

      <nav id="mobile-menu" className="mobile-menu shell" aria-label="Main, mobile" hidden={!isMenuOpen}>
        {NAV_LINKS.map((link) => (
          <a key={link.href} href={link.href} className="display" onClick={closeMenu} {...currentProps(link.href)}>{link.label}</a>
        ))}
        <a href="#records" className="display" onClick={closeMenu}>Records</a>
        <a
          href={RESUME_URL}
          download={RESUME_FILENAME}
          className="btn btn--primary"
          onClick={() => {
            trackEvent('cv_download', { location: 'mobile-menu' })
            closeMenu()
          }}
        >
          Download resume
        </a>
      </nav>
    </header>
  )
}
