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
import CrateSheet from './components/CrateSheet'
import Lightbox from './components/Lightbox'
import DeferredSection from './components/DeferredSection'
import ErrorBoundary from './components/ErrorBoundary'
import ThemeBackdrop from './theme/ThemeBackdrop'
import { initJumps } from './navigation/goTo'
import { initializeAnalytics, initScrollDepthTracking } from './utils/analytics'

// The turntable brings the drag-and-drop library with it, so it loads as the
// visitor approaches "Side B" rather than with the first paint.
const TurntableSection = lazy(() => import('./components/TurntableSection'))

export default function App() {
  useEffect(() => {
    initializeAnalytics()
    const cleanupScrollTracking = initScrollDepthTracking()
    const cleanupJumps = initJumps()

    return () => {
      cleanupScrollTracking()
      cleanupJumps()
    }
  }, [])

  return (
    <>
      {/* Behind the page: the applied record theme's background, then the
          default theme's liner-note print, which hangs off .site and its
          sections (its paper is .site__print, marked data-base-layer).
          Record themes hide the print (src/index.css, "Theme hosts"). */}
      <ThemeBackdrop />
      <div id="top" className="site">
        <div className="site__print" aria-hidden="true" data-base-layer="" />
        <a className="skip-link" href="#main-content">Skip to main content</a>
        <NowPlayingBar />
        <SiteHeader />

        <main id="main-content">
          <Hero />
          <SelectedWorks />
          <Operations />
          <Experience />
          <AboutMe />
          {/* The section spy watches this wrapper: the turntable takes the
              place of its stand-in, so the section element itself changes. */}
          <div data-spy="records">
            <DeferredSection id="records" className="deferred-section--records" preloadDistance={900}>
              <ErrorBoundary>
                <TurntableSection />
              </ErrorBoundary>
            </DeferredSection>
          </div>
          <Contact />
        </main>

        <SiteFooter />
        <CrateSheet />
        <Lightbox />
        <Analytics />
      </div>
    </>
  )
}
