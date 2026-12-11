import { useEffect, useRef, useState } from 'react'
import petsosHome from '../assets/Projects/PetSOS/1-540.webp'
import petsosRescueHub from '../assets/Projects/PetSOS/2-540.webp'
import petsosForum from '../assets/Projects/PetSOS/3-540.webp'
import magnavalSite from '../assets/Projects/webp/magnaval.webp'
import warduzSite from '../assets/Projects/webp/warduz.webp'
import lunanThumb from '../assets/Projects/thumbs/lunan.webp'
import petsosLandingThumb from '../assets/Projects/thumbs/petsos-landing.webp'
import enrollmentThumb from '../assets/Projects/thumbs/enrollment.webp'
import adventurersQuestThumb from '../assets/Projects/thumbs/adventurers-quest.webp'
import webitThumb from '../assets/Projects/thumbs/webit.webp'
import useReveal from '../hooks/useReveal'
import { trackEvent } from '../utils/analytics'

const SIGNSENSE_COVER = '/projects/signsense/cover.svg'

const QWAIB_SHOTS = [
  {
    src: '/projects/qwaib/landing.webp',
    alt: 'QWAIB landing page: Know Every Asset. Never Miss a Warranty.',
    width: 1600,
    height: 1000,
  },
  {
    src: '/projects/qwaib/action-center.webp',
    alt: 'QWAIB Action Center listing the warranties, maintenance and claims that need attention, shown with test data',
    width: 1600,
    height: 1000,
  },
]

const COMPANY_SHOTS = [
  { src: magnavalSite, alt: 'Magnaval Services website home page', width: 1900, height: 912 },
  { src: warduzSite, alt: 'Warduz Petshop website home page', width: 1897, height: 912 },
]

const FEATURED = [
  {
    id: 'qwaib',
    kind: 'Web app / Client project, in development',
    title: 'QWAIB',
    summary:
      'A warranty and asset tracker for service contractors. Customers, equipment, warranties, service history and claims live in one workspace, and an Action Center shows what needs attention next.',
    points: [
      'Solo developer, from database schema to interface',
      'Each business only sees its own records, enforced with PostgreSQL Row Level Security',
      'Warranty scanner with in-browser OCR, CSV and Excel import, and PDF Warranty Passports',
      'Backed by 1,100+ automated unit tests plus database policy checks',
    ],
    stack: 'Next.js · React · TypeScript · Supabase · PostgreSQL · Tailwind CSS',
    media: 'browsers',
    shots: QWAIB_SHOTS,
    primary: { label: 'Read the case study →', href: '/case-study-qwaib.html' },
    links: [],
    note: 'Private client repository. Screens show sample and test data.',
  },
  {
    id: 'petsos',
    kind: 'Mobile app / Thesis project',
    title: 'PetSOS',
    summary:
      'An AI-assisted animal-rescue app. Residents report incidents with location data, and volunteers coordinate through a shared, real-time response flow.',
    points: [
      'Led the mobile app in a four-person thesis team',
      'Geotagged incident reporting and live volunteer coordination',
      'Supabase authentication and real-time database updates',
    ],
    stack: 'React Native · Expo · TypeScript · Supabase · Roboflow',
    media: 'phones',
    primary: { label: 'Read the case study →', href: '/case-study-petsos.html' },
    links: [
      { label: 'GitHub ↗', href: 'https://github.com/JmBagares/petsos-prototype', external: true },
    ],
  },
  {
    id: 'signsense',
    kind: 'Computer vision / Live',
    title: 'SignSense',
    summary:
      'Real-time American Sign Language recognition and air-drawing that runs entirely in the browser. The webcam feed never leaves your machine.',
    points: [
      'Solo developer',
      'Webcam landmark extraction with MediaPipe, in real time',
      'Fingerspelling and GRU sequence-model inference on-device',
    ],
    stack: 'React · MediaPipe · TensorFlow / Keras · Canvas API',
    media: 'cover',
    primary: { label: 'Try the live demo ↗', href: 'https://sign-sense-chi.vercel.app/', external: true },
    links: [
      { label: 'Case study →', href: '/case-study-signsense.html' },
      { label: 'GitHub ↗', href: 'https://github.com/JmBagares/SignLanguageDetector', external: true },
    ],
  },
  {
    id: 'company-websites',
    kind: 'WordPress / Internship',
    title: 'Two company websites',
    summary:
      'Responsive WordPress sites for Magnaval Services and Warduz Petshop, taken from page building through to cPanel deployment and custom domain setup.',
    points: [
      'Built and deployed both during a two-month IT internship',
      'WordPress page building and theme customization',
      'Service and product content organized for desktop and mobile',
    ],
    stack: 'WordPress · Elementor · cPanel · Custom domains',
    media: 'browsers',
    shots: COMPANY_SHOTS,
    primary: { label: 'Read the case study →', href: '/case-study-company-websites.html' },
    links: [
      { label: 'Magnaval ↗', href: 'https://magnavalservices.com', external: true },
      { label: 'Warduz ↗', href: 'https://warduzpetshop.com', external: true },
    ],
  },
]

const TRACKS = [
  {
    id: 'lunan',
    title: 'Lunan',
    summary: 'Android travel diary with saved places, photos and maps. Saved diary data stays available offline',
    meta: 'Solo · React Native · Expo',
    thumb: lunanThumb,
    link: { label: 'Case study →', href: '/case-study-lunan.html' },
  },
  {
    id: 'petsos-landing',
    title: 'PetSOS landing page',
    summary: 'Responsive promotional site that explains the rescue app and its features',
    meta: 'Solo · React 19 · Tailwind · GSAP',
    thumb: petsosLandingThumb,
    link: { label: 'Live site ↗', href: 'https://pet-sos.vercel.app/', external: true },
  },
  {
    id: 'enrollment',
    title: 'CvSU Enrollment System',
    summary: 'Enrollment interface with form validation and API requests to a team-built backend',
    meta: 'Front end, team · React · Axios',
    thumb: enrollmentThumb,
    link: { label: 'Case study →', href: '/case-study-enrollment.html' },
  },
  {
    id: 'adventurers-quest',
    title: "Adventurer's Quest",
    summary: '2D adventure game with playable encounters and connected scenes',
    meta: 'Solo · Godot',
    thumb: adventurersQuestThumb,
    link: { label: 'GitHub ↗', href: 'https://github.com/JmBagares/Adventurer-s-Quest', external: true },
  },
  {
    id: 'webit',
    title: 'WebIT',
    summary: 'Fictional company website built as a landing-page style course project',
    meta: 'Solo · React',
    thumb: webitThumb,
    link: null,
    note: 'Course project',
  },
]

function trackNumber(position) {
  return String(position).padStart(2, '0')
}

function externalProps(isExternal) {
  return isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}
}

function trackProjectLink(project, label) {
  trackEvent('project_link_click', { project, link: label })
}

function FeaturedMedia({ project }) {
  const { media, shots = [] } = project

  if (media === 'phones') {
    return (
      <div className="feature__media feature__media--phones">
        <img src={petsosHome} alt="PetSOS home screen with the emergency rescue report button" width="540" height="1230" loading="lazy" decoding="async" />
        <img src={petsosRescueHub} alt="PetSOS Rescue Hub listing lost and found pet cases" width="540" height="1230" loading="lazy" decoding="async" />
        <img src={petsosForum} alt="PetSOS community forum screen" width="540" height="1230" loading="lazy" decoding="async" />
      </div>
    )
  }

  if (media === 'cover') {
    return (
      <div className="feature__media feature__media--cover">
        <img src={SIGNSENSE_COVER} alt="SignSense cover: real-time ASL recognition and air drawing" width="1200" height="800" loading="lazy" decoding="async" />
      </div>
    )
  }

  return (
    <div className="feature__media feature__media--browsers">
      {shots.map((shot) => (
        <img key={shot.src} src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} loading="lazy" decoding="async" />
      ))}
    </div>
  )
}

function FeaturedProject({ project, number }) {
  const ref = useReveal()

  return (
    <article ref={ref} className="feature">
      <FeaturedMedia project={project} />
      <div className="feature__body">
        <p className="eyebrow mono">{`${number} / ${project.kind}`}</p>
        <h3 className="feature__title display">{project.title}</h3>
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
    </article>
  )
}

function TrackRow({ track, number }) {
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
    return <li className="track" data-preview={track.thumb}>{content}</li>
  }

  return (
    <li>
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
  const tracklistRef = useReveal()
  const previewRef = useRef(null)
  const frameRef = useRef(0)
  const [preview, setPreview] = useState({ src: '', isVisible: false })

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
    <section id="work" className="section shell" aria-labelledby="work-title">
      <div className="work__header">
        <div className="section-title">
          <p className="eyebrow mono">Side A</p>
          <h2 id="work-title" className="display h2 h2--large">Selected work</h2>
        </div>
        <p className="work__intro">
          Four projects I would walk you through first. Five more sit in the tracklist below.
        </p>
      </div>

      {FEATURED.map((project, index) => (
        <FeaturedProject key={project.id} project={project} number={trackNumber(index + 1)} />
      ))}

      <div ref={tracklistRef} className="tracklist">
        <div className="tracklist__header">
          <h3 className="display tracklist__title">Also on the record</h3>
          <p className="stack mono">
            {`Tracks ${trackNumber(FEATURED.length + 1)} to ${trackNumber(FEATURED.length + TRACKS.length)}`}
          </p>
        </div>
        <ol className="tracklist__rows" onPointerMove={handlePreviewMove} onPointerLeave={hidePreview}>
          {TRACKS.map((track, index) => (
            <TrackRow key={track.id} track={track} number={trackNumber(FEATURED.length + index + 1)} />
          ))}
        </ol>
      </div>

      {/* Outside the tracklist on purpose: its reveal transform would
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
