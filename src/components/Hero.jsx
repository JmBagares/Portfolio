import portrait from '../assets/picture/webp/1-720.webp'
import usePointerTilt from '../hooks/usePointerTilt'
import { usePlayer } from '../player/PlayerContext'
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

export default function Hero() {
  const { isPlaying } = usePlayer()
  const sleeveRef = usePointerTilt()

  return (
    <>
      <section className="hero shell" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="hero__meta mono">
            <span className="dot" aria-hidden="true" />
            <span>Web developer</span>
            <span aria-hidden="true">/</span>
            <span className="hero__place-full">Las Piñas City, Philippines</span>
            <span className="hero__place-short" aria-hidden="true">Las Piñas City, PH</span>
          </p>

          <h1 id="hero-title" className="hero__title display">
            I build websites and the lead systems behind them.
          </h1>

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

        <div className="hero__visual">
          <div ref={sleeveRef} className="sleeve-art">
            <div className={`sleeve-art__vinyl ${isPlaying ? 'is-spinning' : ''}`} aria-hidden="true">
              <div className="sleeve-art__label">
                <span />
              </div>
            </div>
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
      </section>

      <section className="facts shell" aria-label="At a glance">
        <dl className="facts__grid">
          {FACTS.map((fact) => (
            <div key={fact.label} className="facts__item">
              <dt className="eyebrow mono">{fact.label}</dt>
              <dd>{fact.text}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  )
}
