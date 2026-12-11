import petsosHome from '../assets/Projects/PetSOS/1-540.webp'
import petsosRescueHub from '../assets/Projects/PetSOS/2-540.webp'
import petsosForum from '../assets/Projects/PetSOS/3-540.webp'
import petsosHomeFull from '../assets/Projects/PetSOS/1.jpg'
import petsosRescueHubFull from '../assets/Projects/PetSOS/2.jpg'
import petsosForumFull from '../assets/Projects/PetSOS/3.jpg'
import magnavalSite from '../assets/Projects/webp/magnaval.webp'
import warduzSite from '../assets/Projects/webp/warduz.webp'
import lunanThumb from '../assets/Projects/thumbs/lunan.webp'
import petsosLandingThumb from '../assets/Projects/thumbs/petsos-landing.webp'
import enrollmentThumb from '../assets/Projects/thumbs/enrollment.webp'
import adventurersQuestThumb from '../assets/Projects/thumbs/adventurers-quest.webp'
import webitThumb from '../assets/Projects/thumbs/webit.webp'

export const QWAIB_SHOTS = [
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

// `full` is the same screen at 900 by 2050. Only the screenshot viewer asks
// for it, so nothing is fetched until a screenshot is enlarged.
export const PETSOS_SHOTS = [
  { src: petsosHome, full: petsosHomeFull, alt: 'PetSOS home screen with the emergency rescue report button', width: 540, height: 1230 },
  { src: petsosRescueHub, full: petsosRescueHubFull, alt: 'PetSOS Rescue Hub listing lost and found pet cases', width: 540, height: 1230 },
  { src: petsosForum, full: petsosForumFull, alt: 'PetSOS community forum screen', width: 540, height: 1230 },
]

export const COMPANY_SHOTS = [
  { src: magnavalSite, alt: 'Magnaval Services website home page', width: 1900, height: 912 },
  { src: warduzSite, alt: 'Warduz Petshop website home page', width: 1897, height: 912 },
]

/**
 * Side A, "Selected work": the four featured projects, then the rest of the
 * tracklist. Track numbers run on from one list into the other.
 */
export const FEATURED_WORK = [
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
    shots: PETSOS_SHOTS,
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

export const MORE_WORK = [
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
