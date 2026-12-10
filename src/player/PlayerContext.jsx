import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import useVinylPlayer from '../hooks/useVinylPlayer'
import { RECORDS } from '../data/records'
import { useTheme } from '../theme/ThemeContext'
import { trackEvent } from '../utils/analytics'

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
  const { setThemeSource } = useTheme()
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

  const next = useCallback(() => {
    const currentId = loadedRecord?.id ?? activeSong?.id ?? null
    const currentIndex = RECORDS.findIndex((record) => record.id === currentId)
    cueRecord(RECORDS[(currentIndex + 1) % RECORDS.length])
  }, [activeSong, cueRecord, loadedRecord])

  const eject = useCallback(() => {
    unloadRecord()
  }, [unloadRecord])

  /* The record on the deck decides the theme for the whole site. */
  useEffect(() => {
    setThemeSource({
      songId: activeSong?.id ?? loadedRecord?.id ?? null,
      isPlaying,
    })
  }, [activeSong, isPlaying, loadedRecord, setThemeSource])

  const value = useMemo(() => ({
    ...player,
    records: RECORDS,
    cueRecord,
    play,
    pause,
    next,
    eject,
  }), [player, cueRecord, play, pause, next, eject])

  return (
    <PlayerContext.Provider value={value}>
      {children}
    </PlayerContext.Provider>
  )
}
