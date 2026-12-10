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

const FEATURED = [
  {
    id: 'petsos',
    number: '01',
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
    number: '02',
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
    number: '03',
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
    number: '04',
    title: 'Lunan',
    summary: 'Android travel diary with saved places, photos and maps. Saved diary data stays available offline',
    meta: 'Solo · React Native · Expo',
    thumb: lunanThumb,
    link: { label: 'Case study →', href: '/case-study-lunan.html' },
  },
  {
    id: 'petsos-landing',
    number: '05',
    title: 'PetSOS landing page',
    summary: 'Responsive promotional site that explains the rescue app and its features',
    meta: 'Solo · React 19 · Tailwind · GSAP',
    thumb: petsosLandingThumb,
    link: { label: 'Live site ↗', href: 'https://pet-sos.vercel.app/', external: true },
  },
  {
    id: 'enrollment',
    number: '06',
    title: 'CvSU Enrollment System',
    summary: 'Enrollment interface with form validation and API requests to a team-built backend',
    meta: 'Front end, team · React · Axios',
    thumb: enrollmentThumb,
    link: { label: 'Case study →', href: '/case-study-enrollment.html' },
  },
  {
    id: 'adventurers-quest',
    number: '07',
    title: "Adventurer's Quest",
    summary: '2D adventure game with playable encounters and connected scenes',
    meta: 'Solo · Godot',
    thumb: adventurersQuestThumb,
    link: { label: 'GitHub ↗', href: 'https://github.com/JmBagares/Adventurer-s-Quest', external: true },
  },
  {
    id: 'webit',
    number: '08',
    title: 'WebIT',
    summary: 'Fictional company website built as a landing-page style course project',
    meta: 'Solo · React',
    thumb: webitThumb,
    link: null,
    note: 'Course project',
  },
]

function externalProps(isExternal) {
  return isExternal ? { target: '_blank', rel: 'noopener noreferrer' } : {}
}

function trackProjectLink(project, label) {
  trackEvent('project_link_click', { project, link: label })
}

function FeaturedMedia({ media }) {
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
      <img src={magnavalSite} alt="Magnaval Services website home page" width="1900" height="912" loading="lazy" decoding="async" />
      <img src={warduzSite} alt="Warduz Petshop website home page" width="1897" height="912" loading="lazy" decoding="async" />
    </div>
  )
}

function FeaturedProject({ project }) {
  const ref = useReveal()

  return (
    <article ref={ref} className="feature">
      <FeaturedMedia media={project.media} />
      <div className="feature__body">
        <p className="eyebrow mono">{`${project.number} / ${project.kind}`}</p>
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
      </div>
    </article>
  )
}

function TrackRow({ track }) {
  const content = (
    <>
      <span className="track__number mono">{track.number}</span>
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
    return <li className="track">{content}</li>
  }

  return (
    <li>
      <a
        className="track track--link"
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

  return (
    <section id="work" className="section shell" aria-labelledby="work-title">
      <div className="work__header">
        <div className="section-title">
          <p className="eyebrow mono">Side A</p>
          <h2 id="work-title" className="display h2 h2--large">Selected work</h2>
        </div>
        <p className="work__intro">
          Three projects I would walk you through first. Five more sit in the tracklist below.
        </p>
      </div>

      {FEATURED.map((project) => (
        <FeaturedProject key={project.id} project={project} />
      ))}

      <div ref={tracklistRef} className="tracklist">
        <div className="tracklist__header">
          <h3 className="display tracklist__title">Also on the record</h3>
          <p className="stack mono">Tracks 04 to 08</p>
        </div>
        <ol className="tracklist__rows">
          {TRACKS.map((track) => (
            <TrackRow key={track.id} track={track} />
          ))}
        </ol>
      </div>
    </section>
  )
}
