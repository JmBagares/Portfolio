import { lazy, useEffect } from 'react'
import { Analytics } from '@vercel/analytics/react'
import NowPlayingBar from './components/NowPlayingBar'
import SiteHeader from './components/SiteHeader'
import Hero from './components/Hero'
import SelectedWorks from './components/SelectedWorks'
import Operations from './components/Operations'
import Experience from './components/Experience'
import AboutMe from './components/AboutMe'
import Contact from './components/Contact'
import SiteFooter from './components/SiteFooter'
import DeferredSection from './components/DeferredSection'
import ErrorBoundary from './components/ErrorBoundary'
import { initializeAnalytics, initScrollDepthTracking } from './utils/analytics'

// The turntable brings the drag-and-drop library with it, so it loads as the
// visitor approaches "Side B" rather than with the first paint.
const TurntableSection = lazy(() => import('./components/TurntableSection'))

export default function App() {
  useEffect(() => {
    initializeAnalytics()
    const cleanupScrollTracking = initScrollDepthTracking()
    return cleanupScrollTracking
  }, [])

  return (
    <div id="top" className="site">
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <NowPlayingBar />
      <SiteHeader />

      <main id="main-content">
        <Hero />
        <SelectedWorks />
        <Operations />
        <Experience />
        <AboutMe />
        <DeferredSection id="records" minHeight="960px" preloadDistance={900}>
          <ErrorBoundary>
            <TurntableSection />
          </ErrorBoundary>
        </DeferredSection>
        <Contact />
      </main>

      <SiteFooter />
      <Analytics />
    </div>
  )
}
