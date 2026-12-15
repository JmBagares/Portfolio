import { createContext } from 'react'

const atStart = () => 0

/**
 * The deck's clock for theme art (src/theme/useThemePlayback.js): which
 * record is on, whether it plays, and two stable functions that read the
 * audio's time and length when called. It changes only on play, pause or a
 * record change, so art that follows the music reads the time in its own
 * animation frame instead of re-rendering with the player.
 */
export const PlayerClockContext = createContext({
  recordId: null,
  isPlaying: false,
  readTime: atStart,
  readDuration: atStart,
})
