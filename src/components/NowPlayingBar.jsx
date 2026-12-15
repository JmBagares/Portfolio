import { usePlayer } from '../player/PlayerContext'

/**
 * Slim bar pinned to the top of the page while a record is on the deck, so
 * the music can be paused, skipped or switched off from any section.
 */
export default function NowPlayingBar() {
  const {
    loadedRecord,
    nextRecord,
    isPlaying,
    isLoading,
    progress,
    play,
    pause,
    next,
    eject,
  } = usePlayer()

  if (!loadedRecord) {
    return null
  }

  const statusLabel = isPlaying ? 'Now playing' : isLoading ? 'Cueing' : 'Paused'
  const progressPercent = Math.round(Math.min(Math.max(progress, 0), 1) * 100)

  return (
    <aside className="now-bar" aria-label="Music player">
      <div className="now-bar__inner shell">
        <span
          className={`now-bar__disc ${isPlaying ? 'is-spinning' : ''}`}
          style={{ '--disc-label': loadedRecord.label }}
          aria-hidden="true"
        >
          <span />
        </span>
        <span className="now-bar__status mono">{statusLabel}</span>
        <span className="now-bar__title">{loadedRecord.title}</span>
        <span className="now-bar__artist">{loadedRecord.artist}</span>
        <span
          className="now-bar__progress"
          role="progressbar"
          aria-label="Playback progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
        >
          <span style={{ width: `${progressPercent}%` }} />
        </span>

        {isPlaying ? (
          <button type="button" className="icon-button" aria-label="Pause" onClick={pause}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <path d="M5.5 3.5v9M10.5 3.5v9" />
            </svg>
          </button>
        ) : (
          <button type="button" className="icon-button" aria-label="Play" onClick={play} disabled={isLoading}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <path d="M5 3.2v9.6a.5.5 0 0 0 .77.42l7.4-4.8a.5.5 0 0 0 0-.84l-7.4-4.8A.5.5 0 0 0 5 3.2z" />
            </svg>
          </button>
        )}
        <button type="button" className="icon-button" aria-label="Next record" data-theme-prefetch={nextRecord.id} onClick={next}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 3.5l6 4.5-6 4.5zM12.5 3.5v9" />
          </svg>
        </button>
        <button type="button" className="now-bar__reset" onClick={eject}>
          <span className="now-bar__reset-text">Back to the default theme</span>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M4 4l8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
    </aside>
  )
}
