import { StrictMode } from 'react'
import App from './App.jsx'
import { ThemeProvider } from './theme/ThemeContext'
import { PerformanceProvider } from './performance/PerformanceContext'
import { PlayerProvider } from './player/PlayerContext'

/**
 * The whole app with its providers. Shared by the browser entry (main.jsx)
 * and the build-time pre-render (entry-server.js), so both produce the same
 * markup.
 */
export default function Root() {
  return (
    <StrictMode>
      <PerformanceProvider>
        <ThemeProvider>
          <PlayerProvider>
            <App />
          </PlayerProvider>
        </ThemeProvider>
      </PerformanceProvider>
    </StrictMode>
  )
}
