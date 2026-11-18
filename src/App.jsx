import { lazy, Suspense, useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { Analytics } from '@vercel/analytics/react'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import DeferredSection, { IdleMount } from './components/DeferredSection'
import ErrorBoundary from './components/ErrorBoundary'
import { usePerformanceMode } from './performance/PerformanceContext'
import { initializeAnalytics, initScrollDepthTracking } from './utils/analytics'

const SelectedWorks = lazy(() => import('./components/SelectedWorks'))
const Experience = lazy(() => import('./components/Experience'))
const Skills = lazy(() => import('./components/Skills'))
const AboutMe = lazy(() => import('./components/AboutMe'))
const Education = lazy(() => import('./components/Education'))
const TurntableSection = lazy(() => import('./components/TurntableSection'))
const Contact = lazy(() => import('./components/Contact'))
const CustomCursor = lazy(() => import('./components/CustomCursor'))
const InfoGuide = lazy(() => import('./components/InfoGuide'))

export default function App() {
  const { isConstrained } = usePerformanceMode()

  useEffect(() => {
    initializeAnalytics()
    const cleanupScrollTracking = initScrollDepthTracking()
    return cleanupScrollTracking
  }, [])

  return (
    <MotionConfig reducedMotion={isConstrained ? 'always' : 'user'}>
      <div className="min-h-screen">
        <a className="skip-link" href="#main-content">Skip to main content</a>
        {!isConstrained ? (
          <IdleMount timeout={1400}>
            <Suspense fallback={null}>
              <CustomCursor />
            </Suspense>
          </IdleMount>
        ) : null}
        <Navbar />
        <IdleMount timeout={2200}>
          <Suspense fallback={null}>
            <InfoGuide />
          </Suspense>
        </IdleMount>

        <main id="main-content" className="portfolio-shell relative">
          <Hero />
          <DeferredSection id="selected-works" minHeight="90vh" preloadDistance={1200}>
            <SelectedWorks />
          </DeferredSection>
          <DeferredSection id="experience" minHeight="70vh" preloadDistance={900}>
            <Experience />
          </DeferredSection>
          <DeferredSection id="skills" minHeight="75vh" preloadDistance={900}>
            <Skills />
          </DeferredSection>
          <DeferredSection id="about" minHeight="70vh" preloadDistance={900}>
            <AboutMe />
          </DeferredSection>
          <DeferredSection id="education" minHeight="60vh" preloadDistance={800}>
            <Education />
          </DeferredSection>
          <DeferredSection id="music" minHeight="70vh" preloadDistance={700}>
            <ErrorBoundary>
              <TurntableSection />
            </ErrorBoundary>
          </DeferredSection>
          <DeferredSection id="contact" minHeight="65vh" preloadDistance={800}>
            <Contact />
          </DeferredSection>
        </main>
        <Analytics />
      </div>
    </MotionConfig>
  )
}
