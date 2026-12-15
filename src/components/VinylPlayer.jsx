import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useDrag, useDragLayer, useDrop } from 'react-dnd'
import { getEmptyImage } from 'react-dnd-html5-backend'
import { usePlayer } from '../player/PlayerContext'
import usePlatterSpin from '../hooks/usePlatterSpin'
import useTokenTransition from '../hooks/useTokenTransition'
import useTonearm from '../hooks/useTonearm'
import { TextMorph } from '../vendor/motion-primitives/TextMorph'
import ThemeSlot from '../theme/ThemeSlot'
import LevelTrace, { TapePercent } from './LevelTrace'

const VINYL_ITEM = 'vinyl-record'

// Deck labels change letter by letter: letters both words share slide over,
// the others roll out upwards and in from below, like a counter turning.
const LABEL_VARIANTS = {
  initial: { opacity: 0, y: '0.5em' },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: '-0.5em' },
}

// The letters in the title's longest word: the label sets a long word smaller
// so that it stays on the label.
const longestWord = (title) => Math.max(...title.split(/\s+/).map((word) => word.length))

function VinylDisc({ record, showTitle = false, className = '', ref }) {
  return (
    <div
      ref={ref}
      className={`vinyl ${className}`}
      style={{
        '--disc-label': record.label,
        '--disc-label-ink': record.labelInk,
        '--label-word': longestWord(record.title),
      }}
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

  // The record comes up to speed and coasts to a stop, as on a real deck.
  const discRef = usePlatterSpin(isPlaying ? 'play' : 'stop')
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
        ref={discRef}
        record={record}
        showTitle
        className={`vinyl--platter ${isPlaying ? 'is-playing' : ''}`}
      />
      <div className="deck__sheen" aria-hidden="true" />
    </div>
  )
}

// The pile lies as if dropped on a table: each place in it (0 is the top)
// has its own nudge in px and turn in degrees, and each record adds a lean of
// its own. Fixed numbers, so the server and the browser draw the same pile.
const PILE_PLACES = [
  { x: 0, y: 0, turn: -1.4 },
  { x: 3, y: -4, turn: 2.2 },
  { x: -2, y: 3, turn: -2.4 },
  { x: 4, y: -2, turn: 1.4 },
  { x: -3, y: 4, turn: -2 },
  { x: 2, y: -3, turn: 2.6 },
  { x: -4, y: 2, turn: -1 },
  { x: 1, y: -1, turn: 1.8 },
]
const LEANS = [0.4, -0.6, 0.7, -0.3, 0.5, -0.7, 0.3, -0.5]

const catalogueNumber = (index) => String(index + 1).padStart(2, '0')

/* One record in the pile. The whole sleeve is one button: on a record under
   the top one it brings that record to the top, on the top one it loads it.
   Only the top sleeve is a tab stop and is shown to screen readers; the
   others are reached with the arrow keys or the index beside the pile. */
function Sleeve({ record, index, total, rank, pull, isLoaded, onChoose, onKeyDown, buttonRef }) {
  const isTop = rank === 0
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

  const place = PILE_PLACES[rank % PILE_PLACES.length]
  const number = catalogueNumber(index)
  const name = `${record.title} by ${record.artist}`
  const classes = [
    'sleeve',
    isTop && 'is-top',
    isLoaded && 'is-loaded',
    isDragging && 'is-dragging',
  ].filter(Boolean).join(' ')

  return (
    <li
      className={classes}
      data-id={record.id}
      data-pull={isTop && pull ? (pull % 2 ? 'a' : 'b') : undefined}
      aria-hidden={isTop ? undefined : 'true'}
      style={{
        '--rank': rank,
        '--nudge-x': place.x,
        '--nudge-y': place.y,
        '--turn': place.turn + LEANS[index % LEANS.length],
        '--sleeve-paper': record.sleeve.paper,
        '--sleeve-ink': record.sleeve.ink,
        '--sleeve-accent': record.sleeve.accent,
        zIndex: total - rank,
      }}
    >
      {/* A press on any strip may be the start of a drag onto the platter,
          so it starts loading the record's theme. */}
      <div ref={dragRef} className="sleeve__art" data-theme-prefetch={record.id}>
        <div className="sleeve__disc" aria-hidden="true">
          <VinylDisc record={record} />
        </div>
        <button
          ref={buttonRef}
          type="button"
          className="sleeve__cover"
          tabIndex={isTop ? 0 : -1}
          aria-label={isLoaded ? `${name} is on the deck` : `Load ${name}`}
          aria-pressed={isLoaded}
          onClick={() => onChoose(record)}
          onKeyDown={onKeyDown}
        >
          <img src={record.cover} alt="" draggable={false} loading="lazy" decoding="async" />
          <span className="sleeve__obi">
            <span className="sleeve__no mono">{number}</span>
            <span className="sleeve__obi-title">{record.title}</span>
            <span className="sleeve__obi-artist mono">{isLoaded ? 'On deck' : record.artist}</span>
          </span>
          <span className={`pill mono sleeve__badge ${isLoaded ? 'pill--on' : ''}`}>
            {isLoaded ? 'On deck' : 'Drag or tap'}
          </span>
        </button>
      </div>
    </li>
  )
}

/* The crate: the pile of sleeves and, beside it or under it, the same
   records as a numbered index. */
function Crate({ records: crate, loadedRecord, cueRecord }) {
  const loadedId = loadedRecord?.id ?? null
  const [topId, setTopId] = useState(crate[0].id)
  const [pulls, setPulls] = useState(0)
  const [seenLoadedId, setSeenLoadedId] = useState(loadedId)
  const buttonsRef = useRef(new Map())
  const pendingFocusRef = useRef(null)

  // A record loaded from anywhere else (the console, the now-playing bar, the
  // crate sheet) comes to the top of the pile.
  if (loadedId !== seenLoadedId) {
    setSeenLoadedId(loadedId)
    if (loadedId && loadedId !== topId) {
      setTopId(loadedId)
      setPulls((count) => count + 1)
    }
  }

  // Focus follows the record a key brought to the top, once that sleeve is
  // a tab stop again.
  useLayoutEffect(() => {
    const id = pendingFocusRef.current
    if (id) {
      pendingFocusRef.current = null
      buttonsRef.current.get(id)?.focus()
    }
  }, [topId])

  // A record dragged off the platter takes the focus away with it: give the
  // focus to its sleeve rather than leave it on the page.
  const lastLoadedRef = useRef(loadedId)
  useEffect(() => {
    const previous = lastLoadedRef.current
    lastLoadedRef.current = loadedId
    if (previous && previous !== loadedId && document.activeElement === document.body) {
      buttonsRef.current.get(previous)?.focus({ preventScroll: true })
    }
  }, [loadedId])

  const topIndex = Math.max(0, crate.findIndex((record) => record.id === topId))
  const rankOf = (index) => (index === topIndex ? 0 : index < topIndex ? index + 1 : index)

  const bringToTop = (id, { focus = false } = {}) => {
    if (id === topId) {
      if (focus) {
        buttonsRef.current.get(id)?.focus()
      }
      return
    }

    if (focus) {
      pendingFocusRef.current = id
    }

    setTopId(id)
    setPulls((count) => count + 1)
  }

  const chooseSleeve = (record) => {
    if (record.id !== topId) {
      bringToTop(record.id)
    } else if (record.id !== loadedId) {
      cueRecord(record)
    }
  }

  const handlePileKey = (event) => {
    const last = crate.length - 1
    const targets = {
      ArrowRight: topIndex + 1,
      ArrowDown: topIndex + 1,
      ArrowLeft: topIndex - 1,
      ArrowUp: topIndex - 1,
      Home: 0,
      End: last,
    }

    if (!(event.key in targets)) {
      return
    }

    event.preventDefault()
    const target = crate[Math.min(Math.max(targets[event.key], 0), last)]
    bringToTop(target.id, { focus: true })
  }

  const top = crate[topIndex]

  return (
    <div className="crate__body">
      <div className="crate__pile">
        <ul className="crate__grid pile" style={{ '--n': crate.length }}>
          {crate.map((record, index) => (
            <Sleeve
              key={record.id}
              record={record}
              index={index}
              total={crate.length}
              rank={rankOf(index)}
              pull={pulls}
              isLoaded={record.id === loadedId}
              onChoose={chooseSleeve}
              onKeyDown={handlePileKey}
              buttonRef={(element) => {
                if (element) {
                  buttonsRef.current.set(record.id, element)
                } else {
                  buttonsRef.current.delete(record.id)
                }
              }}
            />
          ))}
        </ul>
        <p className="pile__count mono" aria-hidden="true">
          <span>{catalogueNumber(topIndex)}</span>
          {` / ${catalogueNumber(crate.length - 1)}`}
          <span className="pile__count-title">{top.title}</span>
        </p>
      </div>

      <ol className="crate__index">
        {crate.map((record, index) => {
          const isTop = index === topIndex
          const isLoaded = record.id === loadedId
          const status = isLoaded ? 'On deck' : null
          const rowClasses = [
            'crate__row',
            isTop && 'is-top',
            isLoaded && 'is-loaded',
          ].filter(Boolean).join(' ')

          return (
            <li key={record.id} className={rowClasses}>
              <h3 className="sleeve__title">
                <button
                  type="button"
                  className="crate__pick"
                  aria-label={`${record.title} by ${record.artist}${status ? `, ${status.toLowerCase()}` : ''}`}
                  aria-current={isTop ? 'true' : undefined}
                  onClick={(event) => {
                    // From the keyboard, focus goes on to the sleeve now on
                    // top, so Enter loads it next.
                    bringToTop(record.id, { focus: event.detail === 0 })
                  }}
                >
                  {/* The artist is inside the button so a long name wraps
                      in the row instead of being cut off. */}
                  <span className="crate__name">{record.title}</span>
                  <span className="crate__artist">{record.artist}</span>
                </button>
              </h3>
              <span className="crate__num mono" aria-hidden="true">{catalogueNumber(index)}</span>
              {status ? (
                <span className={`pill mono crate__status ${isLoaded ? 'pill--on' : ''}`} aria-hidden="true">{status}</span>
              ) : null}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export default function VinylPlayer() {
  const {
    records,
    nextRecord,
    loadedRecord,
    isRecordLoaded,
    isPlaying,
    isLoading,
    volume,
    setVolume,
    progress,
    currentTime,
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
  // With nothing on the deck, Start and Cue first load the first record.
  const firstRecordId = loadedRecord ? undefined : records[0].id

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
  const armRef = useTonearm(armAngle, isArmDown ? loadedRecord.id : null)
  const labelTransition = useTokenTransition()

  return (
    <div className="turntable">
      <div className="crate">
        <div className="crate__header">
          <h3 className="eyebrow mono">The crate</h3>
          <p className="crate__hint">
            {loadedRecord
              ? 'Drag the record off the platter, or press Eject, to return to the default theme.'
              : 'Tap a sleeve to pull it to the top. Tap it again, or drag it onto the platter, to play it.'}
          </p>
        </div>
        <Crate records={records} loadedRecord={loadedRecord} cueRecord={cueRecord} />
      </div>

      <div className="plinth">
        <div
          ref={dropRef}
          className={`deck ${isDropActive ? 'is-over' : ''}`}
          role="group"
          aria-label="Turntable platter"
        >
          <ThemeSlot name="deck" />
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
          <div ref={armRef} className="tonearm" style={{ '--arm-angle': `${armAngle.toFixed(2)}deg` }} aria-hidden="true">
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
              <TextMorph
                className={`console__status ${playbackError ? 'console__status--wide' : ''}`}
                variants={LABEL_VARIANTS}
                transition={labelTransition}
              >
                {statusLine}
              </TextMorph>
            </span>
          </div>

          <div className="screen">
            <ThemeSlot name="screen" />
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
            <LevelTrace />
          </div>

          {playbackError ? (
            <p className="console__error" role="alert">{playbackError}</p>
          ) : null}

          <div className="console__buttons">
            <button
              type="button"
              className="deck-btn deck-btn--primary"
              onClick={play}
              disabled={isLoading}
              data-theme-prefetch={firstRecordId}
            >
              <TextMorph variants={LABEL_VARIANTS} transition={labelTransition}>{playButtonLabel}</TextMorph>
            </button>
            <button type="button" className="deck-btn" onClick={pause} disabled={!loadedRecord || !isPlaying}>
              Pause
            </button>
            <button type="button" className="deck-btn" onClick={next} data-theme-prefetch={nextRecord.id}>
              Next
            </button>
            <button
              type="button"
              className="deck-btn deck-btn--quiet"
              data-theme-prefetch={firstRecordId}
              onClick={() => {
                if (loadedRecord) {
                  eject()
                } else {
                  cueRecord(records[0])
                }
              }}
            >
              <TextMorph variants={LABEL_VARIANTS} transition={labelTransition}>
                {loadedRecord ? 'Eject' : 'Cue first'}
              </TextMorph>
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
            <TapePercent className="volume__value" value={volumePercent} />
          </label>
        </div>
      </div>

      <DragRecordLayer />
    </div>
  )
}
