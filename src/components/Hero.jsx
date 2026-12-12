import { useEffect, useRef, useState } from 'react'
import portrait from '../assets/picture/webp/1-720.webp'
import usePlatterSpin from '../hooks/usePlatterSpin'
import usePointerTilt from '../hooks/usePointerTilt'
import useReveal from '../hooks/useReveal'
import { allowsDecorativeMotion, hasFinePointer } from '../performance/motionTier'
import { usePlayer } from '../player/PlayerContext'
import { openSheet } from '../sheets/sheetStore'
import { EMAIL, GITHUB_URL, LINKEDIN_URL, RESUME_FILENAME, RESUME_URL } from '../data/links'
import { trackEvent } from '../utils/analytics'
import { CardFlip } from '../vendor/kokonut/CardFlip'
import { SpinningText } from '../vendor/motion-primitives/SpinningText'
import SleeveBack from './SleeveBack'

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

// The words round the record's label, as many times as fill the circle.
const RING = 'Pick a record • '.repeat(3)

// The pull of Motion Primitives' "Magnetic" (see
// src/vendor/motion-primitives/Magnetic.jsx): within MAGNET_RANGE px of its
// centre the button moves toward the mouse by MAGNET_INTENSITY of the
// distance, less as the mouse gets further away. Its spring (stiffness 26.7,
// damping 4.1, mass 0.2) is scaled here to anime.js's lowest mass, 1: the same
// motion.
const MAGNET_RANGE = 90
const MAGNET_INTENSITY = 0.3
const MAGNET_SPRING = { mass: 1, stiffness: 133.5, damping: 20.5 }

// A hero button that leans toward the mouse while the mouse is over it, and
// springs back when it leaves. Decorative: a mouse on the full profile with
// reduced motion off. The spring is anime.js, which the page loads for the
// record anyway, attached the first time a mouse moves over the button. The
// wrapper is the same element from the first render on, so the link inside
// it keeps its focus and its click when the pull starts. (The shared Magnetic
// component renders an element of its own, and loading its Motion code
// enlarged the main bundle.)
function MagnetSlot({ children }) {
  const pull = useRef(null)
  const isLoading = useRef(false)

  useEffect(() => () => pull.current?.revert(), [])

  const handleMove = (event) => {
    if (event.pointerType !== 'mouse' || !hasFinePointer() || !allowsDecorativeMotion()) {
      return
    }

    const slot = event.currentTarget

    if (!pull.current) {
      if (!isLoading.current) {
        isLoading.current = true
        import('animejs').then(({ createAnimatable, spring }) => {
          pull.current = createAnimatable(slot, { x: 0, y: 0, ease: spring(MAGNET_SPRING) })
        })
      }
      return
    }

    const box = slot.getBoundingClientRect()
    const dx = event.clientX - (box.left + box.width / 2)
    const dy = event.clientY - (box.top + box.height / 2)
    const share = Math.max(0, 1 - Math.hypot(dx, dy) / MAGNET_RANGE) * MAGNET_INTENSITY
    pull.current.x(dx * share)
    pull.current.y(dy * share)
  }

  const handleLeave = () => {
    pull.current?.x(0)
    pull.current?.y(0)
  }

  return (
    <span className="hero__magnet" onPointerMove={handleMove} onPointerLeave={handleLeave}>
      {children}
    </span>
  )
}

export default function Hero() {
  const { isPlaying } = usePlayer()
  const heroRef = useRef(null)
  const sleeveRef = usePointerTilt()
  const factsRef = useReveal()
  const cardRef = useRef(null)
  const [isTurned, setIsTurned] = useState(false)
  // With no music the record turns slowly under a mouse: decorative, so only
  // on the full profile with reduced motion off.
  const [isMouseOver, setIsMouseOver] = useState(false)
  const vinylRef = usePlatterSpin(isPlaying ? 'play' : isMouseOver ? 'idle' : 'stop')

  const handleSleeveEnter = (event) => {
    if (event.pointerType === 'mouse' && hasFinePointer() && allowsDecorativeMotion()) {
      setIsMouseOver(true)
    }
  }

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

        {/* The button comes first in the markup and shows under the sleeve
            (CSS order), so Tab goes from it straight into the back cover. */}
        <div className="hero__visual">
          <button
            type="button"
            className="sleeve-art__turn mono"
            aria-pressed={isTurned}
            aria-controls="sleeve-card"
            onClick={() => cardRef.current?.turn()}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 8a5.5 5.5 0 0 1 9.4-3.9L13.5 5.7" />
              <path d="M13.5 2.2v3.5H10" />
              <path d="M13.5 8a5.5 5.5 0 0 1-9.4 3.9L2.5 10.3" />
              <path d="M2.5 13.8v-3.5H6" />
            </svg>
            Turn over
          </button>
          <div
            ref={sleeveRef}
            className="sleeve-art"
            onPointerEnter={handleSleeveEnter}
            onPointerLeave={() => setIsMouseOver(false)}
          >
            <CardFlip
              ref={cardRef}
              id="sleeve-card"
              className="sleeve-art__card"
              onFlippedChange={setIsTurned}
              front={
                <figure className="sleeve-art__front">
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
              }
              back={<SleeveBack />}
            />
            {/* After the card in the markup (the stylesheet stacks the two),
                so the record comes after the back cover in the Tab order. */}
            <button
              ref={vinylRef}
              type="button"
              className={'sleeve-art__vinyl' + (isPlaying ? ' is-spinning' : '')}
              aria-label="Pick a record"
              aria-haspopup="dialog"
              onClick={() => openSheet('crate')}
            >
              <SpinningText className="sleeve-art__ring">{RING}</SpinningText>
              <span className="sleeve-art__label">
                <span />
              </span>
            </button>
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
            <MagnetSlot>
              <a href="#work" className="btn btn--primary btn--large">See selected work</a>
            </MagnetSlot>
            <MagnetSlot>
              <a
                href={RESUME_URL}
                download={RESUME_FILENAME}
                className="btn btn--outline btn--large"
                onClick={() => trackEvent('cv_download', { location: 'hero' })}
              >
                Download resume
              </a>
            </MagnetSlot>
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
