import { useContext } from 'react'
import { PlayerClockContext } from '../player/playerClock'

/**
 * { recordId, isPlaying, readTime(), readDuration() } for theme art.
 * Re-renders only on play, pause or a record change. readTime() and
 * readDuration() return seconds from the audio element when called (0 when
 * nothing is loaded), so call them from an animation frame or a timer, not
 * during render.
 */
export default function useThemePlayback() {
  return useContext(PlayerClockContext)
}
