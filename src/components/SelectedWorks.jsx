import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform, useInView } from 'framer-motion'
import { useTheme } from '../theme/ThemeContext'
import { usePerformanceMode } from '../performance/PerformanceContext'
import { trackEvent } from '../utils/analytics'
import StreetArtLayer from './StreetArtLayer'
import petSosPreviewOne from '../assets/Projects/PetSOS/1-540.webp'
import petSosPreviewTwo from '../assets/Projects/PetSOS/2-540.webp'
import petSosPreviewThree from '../assets/Projects/PetSOS/3-540.webp'
import petSosPreviewFour from '../assets/Projects/PetSOS/4-540.webp'
import enrollmentPreview from '../assets/Projects/webp/enrollment.webp'
import enrollmentPreviewTwo from '../assets/Projects/webp/enrollment2.webp'
import enrollmentPreviewThree from '../assets/Projects/webp/enrollment3.webp'
import enrollmentPreviewFour from '../assets/Projects/webp/enrollment4.webp'
import gamePreviewOne from '../assets/Projects/webp/game1.webp'
import gamePreviewTwo from '../assets/Projects/webp/game2.webp'
import magnavalPreview from '../assets/Projects/webp/magnaval.webp'
import warduzPreview from '../assets/Projects/webp/warduz.webp'
import webItPreview from '../assets/Projects/webp/image1.webp'
import landingPageOne from '../assets/Projects/landingPage/webp/PetSOS1-960.webp'
import landingPageTwo from '../assets/Projects/landingPage/webp/PetSOS2-960.webp'
import landingPageThree from '../assets/Projects/landingPage/webp/PetSOS3-960.webp'
import landingPageFour from '../assets/Projects/landingPage/webp/PetSOS4-960.webp'
import landingPageFive from '../assets/Projects/landingPage/webp/PetSOS5-960.webp'
import landingPageSix from '../assets/Projects/landingPage/webp/PetSOS6-960.webp'
import lunanPreviewOne from '../assets/lunan/1-540.webp'
import lunanPreviewTwo from '../assets/lunan/2-540.webp'
import lunanPreviewThree from '../assets/lunan/3-540.webp'
import lunanPreviewFour from '../assets/lunan/4-540.webp'
import lunanPreviewFive from '../assets/lunan/5-540.webp'
import lunanPreviewSix from '../assets/lunan/6-540.webp'

const projects = [
  {
    id: 1,
    title: 'PetSOS',
    category: 'Mobile App',
    group: 'Mobile',
    role: 'Mobile App Lead Developer · Four-Person Thesis Team',
    description: 'An AI-assisted animal-rescue application that helps residents report incidents with location data and coordinates volunteers through a shared, real-time response flow. I led the mobile application work within our four-person team; the complete thesis, admin tooling, and research were collaborative work.',
    tags: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'PostgreSQL', 'Roboflow', 'OpenRouter', 'Geoapify', 'Authentication'],
    highlights: ['Geotagged incident reporting and live volunteer coordination', 'Supabase authentication and real-time database updates', 'AI, mapping, notification, and third-party API integrations'],
    status: 'Thesis Project',
    color: '#56B6C6',
    image: petSosPreviewOne,
    previews: [
      { src: petSosPreviewOne, alt: 'PetSOS mobile screen one' },
      { src: petSosPreviewTwo, alt: 'PetSOS mobile screen two' },
      { src: petSosPreviewThree, alt: 'PetSOS mobile screen three' },
      { src: petSosPreviewFour, alt: 'PetSOS mobile screen four' },
    ],
    phoneSlides: [
      { src: petSosPreviewOne, alt: 'PetSOS mobile screen one' },
      { src: petSosPreviewTwo, alt: 'PetSOS mobile screen two' },
      { src: petSosPreviewThree, alt: 'PetSOS mobile screen three' },
      { src: petSosPreviewFour, alt: 'PetSOS mobile screen four' },
    ],
    caseStudyUrl: '/case-study-petsos.html',
    links: [
      { label: 'View on GitHub', href: 'https://github.com/JmBagares/petsos-prototype' },
    ],
  },
  {
    id: 7,
    title: 'Lunan',
    category: 'Mobile App',
    group: 'Mobile',
    role: 'Solo Developer · Android Travel-Diary App',
    description: 'A React Native and Expo travel diary for Android, with saved places, photos, notes, categories, ratings, and JSON backups stored on-device. Saved diary data remains available offline; map tiles and reverse geocoding require an internet connection.',
    tags: ['React Native', 'Expo SDK 56', 'React Navigation', 'Leaflet / OpenStreetMap', 'AsyncStorage', 'expo-location', 'expo-image-picker'],
    highlights: ['Saved diary data available offline with AsyncStorage', 'Interactive maps and reverse geocoding when online', 'Photo galleries, categories, ratings, and JSON backups'],
    status: 'Mobile App',
    color: '#8ACBD0',
    image: lunanPreviewOne,
    previews: [
      { src: lunanPreviewOne, alt: 'Lunan mobile screen one' },
      { src: lunanPreviewTwo, alt: 'Lunan mobile screen two' },
      { src: lunanPreviewThree, alt: 'Lunan mobile screen three' },
      { src: lunanPreviewFour, alt: 'Lunan mobile screen four' },
      { src: lunanPreviewFive, alt: 'Lunan mobile screen five' },
      { src: lunanPreviewSix, alt: 'Lunan mobile screen six' },
    ],
    phoneSlides: [
      { src: lunanPreviewOne, alt: 'Lunan mobile screen one' },
      { src: lunanPreviewTwo, alt: 'Lunan mobile screen two' },
      { src: lunanPreviewThree, alt: 'Lunan mobile screen three' },
      { src: lunanPreviewFour, alt: 'Lunan mobile screen four' },
      { src: lunanPreviewFive, alt: 'Lunan mobile screen five' },
      { src: lunanPreviewSix, alt: 'Lunan mobile screen six' },
    ],
    caseStudyUrl: '/case-study-lunan.html',
    links: [
      { label: 'View on GitHub', href: 'https://github.com/JmBagares/Lunan' },
    ],
  },
  {
    id: 8,
    title: 'SignSense',
    category: 'AI / Computer Vision',
    group: 'Web',
    role: 'Solo Developer · AI / Computer Vision',
    description: 'A real-time American Sign Language recognition and air-drawing web app that runs entirely in the browser. A neural network reads ASL fingerspelling into text, a GRU model recognizes whole-word signs from body and hand motion, and hand gestures let you draw in mid-air — all processed on-device, so the webcam feed never leaves your machine.',
    tags: ['React', 'MediaPipe', 'TensorFlow / Keras', 'Computer Vision', 'Canvas API'],
    highlights: ['Real-time webcam landmark extraction with MediaPipe', 'Fingerspelling and GRU sequence-model inference', 'Private, on-device processing and gesture drawing'],
    status: 'Live Website',
    color: '#7C5CFF',
    image: '/projects/signsense/cover.svg',
    previews: [
      { src: '/projects/signsense/cover.svg', alt: 'SignSense real-time ASL recognition' },
    ],
    caseStudyUrl: '/case-study-signsense.html',
    links: [
      { label: 'Live Demo', href: 'https://sign-sense-chi.vercel.app/' },
      { label: 'View on GitHub', href: 'https://github.com/JmBagares/SignLanguageDetector' },
    ],
  },
  {
    id: 6,
    title: 'PetSOS Landing Page',
    category: 'Landing Page',
    group: 'Web',
    role: 'Solo Developer · Promotional Website',
    description: 'A responsive promotional website that explains the PetSOS rescue application and guides visitors through its purpose and features. I built the page solo with reusable React components, TypeScript, Tailwind CSS, and motion-based interactions across desktop and mobile layouts.',
    tags: ['React 19', 'Tailwind CSS', 'Framer Motion', 'GSAP', 'TypeScript'],
    highlights: ['Reusable responsive sections and interface components', 'Motion, hover, and DotGrid background interactions', 'Mobile-first layouts with clear product calls to action'],
    status: 'Live Website',
    color: '#F59E0B',
    image: landingPageOne,
    previews: [
      { src: landingPageOne, alt: 'PetSOS landing page preview 1' },
      { src: landingPageTwo, alt: 'PetSOS landing page preview 2' },
      { src: landingPageThree, alt: 'PetSOS landing page preview 3' },
      { src: landingPageFour, alt: 'PetSOS landing page preview 4' },
      { src: landingPageFive, alt: 'PetSOS landing page preview 5' },
      { src: landingPageSix, alt: 'PetSOS landing page preview 6' },
    ],
    images: [
      { src: landingPageOne, alt: 'PetSOS landing page preview 1' },
      { src: landingPageTwo, alt: 'PetSOS landing page preview 2' },
      { src: landingPageThree, alt: 'PetSOS landing page preview 3' },
      { src: landingPageFour, alt: 'PetSOS landing page preview 4' },
      { src: landingPageFive, alt: 'PetSOS landing page preview 5' },
      { src: landingPageSix, alt: 'PetSOS landing page preview 6' },
    ],
    caseStudyUrl: '/case-study-petsos-landing.html',
    links: [
      { label: 'Visit Website', href: 'https://pet-sos.vercel.app/' },
      { label: 'View on GitHub', href: 'https://github.com/JmBagares/Landing-Page-PetSOS' },
    ],
  },
  {
    id: 2,
    title: 'WordPress Business & Pet Shop Sites',
    category: 'WordPress / Elementor',
    group: 'Web',
    role: 'IT Intern · Two Deployed Company Websites',
    description: 'Built and deployed responsive WordPress websites for Magnaval Services and Warduz Petshop during my IT internship, using cPanel and custom domain configuration to publish the sites and refining their content for desktop and mobile visitors.',
    tags: ['WordPress', 'Elementor', 'Responsive Design', 'Theme Customization'],
    highlights: ['WordPress page building and theme customization', 'Responsive service and product presentation', 'cPanel deployment and custom domain configuration'],
    status: 'Internship Work',
    color: '#D4AF37',
    previews: [
      { src: magnavalPreview, alt: 'Magnaval Services website preview' },
      { src: warduzPreview, alt: 'Warduz Pet Shop website preview' },
    ],
    images: [
      { src: magnavalPreview, alt: 'Magnaval Services website preview' },
      { src: warduzPreview, alt: 'Warduz Pet Shop website preview' },
    ],
    caseStudyUrl: '/case-study-company-websites.html',
    links: [
      { label: 'Magnaval Services', href: 'https://magnavalservices.com' },
      { label: 'Warduz Pet Shop', href: 'https://warduzpetshop.com' },
    ],
  },
  {
    id: 3,
    title: 'CvSU Enrollment System',
    category: 'Team Product UI',
    group: 'Web',
    role: 'Front-End Developer · Team Project',
    description: 'A responsive enrollment interface that guides students through data entry and communicates with the team-built backend. I developed the React front end, implemented form validation and Axios requests, and coordinated API behavior with the backend developers.',
    tags: ['React.js', 'CSS', 'Bootstrap', 'Axios', 'Form Validation'],
    highlights: ['Responsive enrollment screens with Bootstrap and CSS', 'Client-side form validation and user feedback', 'Axios API requests coordinated with backend developers'],
    status: 'Frontend Build',
    color: '#8ACBD0',
    image: enrollmentPreview,
    previews: [
      { src: enrollmentPreview, alt: 'Enrollment System front end preview' },
      { src: enrollmentPreviewTwo, alt: 'Enrollment System front end preview two' },
      { src: enrollmentPreviewThree, alt: 'Enrollment System front end preview three' },
      { src: enrollmentPreviewFour, alt: 'Enrollment System front end preview four' },
    ],
    caseStudyUrl: '/case-study-enrollment.html',
    links: [
      { label: 'View on GitHub', href: 'https://github.com/JmBagares/Enrollment-System' },
    ],
  },
  {
    id: 4,
    title: "Adventurer's Quest",
    category: 'Game Development',
    group: 'Game',
    role: 'Solo Developer · 2D Game',
    description: 'Built a 2D adventure game in Godot, designing playable encounters, scene flow, and interaction systems while iterating on level structure and the overall gameplay loop. The project highlights hands-on work with game logic, environment setup, and shaping a more complete player experience from multiple connected scenes.',
    tags: ['Godot', '2D Game Development', 'Scene Design', 'Gameplay Logic'],
    highlights: ['Playable encounters and interaction logic', 'Connected scene and level flow', 'Iterative gameplay-loop development'],
    status: 'Game Project',
    color: '#D4AF37',
    previews: [
      { src: gamePreviewOne, alt: "Adventurer's Quest gameplay preview one" },
      { src: gamePreviewTwo, alt: "Adventurer's Quest gameplay preview two" },
    ],
    images: [
      { src: gamePreviewOne, alt: "Adventurer's Quest gameplay preview one" },
      { src: gamePreviewTwo, alt: "Adventurer's Quest gameplay preview two" },
    ],
    links: [
      { label: 'View on GitHub', href: 'https://github.com/JmBagares/Adventurer-s-Quest' },
    ],
  },
  {
    id: 5,
    title: 'WebIT',
    category: 'Frontend Development',
    group: 'Web',
    role: 'Solo Developer · Course Project',
    description: 'Built a fictional company website for a course project, focusing on polished frontend layout, clean section structure, responsive presentation, and a more confident visual flow. The project highlights my ability to translate a subject requirement into a complete landing-page style experience.',
    tags: ['React.js', 'Frontend UI', 'Responsive Design', 'Component Layout'],
    highlights: ['Responsive frontend section layout', 'Reusable React component structure', 'Landing-page visual hierarchy and navigation'],
    status: 'Subject Project',
    color: '#56B6C6',
    image: webItPreview,
    previews: [
      { src: webItPreview, alt: 'WebIT website preview' },
    ],
  },
]

const PROJECT_PRIORITY = [6, 3, 2, 1, 8, 7, 4, 5]
const orderedProjects = [...projects].sort(
  (projectA, projectB) => PROJECT_PRIORITY.indexOf(projectA.id) - PROJECT_PRIORITY.indexOf(projectB.id),
)

function getCardDescription(description, maxLength = 150) {
  if (description.length <= maxLength) {
    return description
  }

  const trimmedDescription = description.slice(0, maxLength).trimEnd()
  const lastWordBoundary = trimmedDescription.lastIndexOf(' ')
  const safeDescription = lastWordBoundary > 0
    ? trimmedDescription.slice(0, lastWordBoundary)
    : trimmedDescription

  return `${safeDescription}…`
}

function ProjectCard({ project, index, onOpenProject }) {
  const { theme } = useTheme()
  const { isConstrained } = usePerformanceMode()
  const cardRef = useRef(null)
  const [isCardHovered, setIsCardHovered] = useState(false)
  const [isPhonePreviewOpen, setIsPhonePreviewOpen] = useState(false)
  const [activePhoneSlideIndex, setActivePhoneSlideIndex] = useState(0)
  const isInView = useInView(cardRef, { once: true, margin: '-50px' })
  const { scrollYProgress } = useScroll({ target: cardRef, offset: ['start end', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['-10%', '10%'])
  const projectTone = [
    theme.css['--t-accent'],
    theme.css['--t-accent-light'],
    theme.css['--t-accent-soft'] || theme.css['--t-accent'],
  ][index % 3]
  const previewImages = project.images?.length ? project.images : [{ src: project.image, alt: project.title }]
  const hasImageGrid = previewImages.length > 1
  const hasPhonePreview = project.phoneSlides?.length > 0
  const activePhoneSlide = hasPhonePreview ? project.phoneSlides[activePhoneSlideIndex] : null
  const hoverChipLabel = hasPhonePreview
    ? 'Open Preview'
    : project.links?.length
      ? 'View Project'
      : 'View Details'
  const cardDescription = hasPhonePreview && isPhonePreviewOpen
    ? project.description
    : getCardDescription(project.description)

  useEffect(() => {
    if (isConstrained || !hasPhonePreview || !isPhonePreviewOpen || project.phoneSlides.length < 2) {
      return undefined
    }

    const intervalId = window.setInterval(() => {
      if (!document.hidden) {
        setActivePhoneSlideIndex((currentIndex) => (currentIndex + 1) % project.phoneSlides.length)
      }
    }, 3200)

    return () => window.clearInterval(intervalId)
  }, [hasPhonePreview, isConstrained, isPhonePreviewOpen, project.phoneSlides])

  const togglePhonePreview = () => {
    if (!hasPhonePreview) {
      return
    }

    setIsPhonePreviewOpen((currentState) => {
      if (!currentState) {
        trackEvent('project_preview_open', { project: project.title })
      }
      return !currentState
    })
  }

  const changePhoneSlide = (direction) => {
    if (!hasPhonePreview) {
      return
    }

    setActivePhoneSlideIndex((currentIndex) => {
      const slideCount = project.phoneSlides.length
      return (currentIndex + direction + slideCount) % slideCount
    })
  }

  const jumpToPhoneSlide = (slideIndex) => {
    setActivePhoneSlideIndex(slideIndex)
  }

  const handleCardClick = (event) => {
    if (event.target.closest('a, button')) {
      return
    }

    if (hasPhonePreview) {
      return
    }

    onOpenProject(project)
  }

  return (
    <motion.div
      ref={cardRef}
      layout
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.7, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      className="group selected-works__item"
    >
      <motion.div
        className={`glass-card selected-works__card overflow-hidden h-full flex flex-col ${hasPhonePreview ? '' : 'cursor-pointer'}`}
        animate={theme.motion.floatY || {}}
        whileHover={theme.motion.cardHover}
        transition={theme.motion.cardSpring}
        onHoverStart={() => setIsCardHovered(true)}
        onHoverEnd={() => setIsCardHovered(false)}
        onClick={handleCardClick}
      >
        <div
          className={`selected-works__preview relative overflow-hidden rounded-t-[24px] ${hasPhonePreview && isPhonePreviewOpen ? 'selected-works__preview--phone' : ''}`}
        >
          {hasPhonePreview && isPhonePreviewOpen ? (
            <div
              className="flex h-full flex-col items-center justify-start gap-4 px-4 pt-10 pb-5 sm:px-6 sm:pt-8 sm:pb-6 md:pt-12 md:pb-8 lg:pt-14 lg:pb-10"
              style={{
                background: `radial-gradient(circle at top, color-mix(in srgb, ${projectTone} 26%, transparent) 0%, transparent 48%), linear-gradient(180deg, color-mix(in srgb, var(--overlay-scrim) 82%, ${projectTone} 18%) 0%, color-mix(in srgb, var(--surface) 88%, ${projectTone} 12%) 100%)`,
              }}
            >
              <div className="selected-works__phone relative mt-2 w-48 max-w-full rounded-[2.6rem] border border-white/12 bg-black/85 p-2 shadow-[0_28px_60px_rgba(0,0,0,0.34)] sm:mt-0 sm:w-52 md:mt-2 md:w-55 lg:mt-3">
                <div className="pointer-events-none absolute left-1/2 top-3 z-20 h-6 w-28 -translate-x-1/2 rounded-full bg-black/90 shadow-[0_6px_16px_rgba(0,0,0,0.45)]" />
                <div className="relative overflow-hidden rounded-[2rem] bg-black" style={{ aspectRatio: '9 / 19.5' }}>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activePhoneSlide.src}
                      src={activePhoneSlide.src}
                      alt={activePhoneSlide.alt}
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 h-full w-full bg-white object-contain object-top"
                      initial={{ opacity: 0, x: 18 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -18 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                    />
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-linear-to-b from-black/35 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-black/30 to-transparent" />
                </div>
              </div>

              <div className="flex w-full max-w-76 flex-col items-center gap-3" onClick={(event) => event.stopPropagation()}>
                <div className="selected-works__phone-toolbar flex w-full items-center justify-between gap-3">
                  <p className="text-left text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: 'var(--label-text)' }}>
                    {project.title} App Screens
                  </p>
                  <button
                    type="button"
                    className="rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-transform duration-300 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(--badge-bg) 80%, ${projectTone} 20%)`,
                      color: 'var(--badge-text)',
                      border: `1px solid color-mix(in srgb, var(--badge-border) 68%, ${projectTone} 32%)`,
                    }}
                    onClick={togglePhonePreview}
                  >
                    Close Preview
                  </button>
                </div>
                <div className="selected-works__phone-pagination">
                  <button
                    type="button"
                    className="rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition-transform duration-300 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(--badge-bg) 80%, ${projectTone} 20%)`,
                      color: 'var(--badge-text)',
                      border: `1px solid color-mix(in srgb, var(--badge-border) 68%, ${projectTone} 32%)`,
                    }}
                    onClick={() => changePhoneSlide(-1)}
                  >
                    Prev
                  </button>
                  <span className="text-center text-xs font-medium" style={{ color: 'var(--card-muted)' }}>
                    {activePhoneSlideIndex + 1} / {project.phoneSlides.length}
                  </span>
                  <button
                    type="button"
                    className="rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition-transform duration-300 hover:-translate-y-0.5"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(--badge-bg) 80%, ${projectTone} 20%)`,
                      color: 'var(--badge-text)',
                      border: `1px solid color-mix(in srgb, var(--badge-border) 68%, ${projectTone} 32%)`,
                    }}
                    onClick={() => changePhoneSlide(1)}
                  >
                    Next
                  </button>
                </div>
                <div className="flex flex-wrap items-center justify-center">
                  {project.phoneSlides.map((slide, slideIndex) => (
                    <button
                      key={slide.src}
                      type="button"
                      aria-label={`Go to ${project.title} screen ${slideIndex + 1}`}
                      className="selected-works__phone-dot"
                      aria-pressed={slideIndex === activePhoneSlideIndex}
                      onClick={() => jumpToPhoneSlide(slideIndex)}
                    >
                      <span aria-hidden="true" style={{
                        backgroundColor: slideIndex === activePhoneSlideIndex
                          ? projectTone
                          : 'color-mix(in srgb, var(--badge-border) 74%, transparent)',
                        transform: slideIndex === activePhoneSlideIndex ? 'scale(1.15)' : 'scale(1)',
                      }} />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <>
              <motion.img
                src={previewImages[0].src}
                alt={previewImages[0].alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
                style={{ y: imageY }}
                animate={{ scale: isCardHovered ? 1.05 : 1 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              />
              {hasImageGrid ? (
                <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/55 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                  {previewImages.length} previews
                </span>
              ) : null}
            </>
          )}
          {!isPhonePreviewOpen ? (
            <motion.div
              className="pointer-events-none absolute inset-0"
              initial={false}
              animate={isCardHovered ? 'hover' : 'rest'}
            >
              <motion.div
                className="absolute inset-0"
                variants={{
                  rest: { opacity: 0.18 },
                  hover: { opacity: 1 },
                }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                style={{
                  background: `linear-gradient(180deg, color-mix(in srgb, ${projectTone} 12%, transparent) 0%, transparent 34%, color-mix(in srgb, var(--overlay-scrim) 82%, ${projectTone} 18%) 100%)`,
                }}
              />
              <motion.div
                className="absolute inset-3 rounded-[20px]"
                variants={{
                  rest: { opacity: 0.2, scale: 0.985 },
                  hover: { opacity: 0.92, scale: 1 },
                }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  border: `1px solid color-mix(in srgb, ${projectTone} 58%, rgba(255,255,255,0.2))`,
                  boxShadow: `0 0 0 1px color-mix(in srgb, ${projectTone} 18%, transparent), inset 0 0 0 1px rgba(255,255,255,0.08)`,
                }}
              />
              <motion.div
                className="selected-works__hover-chip absolute right-4 top-4 inline-flex items-center gap-2 rounded-full px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em]"
                variants={{
                  rest: { opacity: 0, x: 10, y: -8 },
                  hover: { opacity: 1, x: 0, y: 0 },
                }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  backgroundColor: `color-mix(in srgb, var(--badge-bg) 84%, ${projectTone} 16%)`,
                  color: 'var(--badge-text)',
                  border: `1px solid color-mix(in srgb, var(--badge-border) 74%, ${projectTone} 26%)`,
                  boxShadow: '0 16px 30px rgba(0,0,0,0.18)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <span>{hoverChipLabel}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M7 17L17 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M9 7H17V15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </motion.div>
            </motion.div>
          ) : null}
          {hasPhonePreview && !isPhonePreviewOpen ? (
            <div className="pointer-events-none absolute bottom-4 right-4 rounded-full px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] shadow-[0_12px_30px_rgba(0,0,0,0.24)]"
              style={{
                backgroundColor: `color-mix(in srgb, var(--badge-bg) 82%, ${projectTone} 18%)`,
                color: 'var(--badge-text)',
                border: `1px solid color-mix(in srgb, var(--badge-border) 72%, ${projectTone} 28%)`,
              }}
            >
              Interactive Preview
            </div>
          ) : null}
        </div>
        <div className="selected-works__copy p-6 flex flex-col gap-4 grow">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-[11px] font-semibold uppercase tracking-[0.2em] inline-flex items-center"
              style={{ color: 'var(--label-text)', borderLeft: `3px solid ${projectTone}`, paddingLeft: '0.6rem' }}
            >
              {project.category}
            </span>
            {project.status && (
              <span
                className="rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]"
                style={{
                  backgroundColor: `color-mix(in srgb, var(--status-bg) 82%, ${projectTone} 18%)`,
                  color: 'var(--status-text)',
                  border: `1px solid color-mix(in srgb, var(--badge-border) 74%, ${projectTone} 26%)`,
                }}
              >
                {project.status}
              </span>
            )}
          </div>
          <h3 className="text-2xl mb-1 transition-colors duration-700" style={{ fontFamily: 'var(--t-heading-font)', color: 'var(--card-text)' }}>
            {project.title}
          </h3>
          {project.role && (
            <div className="mb-1">
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: 'var(--label-text)' }}>
                My responsibility
              </span>
              <p className="mt-1 text-xs font-semibold tracking-[0.04em]" style={{ color: projectTone }}>
                {project.role}
              </p>
            </div>
          )}
          <p className="selected-works__summary text-sm leading-6 m-0" style={{ color: 'var(--card-muted)' }}>
            {cardDescription}
          </p>
          {project.highlights?.length ? (
            <ul className="space-y-2" aria-label={`${project.title} technical highlights`}>
              {project.highlights.map((highlight) => (
                <li key={highlight} className="relative pl-4 text-xs leading-5" style={{ color: 'var(--card-muted)' }}>
                  <span className="absolute left-0 top-2 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: projectTone }} />
                  {highlight}
                </li>
              ))}
            </ul>
          ) : null}
          <div className="flex flex-wrap gap-2">
            {project.tags.map((tag) => (
              <span key={tag} className="text-xs px-3 py-1 rounded-full font-medium"
                style={{
                  backgroundColor: `color-mix(in srgb, var(--badge-bg) 82%, ${projectTone} 18%)`,
                  color: 'var(--badge-text)',
                  border: `1px solid color-mix(in srgb, var(--badge-border) 70%, ${projectTone} 30%)`,
                }}>
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-3 pt-1">
            <button
              type="button"
              className="w-full rounded-full px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] transition-transform duration-300 hover:-translate-y-0.5 sm:w-fit"
              style={{
                backgroundColor: 'transparent',
                color: projectTone,
                border: `1px solid ${projectTone}`,
              }}
              onClick={() => onOpenProject(project)}
            >
              View Details
            </button>
            {hasPhonePreview ? (
              <button
                type="button"
                className="w-full rounded-full px-4 py-3 text-sm font-semibold uppercase tracking-[0.18em] transition-transform duration-300 hover:-translate-y-0.5 sm:w-fit"
                style={{
                  backgroundColor: `color-mix(in srgb, var(--badge-bg) 82%, ${projectTone} 18%)`,
                  color: 'var(--badge-text)',
                  border: `1px solid color-mix(in srgb, var(--badge-border) 72%, ${projectTone} 28%)`,
                }}
                onClick={togglePhonePreview}
              >
                {isPhonePreviewOpen ? 'Hide App Preview' : 'Open App Preview'}
              </button>
            ) : null}
            {project.caseStudyUrl ? (
              <a
                href={project.caseStudyUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="w-full rounded-full px-4 py-3 text-center text-sm font-semibold uppercase tracking-[0.18em] no-underline transition-transform duration-300 hover:-translate-y-0.5 sm:w-fit"
                style={{
                  background: projectTone,
                  color: 'var(--t-btn-text, #0e1116)',
                  border: `1px solid ${projectTone}`,
                }}
                onClick={() => trackEvent('case_study_open', { project: project.title })}
              >
                Read Case Study
              </a>
            ) : null}
            {project.links?.length ? (
              <div className="selected-works__links flex flex-wrap gap-3">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  className="theme-link-muted text-sm font-medium"
                  href={link.href}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {link.label}
                </a>
              ))}
              </div>
            ) : null}
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

function ProjectModal({ project, onClose }) {
  const [activePreviewIndex, setActivePreviewIndex] = useState(0)
  const closeButtonRef = useRef(null)

  useEffect(() => {
    closeButtonRef.current?.focus()
  }, [])

  if (!project) {
    return null
  }

  const previews = project.previews?.length
    ? project.previews
    : project.images?.length
      ? project.images
      : [{ src: project.image, alt: `${project.title} preview` }]
  const activePreview = previews[activePreviewIndex] ?? previews[0]
  const modalTitleId = `selected-works-modal-title-${project.id}`
  const modalDescriptionId = `selected-works-modal-description-${project.id}`

  return (
    <motion.div
      className="selected-works-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      onClick={onClose}
    >
      <motion.div
        className="glass-card selected-works-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={modalTitleId}
        aria-describedby={modalDescriptionId}
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 18, scale: 0.98 }}
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="selected-works-modal__content">
          <div className="selected-works-modal__header">
            <div className="selected-works-modal__heading-copy">
              <div className="selected-works-modal__eyebrow-row">
                <span className="selected-works-modal__eyebrow" style={{ borderLeft: `3px solid ${project.color}`, paddingLeft: '0.65rem' }}>
                  {project.category}
                </span>
                {project.status ? (
                  <span
                    className="selected-works-modal__status"
                    style={{
                      backgroundColor: `color-mix(in srgb, var(--status-bg) 82%, ${project.color} 18%)`,
                      color: 'var(--status-text)',
                      border: `1px solid color-mix(in srgb, var(--badge-border) 74%, ${project.color} 26%)`,
                    }}
                  >
                    {project.status}
                  </span>
                ) : null}
              </div>
              <h3 id={modalTitleId} className="selected-works-modal__title">
                {project.title}
              </h3>
            </div>

            <button
              ref={closeButtonRef}
              type="button"
              className="selected-works-modal__close"
              aria-label={`Close ${project.title} project details`}
              onClick={onClose}
            >
              <span aria-hidden="true">×</span>
            </button>
          </div>

          <div className="selected-works-modal__body">
            <div className="selected-works-modal__preview-column">
              <div className="selected-works-modal__preview-shell">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activePreview.src}
                    src={activePreview.src}
                    alt={activePreview.alt}
                    loading="lazy"
                    decoding="async"
                    className="selected-works-modal__preview-image"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.24, ease: 'easeOut' }}
                  />
                </AnimatePresence>
              </div>

              {previews.length > 1 ? (
                <div className="selected-works-modal__thumb-row" aria-label={`${project.title} preview images`}>
                  {previews.map((preview, previewIndex) => (
                    <button
                      key={preview.src}
                      type="button"
                      className={`selected-works-modal__thumb ${previewIndex === activePreviewIndex ? 'selected-works-modal__thumb--active' : ''}`}
                      aria-label={`Show preview ${previewIndex + 1} for ${project.title}`}
                      onClick={() => setActivePreviewIndex(previewIndex)}
                    >
                      <img src={preview.src} alt="" aria-hidden="true" loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="selected-works-modal__details">
              {project.role ? (
                <div className="selected-works-modal__section">
                  <span className="selected-works-modal__section-label">My Responsibility</span>
                  <p className="selected-works-modal__description">{project.role}</p>
                </div>
              ) : null}
              <p id={modalDescriptionId} className="selected-works-modal__description">
                {project.description}
              </p>

              {project.highlights?.length ? (
                <div className="selected-works-modal__section">
                  <span className="selected-works-modal__section-label">Technical Highlights</span>
                  <ul className="space-y-2">
                    {project.highlights.map((highlight) => (
                      <li key={highlight} className="relative pl-5 text-sm leading-6" style={{ color: 'var(--card-muted)' }}>
                        <span className="absolute left-0 top-2.5 h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.color }} />
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {project.tags?.length ? (
                <div className="selected-works-modal__section">
                  <span className="selected-works-modal__section-label">Tech Stack</span>
                  <div className="selected-works-modal__tag-row">
                    {project.tags.map((tag) => (
                      <span
                        key={tag}
                        className="selected-works-modal__tag"
                        style={{
                          backgroundColor: `color-mix(in srgb, var(--badge-bg) 82%, ${project.color} 18%)`,
                          color: 'var(--badge-text)',
                          border: `1px solid color-mix(in srgb, var(--badge-border) 70%, ${project.color} 30%)`,
                        }}
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {project.links?.length ? (
                <div className="selected-works-modal__section">
                  <span className="selected-works-modal__section-label">Project Links</span>
                  <div className="selected-works-modal__link-row">
                    {project.links.map((link) => (
                      <a
                        key={link.href}
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="selected-works-modal__link"
                      >
                        {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}

              {project.caseStudyUrl ? (
                <div className="selected-works-modal__section">
                  <a href={project.caseStudyUrl} className="selected-works-modal__link">
                    Read Full Case Study
                  </a>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

const PROJECT_FILTERS = ['All', ...Array.from(new Set(orderedProjects.map((project) => project.group).filter(Boolean)))]

export default function SelectedWorks() {
  const sectionRef = useRef(null)
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' })
  const [activeProject, setActiveProject] = useState(null)
  const [showAllProjects, setShowAllProjects] = useState(false)
  const [activeFilter, setActiveFilter] = useState('All')

  const filteredProjects = activeFilter === 'All'
    ? orderedProjects
    : orderedProjects.filter((project) => project.group === activeFilter)
  const visibleProjects = showAllProjects ? filteredProjects : filteredProjects.slice(0, 4)

  const handleFilterChange = (filter) => {
    setActiveFilter(filter)
    setShowAllProjects(false)
  }

  const handleOpenProject = (project) => {
    trackEvent('project_view', { project: project.title })
    setActiveProject(project)
  }

  useEffect(() => {
    if (!activeProject) {
      return undefined
    }

    const previousOverflow = document.body.style.overflow
    const previousPaddingRight = document.body.style.paddingRight
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth

    document.body.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setActiveProject(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
      document.body.style.paddingRight = previousPaddingRight
    }
  }, [activeProject])

  return (
    <section id="selected-works" className="selected-works-section py-24 md:py-36 relative overflow-hidden" ref={sectionRef}>
      <StreetArtLayer sectionId="selected-works" />
      <div className="section-container max-w-7xl mx-auto px-6 relative z-10">
        <motion.div className="mb-16"
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="theme-label text-sm font-semibold uppercase tracking-[0.3em] block mb-4">Portfolio</span>
          <h2 className="selected-works-section__title text-4xl md:text-6xl lg:text-7xl transition-colors duration-700" style={{ fontFamily: 'var(--t-heading-font)', color: 'var(--text-primary)' }}>
            Selected Works
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            React interfaces, deployed company websites, and a mobile app developed with a four-person thesis team.
          </p>
        </motion.div>

        <motion.div
          className="mb-10 flex flex-wrap justify-center gap-3"
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          role="tablist"
          aria-label="Filter projects by category"
        >
          {PROJECT_FILTERS.map((filter) => {
            const isActive = activeFilter === filter
            return (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleFilterChange(filter)}
                className="rounded-full px-5 py-2 text-sm font-semibold uppercase tracking-[0.16em] transition-all duration-300 hover:-translate-y-0.5"
                style={{
                  background: isActive ? 'var(--t-btn-bg)' : 'color-mix(in srgb, var(--card-bg) 76%, transparent)',
                  color: isActive ? 'var(--t-btn-text)' : 'var(--text-muted)',
                  border: `1px solid ${isActive ? 'var(--button-border)' : 'color-mix(in srgb, var(--t-accent) 18%, transparent)'}`,
                  boxShadow: isActive ? 'var(--t-btn-shadow)' : 'none',
                }}
              >
                {filter}
              </button>
            )
          })}
        </motion.div>

        <div id="selected-works-grid" className="selected-works__grid">
          <AnimatePresence initial={false}>
            {visibleProjects.map((project, index) => (
              <ProjectCard key={project.id} project={project} index={index} onOpenProject={handleOpenProject} />
            ))}
          </AnimatePresence>
        </div>
        {filteredProjects.length > 4 ? (
          <motion.div
            className="mt-10 flex justify-center"
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              className="magnetic-btn rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.18em] transition-transform duration-300 hover:-translate-y-0.5"
              style={{
                background: 'var(--t-btn-bg)',
                color: 'var(--t-btn-text)',
                borderRadius: 'var(--t-btn-radius)',
                border: '1px solid var(--button-border)',
                boxShadow: 'var(--t-btn-shadow)',
              }}
              onClick={() => setShowAllProjects((currentState) => !currentState)}
              aria-expanded={showAllProjects}
              aria-controls="selected-works-grid"
            >
              {showAllProjects ? 'Show Less' : 'Show More'}
            </button>
          </motion.div>
        ) : null}
      </div>

      <AnimatePresence>
        {activeProject ? <ProjectModal key={activeProject.id} project={activeProject} onClose={() => setActiveProject(null)} /> : null}
      </AnimatePresence>
    </section>
  )
}
