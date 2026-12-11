import { useEffect } from 'react'
import { useDrag, useDragLayer, useDrop } from 'react-dnd'
import { getEmptyImage } from 'react-dnd-html5-backend'
import { usePlayer } from '../player/PlayerContext'

const VINYL_ITEM = 'vinyl-record'

function formatTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) {
    return '0:00'
  }

  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)
  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

function VinylDisc({ record, showTitle = false, className = '' }) {
  return (
    <div
      className={`vinyl ${className}`}
      style={{ '--disc-label': record.label, '--disc-label-ink': record.labelInk }}
    >
      <div className="vinyl__label">
        {showTitle ? <span>{record.title}</span> : null}
      </div>
    </div>
  )
}

/* The record that follows the pointer while a drag is in progress. */
function DragRecordLayer() {
  const { currentOffset, isDragging, item } = useDragLayer((monitor) => ({
    currentOffset: monitor.getClientOffset(),
    isDragging: monitor.isDragging(),
    item: monitor.getItem(),
  }))

  if (!isDragging || !currentOffset || !item?.record) {
    return null
  }

  return (
    <div className="drag-layer" aria-hidden="true">
      <div
        className="drag-layer__disc"
        style={{ transform: `translate(${currentOffset.x}px, ${currentOffset.y}px) translate(-50%, -50%)` }}
      >
        <VinylDisc record={item.record} showTitle />
      </div>
    </div>
  )
}

/* The record sitting on the platter. A click or tap pauses and resumes it;
   dragging it off the deck ejects it. */
function LoadedPlatterRecord({ record, isPlaying, isHidden, onPlay, onPause, onLiftOff, onDragFinish }) {
  const [{ isDragging }, dragRef, previewRef] = useDrag(() => ({
    type: VINYL_ITEM,
    item: () => {
      onLiftOff(record)
      return { record, origin: 'platter' }
    },
    end: (_item, monitor) => {
      onDragFinish(monitor.didDrop())
    },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [onDragFinish, onLiftOff, record])

  useEffect(() => {
    previewRef(getEmptyImage(), { captureDraggingState: true })
  }, [previewRef])

  const togglePlayback = () => (isPlaying ? onPause() : onPlay())

  return (
    <div
      ref={dragRef}
      className={`deck__record ${isDragging || isHidden ? 'is-lifted' : ''}`}
      title="Drag off the platter to eject"
      role="button"
      tabIndex={0}
      aria-label={(isPlaying ? 'Pause ' : 'Play ') + record.title}
      onClick={togglePlayback}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== ' ') {
          return
        }

        // Space would otherwise scroll the page.
        event.preventDefault()

        if (!event.repeat) {
          togglePlayback()
        }
      }}
    >
      <VinylDisc
        record={record}
        showTitle
        className={`vinyl--platter ${isPlaying ? 'is-playing' : ''}`}
      />
      <div className="deck__sheen" aria-hidden="true" />
    </div>
  )
}

function Sleeve({ record, isLoaded, onCue }) {
  const [{ isDragging }, dragRef, previewRef] = useDrag(() => ({
    type: VINYL_ITEM,
    item: { record, origin: 'sleeve' },
    canDrag: !isLoaded,
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [isLoaded, record])

  useEffect(() => {
    previewRef(getEmptyImage(), { captureDraggingState: true })
  }, [previewRef])

  const stateClass = isLoaded ? 'is-loaded' : isDragging ? 'is-dragging' : ''

  return (
    <li className={`sleeve ${stateClass}`}>
      <div ref={dragRef} className="sleeve__art">
        <div className="sleeve__disc" aria-hidden="true">
          <VinylDisc record={record} />
        </div>
        <button
          type="button"
          className="sleeve__cover"
          aria-label={
            isLoaded
              ? `${record.title} by ${record.artist} is on the deck`
              : `Load ${record.title} by ${record.artist}`
          }
          aria-pressed={isLoaded}
          onClick={() => {
            if (!isLoaded) {
              onCue(record)
            }
          }}
        >
          <img src={record.cover} alt="" draggable={false} loading="lazy" decoding="async" />
        </button>
      </div>
      <div className="sleeve__meta">
        <h3 className="display sleeve__title">{record.title}</h3>
        <p className="sleeve__artist">{record.artist}</p>
        <span className={`pill mono sleeve__badge ${isLoaded ? 'pill--on' : ''}`}>
          {isLoaded ? 'On deck' : 'Drag or tap'}
        </span>
      </div>
    </li>
  )
}

export default function VinylPlayer() {
  const {
    records,
    loadedRecord,
    isRecordLoaded,
    isPlaying,
    isLoading,
    volume,
    setVolume,
    progress,
    currentTime,
    duration,
    playbackError,
    draggedFromPlatterId,
    beginPlatterDrag,
    finishPlatterDrag,
    cueRecord,
    play,
    pause,
    next,
    eject,
  } = usePlayer()

  const [dropState, dropRef] = useDrop(() => ({
    accept: VINYL_ITEM,
    drop: (item) => {
      cueRecord(item.record)
      return { target: 'platter' }
    },
    collect: (monitor) => ({
      canDrop: monitor.canDrop(),
      isOver: monitor.isOver(),
    }),
  }), [cueRecord])

  const isDropActive = dropState.isOver && dropState.canDrop
  const isRecordLifted = Boolean(loadedRecord && draggedFromPlatterId === loadedRecord.id)
  const isArmDown = Boolean(loadedRecord) && !isRecordLifted
  const clampedProgress = Math.min(Math.max(progress, 0), 1)
  const progressPercent = Math.round(clampedProgress * 100)
  const volumePercent = Math.round(volume * 100)
  const isPaused = isRecordLoaded && !isPlaying && !isLoading
  const playButtonLabel = !loadedRecord ? 'Start' : isLoading ? 'Cueing' : isPaused && currentTime > 0.2 ? 'Resume' : 'Play'
  const statusLine = playbackError
    ? 'Playback issue'
    : isPlaying
      ? 'Now spinning'
      : isLoading
        ? 'Cueing side'
        : isRecordLoaded
          ? 'Paused'
          : 'Deck is idle'

  // The tonearm drops onto the record's edge and tracks inwards as it plays.
  const armAngle = isArmDown ? 15.5 + 10.5 * clampedProgress : 0

  return (
    <div className="turntable">
      <div className="crate">
        <div className="crate__header">
          <h3 className="eyebrow mono">The crate</h3>
          <p className="crate__hint">
            {loadedRecord
              ? 'Drag the record off the platter, or press Eject, to return to the default theme.'
              : 'Three records. Drag one onto the platter, or tap its sleeve.'}
          </p>
        </div>
        <ul className="crate__grid">
          {records.map((record) => (
            <Sleeve
              key={record.id}
              record={record}
              isLoaded={loadedRecord?.id === record.id}
              onCue={cueRecord}
            />
          ))}
        </ul>
      </div>

      <div className="plinth">
        <div
          ref={dropRef}
          className={`deck ${isDropActive ? 'is-over' : ''}`}
          role="group"
          aria-label="Turntable platter"
        >
          <div className="deck__strobe" aria-hidden="true" />
          <div className="deck__mat" aria-hidden="true" />

          {loadedRecord ? (
            <LoadedPlatterRecord
              key={loadedRecord.id}
              record={loadedRecord}
              isPlaying={isPlaying}
              isHidden={isRecordLifted}
              onPlay={play}
              onPause={pause}
              onLiftOff={beginPlatterDrag}
              onDragFinish={finishPlatterDrag}
            />
          ) : (
            <div className="deck__empty">
              <p className="deck__empty-ring mono">
                <span>Drop a record</span>
                <span>here</span>
              </p>
            </div>
          )}

          <div className="deck__spindle" aria-hidden="true" />
          <div className="tonearm" style={{ transform: `rotate(${armAngle.toFixed(2)}deg)` }} aria-hidden="true">
            <span className="tonearm__weight" />
            <span className="tonearm__tube" />
            <span className="tonearm__pivot" />
            <span className="tonearm__head" />
          </div>
        </div>

        <div className="console">
          <div className="console__top">
            <span className="eyebrow mono">Music archive</span>
            <span className="pill mono" role="status">
              <span className={`pill__dot ${isPlaying ? 'is-live' : ''}`} aria-hidden="true" />
              <span>{statusLine}</span>
            </span>
          </div>

          <div className="screen">
            <div className="screen__header mono">
              <span>Now playing</span>
              <span className={`screen__dot ${isPlaying ? 'is-live' : ''}`} aria-hidden="true" />
            </div>
            <div className="screen__body" aria-live="polite">
              <p className="display screen__title">{loadedRecord ? loadedRecord.title : 'Turntable ready'}</p>
              <p className="screen__artist">
                {loadedRecord ? loadedRecord.artist : 'Drag a record from the crate, or tap a sleeve.'}
              </p>
            </div>
            <div
              className="screen__progress"
              role="progressbar"
              aria-label="Playback progress"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progressPercent}
            >
              <span style={{ width: `${(clampedProgress * 100).toFixed(2)}%` }} />
            </div>
            <div className="screen__times mono">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {playbackError ? (
            <p className="console__error" role="alert">{playbackError}</p>
          ) : null}

          <div className="console__buttons">
            <button type="button" className="deck-btn deck-btn--primary" onClick={play} disabled={isLoading}>
              {playButtonLabel}
            </button>
            <button type="button" className="deck-btn" onClick={pause} disabled={!loadedRecord || !isPlaying}>
              Pause
            </button>
            <button type="button" className="deck-btn" onClick={next}>
              Next
            </button>
            <button
              type="button"
              className="deck-btn deck-btn--quiet"
              onClick={() => {
                if (loadedRecord) {
                  eject()
                } else {
                  cueRecord(records[0])
                }
              }}
            >
              {loadedRecord ? 'Eject' : 'Cue first'}
            </button>
          </div>

          <label className="volume mono" htmlFor="turntable-volume">
            <span>Volume</span>
            <input
              id="turntable-volume"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              onChange={(event) => setVolume(Number(event.target.value))}
              aria-valuetext={`${volumePercent}%`}
            />
            <span className="volume__value">{`${volumePercent}%`}</span>
          </label>
        </div>
      </div>

      <DragRecordLayer />
    </div>
  )
}
