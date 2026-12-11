import { useEffect, useRef } from 'react'
import portrait from '../assets/picture/webp/1-720.webp'
import usePointerTilt from '../hooks/usePointerTilt'
import useReveal from '../hooks/useReveal'
import { usePlayer } from '../player/PlayerContext'
import { openSheet } from '../sheets/sheetStore'
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_FILENAME, RESUME_URL } from '../data/links'
import { trackEvent } from '../utils/analytics'

const FACTS = [
  {
    label: 'Now',
    text: 'Virtual Assistant: Operations and CRM Automation, at a US website-rental company (remote)',
  },
  {
    label: 'Building',
    text: 'QWAIB, a warranty and asset tracker for service contractors, in Next.js and Supabase',
  },
  {
    label: 'Recently shipped',
    text: '10 local service websites launched on Cloudflare Pages, and one domain moved to Cloudflare',
  },
  {
    label: 'Automated',
    text: '30+ GoHighLevel workflows built or reworked, from sales and onboarding to lead routing',
  },
  {
    label: 'Degree',
    text: 'BS Computer Science, Cavite State University, September 2026',
  },
]

// The needle drop: the CSS animations that run once when the page loads.
const INTRO_ANIMATIONS = ['vinyl-out', 'sticker-press', 'door-in']

export default function Hero() {
  const { isPlaying } = usePlayer()
  const heroRef = useRef(null)
  const sleeveRef = usePointerTilt()
  const factsRef = useReveal()

  // The needle drop is CSS and starts with the first paint, before this code
  // runs. Once it is over the section is marked as played, and the CSS no
  // longer names the animations. Without the mark they would run a second
  // time whenever the motion profile changes after load, for example when a
  // slow connection picks up speed.
  useEffect(() => {
    const hero = heroRef.current

    if (typeof hero.getAnimations !== 'function') {
      return undefined
    }

    let isCurrent = true
    const intro = hero
      .getAnimations({ subtree: true })
      .filter((animation) => INTRO_ANIMATIONS.includes(animation.animationName))

    Promise.allSettled(intro.map((animation) => animation.finished)).then(() => {
      if (isCurrent) {
        hero.dataset.played = ''
      }
    })

    return () => {
      isCurrent = false
    }
  }, [])

  return (
    <>
      {/* The three blocks are in the order a phone shows them. */}
      <section ref={heroRef} className="hero shell" aria-labelledby="hero-title">
        <div className="hero__intro">
          <p className="hero__meta mono">
            <span className="dot" aria-hidden="true" />
            <span>Web developer</span>
            <span aria-hidden="true">/</span>
            <span className="hero__place-full">Las Piñas City, Philippines</span>
            <span className="hero__place-short" aria-hidden="true">Las Piñas City, PH</span>
          </p>

          <h1 id="hero-title" className="hero__title display">
            I build <a className="hero__door" href="#work">websites</a> and
            the <a className="hero__door" href="#operations">lead systems</a> behind them.
          </h1>
        </div>

        <div className="hero__visual">
          <div ref={sleeveRef} className="sleeve-art">
            <button
              type="button"
              className={'sleeve-art__vinyl' + (isPlaying ? ' is-spinning' : '')}
              aria-label="Pick a record"
              aria-haspopup="dialog"
              onClick={() => openSheet('crate')}
            >
              <span className="sleeve-art__label">
                <span />
              </span>
            </button>
            <figure className="sleeve-art__card">
              <img
                src={portrait}
                alt="Pixel-art portrait of Jan Manuel Bagares"
                width="720"
                height="960"
                fetchPriority="high"
              />
              <figcaption className="mono">
                <span>Jan Manuel Bagares</span>
                <span>Side A</span>
              </figcaption>
            </figure>
            <p className="sleeve-art__sticker mono">Open to freelance</p>
          </div>
        </div>

        <div className="hero__rest">
          <p className="hero__lede">
            Frontend developer building projects in React, Next.js and TypeScript. In my day job
            I set up and run the systems behind a US website-rental business: GoHighLevel
            workflows, website launches on Cloudflare, and Search Console and Analytics, with an AI
            agent doing the hands-on setup under my direction. Open to part-time and freelance
            projects.
          </p>

          <div className="button-row">
            <a href="#work" className="btn btn--primary btn--large">See selected work</a>
            <a
              href={RESUME_URL}
              download={RESUME_FILENAME}
              className="btn btn--outline btn--large"
              onClick={() => trackEvent('cv_download', { location: 'hero' })}
            >
              Download resume
            </a>
          </div>

          <div className="link-row">
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            <a href={`mailto:${EMAIL}`}>Email</a>
          </div>
        </div>
      </section>

      <section ref={factsRef} className="facts shell" aria-label="At a glance">
        <dl className="facts__grid">
          {FACTS.map((fact, index) => (
            <div key={fact.label} className="facts__item" data-cue="rise" style={{ '--i': index }}>
              <dt className="eyebrow mono">{fact.label}</dt>
              <dd>{fact.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
