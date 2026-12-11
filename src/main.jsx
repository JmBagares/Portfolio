import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import Root from './Root.jsx'

const container = document.getElementById('root')

// The production build ships the homepage already rendered into #root, so
// the browser takes over that markup. The dev server serves an empty #root.
if (container.hasChildNodes()) {
  hydrateRoot(container, <Root />)
} else {
  createRoot(container).render(<Root />)
}

// Register the service worker for offline support / installability.
// Production only, since keeping it out of dev avoids stale-cache headaches.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration is a progressive enhancement; ignore failures.
    })
  })
}
