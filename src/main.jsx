import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ThemeProvider } from './theme/ThemeContext'
import { PerformanceProvider } from './performance/PerformanceContext'
import { PlayerProvider } from './player/PlayerContext'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <PerformanceProvider>
      <ThemeProvider>
        <PlayerProvider>
          <App />
        </PlayerProvider>
      </ThemeProvider>
    </PerformanceProvider>
  </StrictMode>,
)

// Register the service worker for offline support / installability.
// Production only, since keeping it out of dev avoids stale-cache headaches.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration is a progressive enhancement; ignore failures.
    })
  })
}
