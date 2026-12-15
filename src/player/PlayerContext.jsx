import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import useVinylPlayer from '../hooks/useVinylPlayer'
import { RECORDS } from '../data/records'
import { useThemeActions } from '../theme/ThemeContext'
import { trackEvent } from '../utils/analytics'
import { PlayerClockContext } from './playerClock'

const PlayerContext = createContext(null)

/**
 * One turntable for the whole page. The deck itself lives in the "Side B"
 * section, but the header chip and the now-playing bar read and control the
 * same playback state through this context.
 */
// Context and provider intentionally share one public player API.
// eslint-disable-next-line react-refresh/only-export-components
export function usePlayer() {
  const context = useContext(PlayerContext)

  if (!context) {
    throw new Error('usePlayer must be used inside <PlayerProvider>')
  }

  return context
}

export function PlayerProvider({ children }) {
  const { setThemeSource } = useThemeActions()
  const player = useVinylPlayer()
  const {
    activeSong,
    loadedRecord,
    isPlaying,
    isLoading,
    loadRecord,
    unloadRecord,
    pausePlayback,
    playLoadedRecord,
    readTime,
    readDuration,
  } = player

  const cueRecord = useCallback((record) => {
    if (!record) {
      return
    }

    trackEvent('record_load', { record: record.id })
    void loadRecord(record)
  }, [loadRecord])

  const play = useCallback(() => {
    if (!loadedRecord) {
      cueRecord(activeSong ?? RECORDS[0])
      return
    }

    if (isLoading) {
      return
    }

    void playLoadedRecord()
  }, [activeSong, cueRecord, isLoading, loadedRecord, playLoadedRecord])

  const pause = useCallback(() => {
    if (!loadedRecord || !isPlaying) {
      return
    }

    pausePlayback()
  }, [isPlaying, loadedRecord, pausePlayback])

  // The record Next would load: the one after the record on the deck, or the
  // first. Controls that load it mark it for theme prefetching.
  const currentId = loadedRecord?.id ?? activeSong?.id ?? null
  const nextRecord = RECORDS[(RECORDS.findIndex((record) => record.id === currentId) + 1) % RECORDS.length]

  const next = useCallback(() => {
    cueRecord(nextRecord)
  }, [cueRecord, nextRecord])

  const eject = useCallback(() => {
    unloadRecord()
  }, [unloadRecord])

  /* The record on the deck decides the theme for the whole site. On the lite
     profile the theme's wave waits while the deck is still starting it. */
  useEffect(() => {
    setThemeSource({
      songId: activeSong?.id ?? loadedRecord?.id ?? null,
      starting: isLoading,
    })
  }, [activeSong, isLoading, loadedRecord, setThemeSource])

  /* Theme CSS can rest its art while the record is paused: html[data-playing]. */
  useEffect(() => {
    document.documentElement.dataset.playing = isPlaying ? 'true' : 'false'
  }, [isPlaying])

  const recordId = loadedRecord?.id ?? null
  const clock = useMemo(() => ({
    recordId,
    isPlaying,
    readTime,
    readDuration,
  }), [recordId, isPlaying, readTime, readDuration])

  const value = useMemo(() => ({
    ...player,
    records: RECORDS,
    nextRecord,
    cueRecord,
    play,
    pause,
    next,
    eject,
  }), [player, nextRecord, cueRecord, play, pause, next, eject])

  return (
    <PlayerClockContext.Provider value={clock}>
      <PlayerContext.Provider value={value}>
        {children}
      </PlayerContext.Provider>
    </PlayerClockContext.Provider>
  )
}
